import { act, cleanup, render, screen, within } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { coreContributions } from "../../../../src/app/coreContributions";
import { catalogue } from "../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../src/app/plugins/startPlugins";
import { AppRouter, AuthProvider, coreTestIds, createAppRouter, createAppStore, initI18n, PluginRegistryProvider, StoreProvider, type PluginSelection } from "../../../../src/core";
import { fakeAuth } from "../../../helpers/fakeAuth";
import { fakeConnection } from "../../../helpers/fakeBackend";

async function startAt(path: string, config: PluginSelection) {
	const i18n = await initI18n({ lng: "de" });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const store = createAppStore({ registry, connection: fakeConnection({}).connection });
	await act(async () => {
		render(
			<I18nextProvider i18n={i18n}>
				<AuthProvider auth={fakeAuth()}>
					<PluginRegistryProvider registry={registry}>
						<StoreProvider store={store}>
							<AppRouter router={createAppRouter({ registry, coreContributions, initialEntries: [path] })} />
						</StoreProvider>
					</PluginRegistryProvider>
				</AuthProvider>
			</I18nextProvider>,
		);
	});
}

afterEach(() => cleanup());

describe("the tabs the core contributes", () => {
	it("has the tab overview with header and sidebar, titled in de, en, and fr", async () => {
		expect(coreContributions).toEqual([expect.objectContaining({ slot: "core.main", name: "overview", title: "tab.overview", layout: { header: true, sidebar: true } })]);
		const i18n = await initI18n({ lng: "de" });
		expect(i18n.getFixedT("de", "core")("tab.overview")).toBe("Übersicht");
		for (const lng of ["en", "fr"]) expect(i18n.getFixedT(lng, "core")("tab.overview")).not.toBe("tab.overview");
	});

	it("shows the overview as the first tab, and the notice for an empty sidebar when no plugin hangs into it", async () => {
		await startAt("/core/overview", { plugins: {} });

		const tabs = within(screen.getByTestId(coreTestIds.tabBar)).getAllByRole("tab");
		expect(tabs[0]?.getAttribute("data-testid")).toBe(coreTestIds.navTab("core", "overview"));
		expect(tabs[0]?.textContent).toContain("Übersicht");
		expect(await screen.findByTestId(coreTestIds.noEntries)).toBeTruthy();
	});
});
