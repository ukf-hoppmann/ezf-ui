import { act, cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { AppRouter, AuthProvider, coreTestIds, createAppRouter, createAppStore, initI18n, PluginRegistryProvider, StoreProvider, type PluginSelection } from "../../../../../src/core";
import { patientTestIds } from "../../../../../src/plugins/patient";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection } from "../../../../helpers/fakeBackend";
import { anna, jsonAnswer } from "../../../../helpers/patientHost";

const page = "/patient/details/process-manager/processes";
const answers = { "/getPatientList": () => jsonAnswer([anna]), "/getTableRowCount": jsonAnswer(1), "/getProcessListById": () => jsonAnswer([]) };

const selection = (processManager: { enabled: boolean; features?: Record<string, boolean> }): PluginSelection => ({
	plugins: { patient: { enabled: true }, "process-manager": processManager },
});
const allOn = selection({ enabled: true, features: { processes: true, "process-overview": true } });

async function startAt(path: string, config: PluginSelection, lng = "de") {
	const i18n = await initI18n({ lng });
	const registry = await startPlugins({ config, catalogue, i18n });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection(answers);
	const store = createAppStore({ registry, connection: backend.connection });
	await act(async () => {
		render(
			<I18nextProvider i18n={i18n}>
				<AuthProvider auth={fakeAuth()}>
					<PluginRegistryProvider registry={registry}>
						<StoreProvider store={store}>
							<AppRouter router={createAppRouter({ registry, initialEntries: [path] })} />
						</StoreProvider>
					</PluginRegistryProvider>
				</AuthProvider>
			</I18nextProvider>,
		);
	});
	return { registry, i18n };
}

const entry = () => screen.queryByTestId(coreTestIds.sidebarItem("patient.details", "process-manager", "processes"));
const entryInOverview = () => screen.queryByTestId(coreTestIds.sidebarItem("patient.overview", "process-manager", "processes"));
const detailsTab = () => screen.queryByTestId(coreTestIds.navTab("patient", "details"));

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
		const registry = await startPlugins({ config: allOn, catalogue, i18n });

		expect(registry!.statuses().find((status) => status.id === "process-manager")).toEqual({ id: "process-manager", status: "active" });
		expect([...registry!.features("process-manager")].sort()).toEqual(["process-overview", "processes"]);
		for (const lng of ["de", "en", "fr"]) {
			expect(i18n.getFixedT(lng, "process-manager")("entry.processes")).not.toBe("entry.processes");
		}
	});
});

describe("the process manager plugin: the entry Prozesse", () => {
	afterEach(cleanup);

	it("hangs „Prozesse“ into the sidebar of the tab Details of patient, not into Übersicht", async () => {
		await startAt(`/patient/overview/patient/patients`, allOn);

		expect(await screen.findByTestId(patientTestIds.patientsPage)).toBeTruthy();
		expect(detailsTab()?.textContent).toBe("Details");
		expect(entryInOverview()).toBeNull();
	});

	it("opens „Prozesse“ as the start page of the tab Details", async () => {
		await startAt("/patient/details", allOn);

		expect(await screen.findByTestId(processManagerTestIds.processesPage)).toBeTruthy();
		expect(entry()?.textContent).toBe("Prozesse");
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

	it("leaves the app running with the plugin switched off", async () => {
		const { registry } = await startAt("/patient/overview/patient/patients", selection({ enabled: false }));

		expect(await screen.findByTestId(patientTestIds.patientsPage)).toBeTruthy();
		expect(entry()).toBeNull();
		expect(registry.statuses().find((status) => status.id === "process-manager")?.status).toBe("disabled");
	});

	it("keeps the tab Details with the notice for an empty sidebar when the plugin is switched off (rule plugins 2.4)", async () => {
		await startAt("/patient/details", selection({ enabled: false }));

		expect(await screen.findByTestId(coreTestIds.noEntries)).toBeTruthy();
		expect(detailsTab()).toBeTruthy();
	});
});

describe("the process manager plugin: the entry Prozessübersicht", () => {
	afterEach(cleanup);
	const overviewPage = "/patient/overview/process-manager/process-overview";
	const overviewEntry = () => screen.queryByTestId(coreTestIds.sidebarItem("patient.overview", "process-manager", "process-overview"));

	it("hangs „Prozessübersicht“ into the sidebar of the tab Übersicht, next to the patients", async () => {
		await startAt("/patient/overview/patient/patients", allOn);

		expect(await screen.findByTestId(patientTestIds.patientsPage)).toBeTruthy();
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
	});

	it("keeps the entry of the overview when only the feature processes is switched off", async () => {
		await startAt("/patient/overview/patient/patients", selection({ enabled: true, features: { processes: false, "process-overview": true } }));

		expect(await screen.findByTestId(patientTestIds.patientsPage)).toBeTruthy();
		expect(overviewEntry()).toBeTruthy();
	});
});

