import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { AuthProvider, coreTestIds, initI18n, PluginRegistryProvider } from "../../../../../src/core";
import { createAppRouter, type AppRouterOptions } from "../../../../../src/core/navigation/createAppRouter";
import type { ActivePlugin, Contribution, PluginRegistry } from "../../../../../src/core/plugins/types";
import { fakeAuth } from "../../../../helpers/fakeAuth";

const i18n = { de: {}, en: {}, fr: {} };
const icon = () => null;
const page = (text: string) => async () => ({ default: () => <p>{text}</p> });

const tab = (name: string): Contribution => ({ slot: "core.main", name, title: `t.${name}`, icon, page: page(`Seite ${name}`) });
const hub: Contribution = { slot: "core.main", name: "hub", title: "t.hub", icon, layout: { sidebar: true } };
const entry = (name: string): Contribution => ({ slot: "ctx.hub", name, title: `t.${name}`, icon, page: page(`Seite ${name}`) });

/** Owns the context parameter `piz`: two tabs, one of them with a sidebar of two entries. */
const ctx: ActivePlugin = {
	id: "ctx",
	definition: { i18n, contextParameters: ["piz"], contributions: [tab("overview"), hub, entry("first"), entry("second")] },
};
/** Owns the context parameter `ward`. */
const ward: ActivePlugin = { id: "ward", definition: { i18n, contextParameters: ["ward"], contributions: [tab("list")] } };
/** Declares no context parameter. */
const plain: ActivePlugin = { id: "plain", definition: { i18n, contributions: [tab("page")] } };

function registryOf(...active: ActivePlugin[]): PluginRegistry {
	return { active: () => active, statuses: () => active.map(({ id }) => ({ id, status: "active" as const })) };
}

async function renderRouter(registry: PluginRegistry, path: string, options: Partial<AppRouterOptions> = {}) {
	const lng = await initI18n({ lng: "en" });
	const router = createAppRouter({ registry, initialEntries: [path], ...options });
	render(
		<I18nextProvider i18n={lng}>
			<AuthProvider auth={fakeAuth()}>
				<PluginRegistryProvider registry={registry}>
					<RouterProvider router={router} />
				</PluginRegistryProvider>
			</AuthProvider>
		</I18nextProvider>,
	);
	return { router };
}

const tabId = (ownerId: string, name: string) => coreTestIds.navTab(ownerId, name);
const itemId = (name: string) => coreTestIds.sidebarItem("ctx.hub", "ctx", name);
const hrefOf = (testId: string) => screen.getByTestId(testId).getAttribute("href");
const addressOf = (router: { state: { location: { pathname: string; search: string } } }) => router.state.location.pathname + router.state.location.search;

describe("createAppRouter: context parameters", () => {
	afterEach(cleanup);

	describe("tabs", () => {
		it("carry the context parameters of the active plugins and drop view parameters", async () => {
			await renderRouter(registryOf(ctx, ward), "/ctx/overview?piz=7&ward=2&formId=3");
			await screen.findByText("Seite overview");

			expect(hrefOf(tabId("ctx", "hub"))).toBe("/ctx/hub?piz=7&ward=2");
			expect(hrefOf(tabId("ward", "list"))).toBe("/ward/list?piz=7&ward=2");
		});

		it("drop the parameters of a plugin that is not active", async () => {
			await renderRouter(registryOf(ctx, plain), "/ctx/overview?piz=7&ward=2");
			await screen.findByText("Seite overview");

			expect(hrefOf(tabId("plain", "page"))).toBe("/plain/page?piz=7");
		});

		it("carry nothing when no plugin declares a context parameter", async () => {
			await renderRouter(registryOf(plain), "/plain/page?piz=7&formId=3");
			await screen.findByText("Seite page");

			expect(hrefOf(tabId("plain", "page"))).toBe("/plain/page");
		});

		it("keep the parameters when the user switches the tab, and the new view does not see the view parameters", async () => {
			const { router } = await renderRouter(registryOf(ctx, ward), "/ctx/overview?piz=7&formId=3");
			await screen.findByText("Seite overview");

			fireEvent.click(screen.getByTestId(tabId("ward", "list")));

			await screen.findByText("Seite list");
			expect(addressOf(router)).toBe("/ward/list?piz=7");
		});
	});

	describe("sidebar entries", () => {
		it("carry the context parameters and drop view parameters", async () => {
			await renderRouter(registryOf(ctx, ward), "/ctx/hub/ctx/first?piz=7&ward=2&formId=3");
			await screen.findByText("Seite first");

			expect(hrefOf(itemId("second"))).toBe("/ctx/hub/ctx/second?piz=7&ward=2");
		});

		it("keep the parameters when the user switches the entry", async () => {
			const { router } = await renderRouter(registryOf(ctx), "/ctx/hub/ctx/first?piz=7&formId=3");
			await screen.findByText("Seite first");

			fireEvent.click(screen.getByTestId(itemId("second")));

			await screen.findByText("Seite second");
			expect(addressOf(router)).toBe("/ctx/hub/ctx/second?piz=7");
		});
	});

	describe("redirects", () => {
		it("from / lead to the start view with the context parameters, without view parameters", async () => {
			const { router } = await renderRouter(registryOf(ctx, ward), "/?piz=7&formId=3&ward=2");

			await waitFor(() => expect(addressOf(router)).toBe("/ctx/overview?piz=7&ward=2"));
			expect(await screen.findByText("Seite overview")).toBeTruthy();
		});

		it("from / lead to a configured start entry of a sidebar with the context parameters", async () => {
			const { router } = await renderRouter(registryOf(ctx), "/?piz=7", { navigation: { start: "ctx/hub/ctx/second" } });

			await waitFor(() => expect(addressOf(router)).toBe("/ctx/hub/ctx/second?piz=7"));
		});

		it("from the main route of a sidebar lead to its first entry with the context parameters", async () => {
			const { router } = await renderRouter(registryOf(ctx), "/ctx/hub?piz=7&formId=3");

			await waitFor(() => expect(addressOf(router)).toBe("/ctx/hub/ctx/first?piz=7"));
			expect(await screen.findByText("Seite first")).toBeTruthy();
		});

		it("lead without a query when there is no context parameter in the address", async () => {
			const { router } = await renderRouter(registryOf(ctx), "/?formId=3");

			await waitFor(() => expect(addressOf(router)).toBe("/ctx/overview"));
		});

		it("replace the entry in the history, so the back button does not return to the redirect", async () => {
			const { router } = await renderRouter(registryOf(ctx), "/?piz=7");

			await waitFor(() => expect(addressOf(router)).toBe("/ctx/overview?piz=7"));
			expect(router.state.historyAction).toBe("REPLACE");
		});
	});
});
