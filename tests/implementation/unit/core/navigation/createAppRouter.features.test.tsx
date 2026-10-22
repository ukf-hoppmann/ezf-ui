import { cleanup, render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { I18nextProvider } from "react-i18next";
import { RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { AuthProvider, coreTestIds, initI18n, PluginRegistryProvider } from "../../../../../src/core";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { createAppRouter } from "../../../../../src/core/navigation/createAppRouter";
import { createPluginRegistry } from "../../../../../src/core/plugins/createPluginRegistry";
import type { Contribution, PluginCatalogue } from "../../../../../src/core/plugins/types";
import { fakeAuth } from "../../../../helpers/fakeAuth";

const icon = () => null;
const pageOf = (text: string) => async (): Promise<{ default: ComponentType }> => ({ default: () => <p>{text}</p> });

function hub(feature?: string): Contribution {
	return { slot: "core.main", name: "hub", title: "t.hub", icon, layout: { sidebar: true }, ...(feature ? { feature } : {}) };
}

function tab(name: string, feature?: string): Contribution {
	return { slot: "core.main", name, title: `t.${name}`, icon, page: pageOf(`Seite ${name}`), ...(feature ? { feature } : {}) };
}

function entry(name: string, feature?: string): Contribution {
	return { slot: "example.hub", name, title: `t.${name}`, icon, page: pageOf(`Seite ${name}`), ...(feature ? { feature } : {}) };
}

/** `example` declares the features `overview` and `form`; its tabs and entries belong to them. */
const catalogue: PluginCatalogue = {
	example: {
		manifest: { requires: [], features: ["overview", "form"] },
		load: async () => ({
			plugin: {
				i18n: { de: {}, en: {}, fr: {} },
				contributions: [hub(), tab("report", "overview"), tab("plain"), entry("first", "overview"), entry("second", "form")],
			},
		}),
	},
};

async function renderApp(features: Record<string, boolean>, path: string) {
	const i18n = await initI18n({ lng: "en" });
	i18n.addResourceBundle("en", "example", { "t.hub": "Hub", "t.report": "Report", "t.plain": "Plain", "t.first": "First", "t.second": "Second" });
	const registry = await createPluginRegistry({
		config: { plugins: { example: { enabled: true, features } } },
		catalogue,
		i18n,
		logger: createLogging().forOrigin("core"),
	});
	const router = createAppRouter({ registry, initialEntries: [path] });
	render(
		<I18nextProvider i18n={i18n}>
			<AuthProvider auth={fakeAuth()}>
				<PluginRegistryProvider registry={registry}>
					<RouterProvider router={router} />
				</PluginRegistryProvider>
			</AuthProvider>
		</I18nextProvider>,
	);
	return { router };
}

const item = (name: string) => screen.queryByTestId(coreTestIds.sidebarItem("example.hub", "example", name));

describe("createAppRouter: features", () => {
	afterEach(cleanup);

	it("shows the tabs and entries of the active features and leaves out the others", async () => {
		await renderApp({ overview: true, form: false }, "/example/hub/example/first");

		expect(await screen.findByText("Seite first")).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.navTab("example", "report"))).not.toBeNull();
		expect(screen.queryByTestId(coreTestIds.navTab("example", "plain"))).not.toBeNull();
		expect(item("first")).not.toBeNull();
		expect(item("second")).toBeNull();
	});

	it("leaves out the tab whose page belongs to an inactive feature", async () => {
		const { router } = await renderApp({ overview: false, form: true }, "/example/plain");

		expect(await screen.findByText("Seite plain")).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.navTab("example", "report"))).toBeNull();
		await router.navigate("/example/report");
		expect(await screen.findByTestId(coreTestIds.notFound)).toBeTruthy();
	});

	it("leads the URL of an entry of an inactive feature to not-found", async () => {
		await renderApp({ overview: true, form: false }, "/example/hub/example/second");

		expect(await screen.findByTestId(coreTestIds.notFound)).toBeTruthy();
	});

	it("makes the first remaining entry the start page of the tab", async () => {
		const { router } = await renderApp({ overview: false, form: true }, "/example/hub");

		expect(await screen.findByText("Seite second")).toBeTruthy();
		expect(router.state.location.pathname).toBe("/example/hub/example/second");
	});

	it("keeps a tab with a sidebar without entries and shows the notice for an empty sidebar", async () => {
		await renderApp({ overview: false, form: false }, "/example/hub");

		expect(await screen.findByTestId(coreTestIds.noEntries)).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.navTab("example", "hub"))).not.toBeNull();
	});
});
