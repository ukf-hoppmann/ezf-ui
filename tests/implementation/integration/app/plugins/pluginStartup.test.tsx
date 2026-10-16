import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildCatalogue } from "../../../../../src/app/plugins/buildCatalogue";
import { StartedView } from "../../../../../src/app/StartedView";
import { catalogue as appCatalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import {
	AppRouter,
	coreTestIds,
	createAppRouter,
	initI18n,
	ModalHost,
	modals,
	PluginRegistryProvider,
	type PluginSelection,
	type PluginCatalogue,
	AuthProvider,
} from "../../../../../src/core";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { createErrors } from "../../../../../src/core/errors/createErrors";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { MemorySink } from "../../../../../src/core/logging/MemorySink";

/** Plugins for failure cases; they live here and not in src/plugins. */
const fixtures = buildCatalogue(
	import.meta.glob("./fixtures/*/plugin.json", { eager: true, import: "default" }),
	import.meta.glob("./fixtures/*/index.ts"),
);

/** The start as `main.tsx` does it, after the config was loaded. */
async function start(config: PluginSelection, catalogue: PluginCatalogue, lng = "de") {
	const i18n = await initI18n({ lng });
	const logging = createLogging();
	const sink = new MemorySink("console");
	logging.addSink(sink, { level: "debug" });
	const errors = createErrors({ logging, modals });

	const registry = await startPlugins({ config, catalogue, i18n, logging, errors });
	await act(async () => {
		render(
			<StrictMode>
				<I18nextProvider i18n={i18n}>
					<ModalHost />
					{registry ? (
						<AuthProvider auth={fakeAuth()}>
							<PluginRegistryProvider registry={registry}>
								<AppRouter router={createAppRouter({ registry, initialEntries: ["/"] })} />
							</PluginRegistryProvider>
						</AuthProvider>
					) : (
						<StartedView started={{ kind: "stopped" }} />
					)}
				</I18nextProvider>
			</StrictMode>,
		);
	});
	return { registry, i18n, sink };
}

/** The real catalogue of the app, with a spy on the loader of the example plugin. */
function spiedAppCatalogue() {
	const load = vi.fn(appCatalogue.example!.load!);
	return { catalogue: { ...appCatalogue, example: { ...appCatalogue.example!, load } }, load };
}

describe("start with the example plugin", () => {
	afterEach(() => {
		// The standard dialog queue is shared; close what a test left open.
		const close = screen.queryByTestId(coreTestIds.modalClose);
		if (close) fireEvent.click(close);
		cleanup();
	});

	it("is found by the folder scan of the app", () => {
		expect(Object.keys(appCatalogue)).toContain("example");
	});

	it("activates the example plugin when it is switched on and uses its own texts", async () => {
		const { catalogue, load } = spiedAppCatalogue();
		const { registry, i18n } = await start({ plugins: { example: { enabled: true } } }, catalogue);

		expect(registry?.statuses()).toContainEqual({ id: "example", status: "active" });
		expect(registry?.active().map((active) => active.id)).toEqual(["example"]);
		expect(load).toHaveBeenCalledTimes(1);
		expect(i18n.t("title", { ns: "example" })).toBe("Beispiel-Plugin");
		expect(i18n.t("title", { ns: "example", lng: "en" })).toBe("Example plugin");
		expect(screen.getByTestId(coreTestIds.rootLayout)).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});

	it("does not load the code of the example plugin when it is switched off", async () => {
		const { catalogue, load } = spiedAppCatalogue();
		const { registry, i18n } = await start({ plugins: { example: { enabled: false } } }, catalogue);

		expect(registry?.statuses()).toContainEqual({ id: "example", status: "disabled" });
		expect(load).not.toHaveBeenCalled();
		expect(i18n.hasResourceBundle("de", "example")).toBe(false);
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});

	it("does not start with a config that names an unknown plugin, and says so", async () => {
		const { catalogue, load } = spiedAppCatalogue();
		const { registry, sink } = await start({ plugins: { example: { enabled: true }, ghost: { enabled: true } } }, catalogue);

		expect(registry).toBeUndefined();
		expect(load).not.toHaveBeenCalled();
		// Only the layout without tabs: the application stays away, the switches stay usable.
		expect(screen.getByTestId(coreTestIds.rootLayout)).toBeTruthy();
		expect(screen.queryByTestId(coreTestIds.tabBar)).toBeNull();
		expect(screen.getByTestId(coreTestIds.modalMessage).textContent).toBe(
			"Die Anwendung ist falsch konfiguriert. Bitte wenden Sie sich an den Support.",
		);
		fireEvent.click(screen.getByTestId(coreTestIds.modalDetailsToggle));
		expect(screen.getByTestId(coreTestIds.modalDetails).textContent).toContain("config-unknown-plugin");
		expect(sink.entries).toEqual([expect.objectContaining({ level: "error", action: "activate-plugins" })]);
	});
});

describe("start with failing plugins", () => {
	afterEach(() => {
		const close = screen.queryByTestId(coreTestIds.modalClose);
		if (close) fireEvent.click(close);
		cleanup();
	});

	const allOn: PluginSelection = {
		plugins: { healthy: { enabled: true }, broken: { enabled: true }, "needs-broken": { enabled: true }, "no-index": { enabled: true } },
	};

	it("keeps the app and the unaffected plugins running", async () => {
		const { registry } = await start(allOn, fixtures);
		const statuses = registry?.statuses() ?? [];

		expect(screen.getByTestId(coreTestIds.rootLayout)).toBeTruthy();
		expect(registry?.active().map((active) => active.id)).toEqual(["healthy"]);
		expect(statuses).toContainEqual(expect.objectContaining({ id: "broken", status: "failed", code: "import-failed" }));
		expect(statuses).toContainEqual(expect.objectContaining({ id: "no-index", status: "failed", code: "definition-missing" }));
		expect(statuses).toContainEqual(
			expect.objectContaining({ id: "needs-broken", status: "blocked", code: "requires-failed", cause: ["broken"] }),
		);
	});

	it("shows one notice for all failed plugins with the plugins they affect", async () => {
		await start(allOn, fixtures);

		const message = screen.getByTestId(coreTestIds.modalMessage).textContent ?? "";
		expect(message).toContain("broken (betroffen: needs-broken)");
		expect(message).toContain("no-index");
		fireEvent.click(screen.getByTestId(coreTestIds.modalClose));
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});

	it("logs failures as error, the affected plugin as warn", async () => {
		const { sink } = await start(allOn, fixtures);
		const levelOf = (plugin: string) =>
			sink.entries.find((entry) => (entry.data as { plugin?: string }).plugin === plugin)?.level;

		expect(levelOf("broken")).toBe("error");
		expect(levelOf("no-index")).toBe("error");
		expect(levelOf("needs-broken")).toBe("warn");
		expect(levelOf("healthy")).toBe("debug");
	});

	it("shows no notice when a plugin is inactive only because a required plugin is switched off", async () => {
		// Without the folder that is broken in any case.
		const catalogue = Object.fromEntries(Object.entries(fixtures).filter(([id]) => id !== "no-index"));
		const { registry } = await start({ plugins: { healthy: { enabled: true }, "needs-broken": { enabled: true } } }, catalogue);

		expect(registry?.statuses()).toContainEqual(
			expect.objectContaining({ id: "needs-broken", status: "blocked", code: "requires-disabled" }),
		);
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});

	it("reports a broken plugin folder even when the plugin is switched off", async () => {
		await start({ plugins: {} }, fixtures);

		expect(screen.getByTestId(coreTestIds.modalMessage).textContent).toContain("no-index");
	});
});
