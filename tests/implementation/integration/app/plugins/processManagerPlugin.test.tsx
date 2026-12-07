import { act, cleanup, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { coreContributions } from "../../../../../src/app/coreContributions";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { AppRouter, AuthProvider, coreTestIds, createAppRouter, createAppStore, initI18n, PluginRegistryProvider, StoreProvider, type PluginSelection } from "../../../../../src/core";
import { patientTestIds } from "../../../../../src/plugins/patient";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection } from "../../../../helpers/fakeBackend";
import { anna, jsonAnswer } from "../../../../helpers/patientHost";

const tabPath = "/process-manager/processes";
const page = "/process-manager/processes/process-manager/processes";
const slot = "process-manager.processes";
const answers = { "/getPatientList": () => jsonAnswer([anna]), "/getTableRowCount": jsonAnswer(1), "/getProcessListById": () => jsonAnswer([]) };

const selection = (processManager: { enabled: boolean; features?: Record<string, boolean> }): PluginSelection => ({
	plugins: { patient: { enabled: true }, "process-manager": processManager },
});
const allOn = selection({ enabled: true, features: { processes: true, "process-overview": true } });

async function startAt(path: string, config: PluginSelection, lng = "de") {
	const i18n = await initI18n({ lng });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection(answers);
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

const entry = () => screen.queryByTestId(coreTestIds.sidebarItem(slot, "process-manager", "processes"));
const processesTab = () => coreTestIds.navTab("process-manager", "processes");

describe("the process manager plugin: catalogue and configuration", () => {
	it("is in the catalogue, requires patient, declares its features, and is switched on with both features in public/plugins.json", () => {
		const manifest = JSON.parse(readFileSync("src/plugins/process-manager/plugin.json", "utf8"));
		const config = JSON.parse(readFileSync("public/plugins.json", "utf8")) as { plugins: Record<string, unknown> };

		expect(Object.keys(catalogue)).toContain("process-manager");
		expect(manifest).toEqual({ requires: ["patient"], features: ["processes", "process-overview"] });
		expect(config.plugins["process-manager"]).toEqual({ enabled: true, features: { processes: true, "process-overview": true } });
	});

	it("starts active with its texts in de, en, and fr", async () => {
		const i18n = await initI18n({ lng: "en" });
		const registry = await startPlugins({ config: allOn, catalogue, i18n, coreContributions });

		expect(registry!.statuses().find((status) => status.id === "process-manager")).toEqual({ id: "process-manager", status: "active" });
		expect([...registry!.features("process-manager")].sort()).toEqual(["process-overview", "processes"]);
		for (const lng of ["de", "en", "fr"]) {
			expect(i18n.getFixedT(lng, "process-manager")("entry.processes")).not.toBe("entry.processes");
		}
	});
});

describe("the process manager plugin: row action in the patient table", () => {
	it("contributes the action open-processes to patient.row-actions with the feature processes, as primary action", async () => {
		const i18n = await initI18n({ lng: "en" });
		const registry = await startPlugins({ config: allOn, catalogue, i18n, coreContributions });

		const entry = registry!.actions("patient.row-actions").find(({ ownerId, action }) => ownerId === "process-manager" && action.name === "open-processes");
		expect(entry?.action).toMatchObject({ slot: "patient.row-actions", title: "action.openProcesses", feature: "processes", primary: true, target: { ownerId: "process-manager", name: "processes" } });
		for (const [lng, text] of [["de", "In Prozessen öffnen"], ["en", "Open in processes"], ["fr", "Ouvrir dans les processus"]]) {
			expect(i18n.getFixedT(lng, "process-manager")("action.openProcesses")).toBe(text);
		}
	});
});

describe("the process manager plugin: the tab Prozesse", () => {
	afterEach(cleanup);

	it("has its own tab Prozesse after the tab Übersicht of the core", async () => {
		await startAt(page, allOn);

		expect(await screen.findByTestId(processManagerTestIds.processesPage)).toBeTruthy();
		const tabs = within(screen.getByTestId(coreTestIds.tabBar)).getAllByRole("tab").map((tab) => tab.getAttribute("data-testid"));
		expect(tabs.indexOf(processesTab())).toBeGreaterThan(tabs.indexOf(coreTestIds.navTab("core", "overview")));
		expect(screen.getByTestId(processesTab()).textContent).toBe("Prozesse");
	});

	it("keeps the tab Prozesse with the notice for an empty sidebar when both features are switched off (rule plugins 2.4)", async () => {
		await startAt(tabPath, selection({ enabled: true, features: { processes: false, "process-overview": false } }));

		expect(await screen.findByTestId(coreTestIds.noEntries)).toBeTruthy();
		expect(screen.queryByTestId(processesTab())).toBeTruthy();
	});

	it("has no tab Prozesse with the plugin switched off, and the app runs", async () => {
		const { registry } = await startAt("/core/overview", selection({ enabled: false }));

		expect(await screen.findByTestId(coreTestIds.tabBar)).toBeTruthy();
		expect(screen.queryByTestId(processesTab())).toBeNull();
		expect(registry.statuses().find((status) => status.id === "process-manager")?.status).toBe("disabled");
	});
});

describe("the process manager plugin: the entry Prozesse", () => {
	afterEach(cleanup);

	it("opens „Prozesse“ as the start page of the tab Prozesse", async () => {
		await startAt(tabPath, allOn);

		expect(await screen.findByTestId(processManagerTestIds.processesPage)).toBeTruthy();
		expect(entry()?.textContent).toBe("Prozesse");
		expect(entry()?.getAttribute("aria-current")).toBe("page");
	});

	it("shows the message of RequirePatient without a patient", async () => {
		await startAt(page, allOn);

		expect(await screen.findByTestId(processManagerTestIds.processesPage)).toBeTruthy();
		expect(await screen.findByTestId(patientTestIds.requirePatientMessage("none"))).toBeTruthy();
		expect(entry()?.getAttribute("aria-current")).toBe("page");
	});

	it("has neither entry nor page with the feature processes switched off", async () => {
		await startAt(page, selection({ enabled: true, features: { processes: false, "process-overview": true } }));

		expect(await screen.findByTestId(coreTestIds.notFound)).toBeTruthy();
		expect(entry()).toBeNull();
		expect(screen.queryByTestId(processManagerTestIds.processesPage)).toBeNull();
	});

	it("is no longer reachable under the old address in the tab Details of patient", async () => {
		await startAt("/patient/details/process-manager/processes", allOn);

		expect(await screen.findByTestId(coreTestIds.notFound)).toBeTruthy();
		expect(screen.queryByTestId(processManagerTestIds.processesPage)).toBeNull();
	});
});

describe("the process manager plugin: the entry Prozessübersicht", () => {
	afterEach(cleanup);
	const overviewPage = "/process-manager/processes/process-manager/process-overview";
	const overviewEntry = () => screen.queryByTestId(coreTestIds.sidebarItem(slot, "process-manager", "process-overview"));

	it("hangs „Prozessübersicht“ into the tab Prozesse, after „Prozesse“", async () => {
		await startAt(page, allOn);

		expect(await screen.findByTestId(processManagerTestIds.processesPage)).toBeTruthy();
		const entries = within(screen.getByTestId(coreTestIds.sidebar)).getAllByRole("link").map((link) => link.getAttribute("data-testid"));
		expect(entries.slice(0, 2)).toEqual([coreTestIds.sidebarItem(slot, "process-manager", "processes"), coreTestIds.sidebarItem(slot, "process-manager", "process-overview")]);
		expect(overviewEntry()?.textContent).toBe("Prozessübersicht");
	});

	it("opens the page of the overview with a hint to choose a template", async () => {
		await startAt(overviewPage, allOn);

		expect(await screen.findByTestId(processManagerTestIds.overviewPage)).toBeTruthy();
		expect(await screen.findByTestId(processManagerTestIds.overviewNotice("noTemplate"))).toBeTruthy();
		expect(overviewEntry()?.getAttribute("aria-current")).toBe("page");
	});

	it("has neither entry nor page with the feature process-overview switched off, while Prozesse stays", async () => {
		await startAt(overviewPage, selection({ enabled: true, features: { processes: true, "process-overview": false } }));

		expect(await screen.findByTestId(coreTestIds.notFound)).toBeTruthy();
		expect(overviewEntry()).toBeNull();
		expect(screen.queryByTestId(processManagerTestIds.overviewPage)).toBeNull();
		expect(entry()).toBeTruthy();
	});

	it("keeps the entry of the overview when only the feature processes is switched off", async () => {
		await startAt(tabPath, selection({ enabled: true, features: { processes: false, "process-overview": true } }));

		expect(await screen.findByTestId(processManagerTestIds.overviewPage)).toBeTruthy();
		expect(overviewEntry()).toBeTruthy();
	});
});
