import { act, cleanup, render, screen, within } from "@testing-library/react";
import { resolveSettings } from "../../../../../src/core/plugins/resolveSettings";
import { defaultPaperLayout, paperSettingsSchema } from "../../../../../src/plugins/molecular-data/variants/paperLayoutSource";
import { readFileSync } from "node:fs";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { buildCatalogue } from "../../../../../src/app/plugins/buildCatalogue";
import { coreContributions } from "../../../../../src/app/coreContributions";
import { catalogue as appCatalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import {
	AppRouter,
	AuthProvider,
	coreTestIds,
	createAppRouter,
	createAppStore,
	initI18n,
	PluginRegistryProvider,
	StoreProvider,
	type PluginCatalogue,
	type PluginSelection,
} from "../../../../../src/core";
import { molecularDataTestIds } from "../../../../../src/plugins/molecular-data";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection } from "../../../../helpers/fakeBackend";

/** An extension plugin of `molecular-data` that lives here and not in src/plugins. */
const withAddon: PluginCatalogue = {
	...appCatalogue,
	...buildCatalogue(
		import.meta.glob("./fixtures-molecular-data/*/plugin.json", { eager: true, import: "default" }),
		import.meta.glob("./fixtures-molecular-data/*/index.ts"),
	),
};

const tabPath = "/molecular-data/genetics";
const page = "/molecular-data/genetics/molecular-data/filter";
const slot = "molecular-data.genetics";

const selection = (molecularData: { enabled: boolean; features?: Record<string, boolean> }, patient = true): PluginSelection => ({
	plugins: { patient: { enabled: patient }, "molecular-data": molecularData },
});
const allOn = selection({ enabled: true, features: { filter: true } });

async function startAt(path: string, config: PluginSelection, lng = "de", catalogue: PluginCatalogue = appCatalogue) {
	const i18n = await initI18n({ lng });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection({});
	const store = createAppStore({ registry, connection: backend.connection });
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
	return { registry, i18n };
}

const entry = () => screen.queryByTestId(coreTestIds.sidebarItem(slot, "molecular-data", "filter"));
const tab = () => screen.queryByTestId(coreTestIds.navTab("molecular-data", "genetics"));
const statusOf = (registry: Awaited<ReturnType<typeof startPlugins>>) => registry!.statuses().find((status) => status.id === "molecular-data");

describe("the molecular-data plugin: catalogue and configuration", () => {
	it("is in the catalogue, requires patient, declares the features filter and variants, and is switched on in public/plugins.json (both features)", () => {
		const manifest = JSON.parse(readFileSync("src/plugins/molecular-data/plugin.json", "utf8"));
		const config = JSON.parse(readFileSync("public/plugins.json", "utf8")) as { plugins: Record<string, unknown> };

		expect(Object.keys(appCatalogue)).toContain("molecular-data");
		expect(manifest).toEqual({ requires: ["patient"], features: ["filter", "variants"] });
		expect(config.plugins["molecular-data"]).toEqual({ enabled: true, features: { filter: true, variants: true }, settingsFiles: { variantPaper: "molecular-data/variantPaper.json" } });
	});

	it("has a settings file for variantPaper that is valid and equals the default layout", () => {
		const file = JSON.parse(readFileSync("public/molecular-data/variantPaper.json", "utf8"));

		expect(resolveSettings(paperSettingsSchema, { variantPaper: file }).ok).toBe(true);
		expect(file).toEqual(defaultPaperLayout);
	});

	it("is listed in the example configuration", () => {
		const config = JSON.parse(readFileSync("configs/plugins.example.json", "utf8")) as { plugins: Record<string, unknown> };

		expect(config.plugins["molecular-data"]).toBeDefined();
	});

	it("starts active with its texts in de, en, and fr", async () => {
		const i18n = await initI18n({ lng: "en" });
		const registry = await startPlugins({ config: allOn, catalogue: appCatalogue, i18n, coreContributions });

		expect(statusOf(registry)).toEqual({ id: "molecular-data", status: "active" });
		expect([...registry!.features("molecular-data")]).toEqual(["filter"]);
		for (const lng of ["de", "en", "fr"]) {
			expect(i18n.getFixedT(lng, "molecular-data")("tab.genetics")).not.toBe("tab.genetics");
			expect(i18n.getFixedT(lng, "molecular-data")("entry.filter")).not.toBe("entry.filter");
		}
	});
});

describe("the molecular-data plugin: the tab Genetics and the entry Filter", () => {
	afterEach(cleanup);

	it("has the tab Genetics after the tab of the core and opens Filter as its start page", async () => {
		await startAt(tabPath, allOn);

		expect(await screen.findByTestId(molecularDataTestIds.filterPage)).toBeTruthy();
		const tabs = within(screen.getByTestId(coreTestIds.tabBar)).getAllByRole("tab").map((item) => item.getAttribute("data-testid"));
		expect(tabs).toContain(coreTestIds.navTab("molecular-data", "genetics"));
		expect(tab()?.textContent).toBe("Genetics");
		expect(entry()?.textContent).toBe("Filter");
		expect(entry()?.getAttribute("aria-current")).toBe("page");
	});

	it("makes the page reachable by its URL", async () => {
		await startAt(page, allOn);

		expect(await screen.findByTestId(molecularDataTestIds.filterPage)).toBeTruthy();
		expect(entry()?.getAttribute("aria-current")).toBe("page");
	});

	it("shows the texts in the language of the app", async () => {
		await startAt(page, allOn, "fr");

		expect(await screen.findByTestId(molecularDataTestIds.filterPage)).toBeTruthy();
		expect(entry()?.textContent).toBe("Filtre");
	});

	it("keeps the tab with the notice for an empty sidebar when the feature filter is switched off (rule plugins 2.4)", async () => {
		await startAt(tabPath, selection({ enabled: true, features: { filter: false } }));

		expect(await screen.findByTestId(coreTestIds.noEntries)).toBeTruthy();
		expect(tab()).toBeTruthy();
		expect(entry()).toBeNull();
	});

	it("has neither entry nor page with the feature filter switched off", async () => {
		await startAt(page, selection({ enabled: true, features: { filter: false } }));

		expect(await screen.findByTestId(coreTestIds.notFound)).toBeTruthy();
		expect(screen.queryByTestId(molecularDataTestIds.filterPage)).toBeNull();
	});

	it("has no tab with the plugin switched off, and the app runs", async () => {
		const { registry } = await startAt("/core/overview", selection({ enabled: false }));

		expect(await screen.findByTestId(coreTestIds.tabBar)).toBeTruthy();
		expect(tab()).toBeNull();
		expect(statusOf(registry)?.status).toBe("disabled");
	});

	it("is blocked, not failed, when patient is switched off, and the app runs", async () => {
		const { registry } = await startAt("/core/overview", selection({ enabled: true, features: { filter: true } }, false));

		expect(await screen.findByTestId(coreTestIds.tabBar)).toBeTruthy();
		expect(statusOf(registry)).toMatchObject({ status: "blocked", code: "requires-disabled", cause: ["patient"] });
		expect(tab()).toBeNull();
	});
});

describe("the molecular-data plugin: extension plugins", () => {
	afterEach(cleanup);
	const config: PluginSelection = { plugins: { ...allOn.plugins, "molecular-addon": { enabled: true } } };

	it("lets a plugin that requires molecular-data hang an entry into the slot, after Filter", async () => {
		await startAt(`${tabPath}/molecular-addon/extra`, config, "de", withAddon);

		expect(await screen.findByTestId("test.molecular-addon.page")).toBeTruthy();
		const entries = within(screen.getByTestId(coreTestIds.sidebar)).getAllByRole("link").map((link) => link.getAttribute("data-testid"));
		expect(entries).toEqual([coreTestIds.sidebarItem(slot, "molecular-data", "filter"), coreTestIds.sidebarItem(slot, "molecular-addon", "extra")]);
	});

	it("blocks the extension plugin when molecular-data is switched off", async () => {
		const { registry } = await startAt("/core/overview", { plugins: { patient: { enabled: true }, "molecular-data": { enabled: false }, "molecular-addon": { enabled: true } } }, "de", withAddon);

		expect(await screen.findByTestId(coreTestIds.tabBar)).toBeTruthy();
		expect(registry.statuses()).toContainEqual(expect.objectContaining({ id: "molecular-addon", status: "blocked", code: "requires-disabled" }));
	});
});
