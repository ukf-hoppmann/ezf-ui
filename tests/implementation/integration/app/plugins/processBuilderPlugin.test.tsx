import { act, cleanup, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { AppRouter, AuthProvider, coreTestIds, createAppRouter, createAppStore, initI18n, PluginRegistryProvider, StoreProvider, type PluginSelection } from "../../../../../src/core";
import { processBuilderTestIds } from "../../../../../src/plugins/process-builder";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection } from "../../../../helpers/fakeBackend";
import { coreContributions } from "../../../../../src/app/coreContributions";

const page = "/process-manager/processes/process-builder/editor";

const base = { patient: { enabled: true }, "process-manager": { enabled: true } };
const builderOn = (settings?: Record<string, unknown>): PluginSelection => ({ plugins: { ...base, "process-builder": { enabled: true, ...(settings ? { settings } : {}) } } });

async function startAt(path: string, config: PluginSelection, lng = "de") {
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

const status = (registry: Awaited<ReturnType<typeof startPlugins>>) => registry!.statuses().find((s) => s.id === "process-builder");
const entry = () => screen.queryByTestId(coreTestIds.sidebarItem("process-manager.processes", "process-builder", "editor"));

describe("the process builder plugin: catalogue and configuration", () => {
	it("is in the catalogue, requires process-manager, and has no features", () => {
		const manifest = JSON.parse(readFileSync("src/plugins/process-builder/plugin.json", "utf8"));

		expect(Object.keys(catalogue)).toContain("process-builder");
		expect(manifest).toEqual({ requires: ["process-manager"] });
	});

	it("is shown switched off in configs/plugins.example.json, with its setting", () => {
		const example = JSON.parse(readFileSync("configs/plugins.example.json", "utf8")) as { plugins: Record<string, unknown> };

		expect(example.plugins["process-builder"]).toEqual({ enabled: false, settings: { nameSeparator: "|$|" } });
	});

	it("starts active with its texts in de, en, and fr", async () => {
		const i18n = await initI18n({ lng: "en" });
		const registry = await startPlugins({ config: builderOn(), catalogue, i18n, coreContributions });

		expect(status(registry)).toEqual({ id: "process-builder", status: "active" });
		for (const lng of ["de", "en", "fr"]) {
			expect(i18n.getFixedT(lng, "process-builder")("entry.editor")).not.toBe("entry.editor");
		}
	});
});

describe("the process builder plugin: activation", () => {
	it("is off when it is not switched on", async () => {
		const registry = await startPlugins({ config: { plugins: base }, catalogue, i18n: await initI18n({ lng: "en" }), coreContributions });

		expect(status(registry)).toMatchObject({ status: "disabled" });
	});

	it("is blocked, not failed, when process-manager is switched off, and the app runs", async () => {
		const config: PluginSelection = { plugins: { patient: { enabled: true }, "process-manager": { enabled: false }, "process-builder": { enabled: true } } };
		const registry = await startPlugins({ config, catalogue, i18n: await initI18n({ lng: "en" }), coreContributions });

		expect(status(registry)).toMatchObject({ status: "blocked", code: "requires-disabled", cause: ["process-manager"] });
		expect(registry!.statuses().find((s) => s.id === "patient")).toEqual({ id: "patient", status: "active" });
	});

	it("is blocked when patient is switched off, which process-manager needs", async () => {
		const config: PluginSelection = { plugins: { "process-manager": { enabled: true }, "process-builder": { enabled: true } } };
		const registry = await startPlugins({ config, catalogue, i18n: await initI18n({ lng: "en" }), coreContributions });

		expect(status(registry)).toMatchObject({ status: "blocked", cause: ["process-manager", "patient"] });
	});
});

describe("the process builder plugin: settings", () => {
	it("uses | $ | as the separator of names without a setting", async () => {
		const registry = await startPlugins({ config: builderOn(), catalogue, i18n: await initI18n({ lng: "en" }), coreContributions });

		expect(registry!.active().find((p) => p.id === "process-builder")!.settings).toEqual({ nameSeparator: "|$|" });
	});

	it("reads the separator from the config", async () => {
		const registry = await startPlugins({ config: builderOn({ nameSeparator: "##" }), catalogue, i18n: await initI18n({ lng: "en" }), coreContributions });

		expect(registry!.active().find((p) => p.id === "process-builder")!.settings).toEqual({ nameSeparator: "##" });
	});

	it.each([
		["an empty separator", { nameSeparator: "" }],
		["a separator that is no text", { nameSeparator: 3 }],
		["an unknown setting", { nameSepperator: "#" }],
	])("fails only the builder for %s", async (_name, settings) => {
		const registry = await startPlugins({ config: builderOn(settings), catalogue, i18n: await initI18n({ lng: "en" }), coreContributions });

		expect(status(registry)).toMatchObject({ status: "failed", code: "settings-invalid" });
		expect(registry!.statuses().find((s) => s.id === "process-manager")).toEqual({ id: "process-manager", status: "active" });
	});
});

describe("the process builder plugin: navigation", () => {
	afterEach(cleanup);

	it("has no tab of its own; behind the entry „Builder“ in the tab Prozesse, after the entries of process-manager, is the page of the editor", async () => {
		await startAt(page, builderOn());

		expect(await screen.findByTestId(processBuilderTestIds.editorPage)).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.navTab("process-builder", "templates"))).toBeNull();
		expect(entry()?.textContent).toBe("Builder");
		expect(entry()?.getAttribute("aria-current")).toBe("page");
		const entries = within(screen.getByTestId(coreTestIds.sidebar)).getAllByRole("link").map((link) => link.getAttribute("data-testid"));
		expect(entries.at(-1)).toBe(coreTestIds.sidebarItem("process-manager.processes", "process-builder", "editor"));
	});

	it("shows the texts in the language of the app", async () => {
		await startAt(page, builderOn(), "en");

		expect(await screen.findByTestId(processBuilderTestIds.editorPage)).toBeTruthy();
		expect(entry()?.textContent).toBe("Builder");
	});

	it("is no longer reachable under the old address of the tab „Vorlagen“", async () => {
		await startAt("/process-builder/templates/process-builder/editor", builderOn());

		expect(await screen.findByTestId(coreTestIds.notFound)).toBeTruthy();
		expect(screen.queryByTestId(processBuilderTestIds.editorPage)).toBeNull();
	});

	it("has no entry when the builder is not switched on", async () => {
		await startAt("/process-manager/processes", { plugins: base });

		expect(await screen.findByTestId(coreTestIds.sidebar)).toBeTruthy();
		expect(entry()).toBeNull();
	});
});
