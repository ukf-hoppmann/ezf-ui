import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import {
	AppRouter,
	AuthProvider,
	coreTestIds,
	createAppRouter,
	createAppStore,
	definePlugin,
	initI18n,
	PluginRegistryProvider,
	StoreProvider,
	type PluginCatalogue,
	type PluginSelection,
} from "../../../../../src/core";
import { patientTestIds } from "../../../../../src/plugins/patient";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection } from "../../../../helpers/fakeBackend";
import { anna, jsonAnswer } from "../../../../helpers/patientHost";

/** A plugin that requires `patient` and hangs a second entry into its sidebar. */
const addonTestId = "test.addon-page";
const withAddon: PluginCatalogue = {
	...catalogue,
	"needs-patient": {
		manifest: { requires: ["patient"] },
		load: async () => ({
			plugin: definePlugin({
				i18n: { de: { entry: { extra: "Zusatz" } }, en: { entry: { extra: "Extra" } }, fr: { entry: { extra: "Extra" } } },
				contributions: [
					{ slot: "patient.overview", name: "extra", title: "entry.extra", icon: () => null, page: async () => ({ default: () => <p data-testid={addonTestId}>addon</p> }) },
				],
			}),
		}),
	},
};

const answers = { "/getPatientList": () => jsonAnswer([anna]), "/getTableRowCount": jsonAnswer(1) };
const patientOn: PluginSelection = { plugins: { patient: { enabled: true } } };
const withDependent: PluginSelection = { plugins: { patient: { enabled: true }, "needs-patient": { enabled: true } } };

async function startAt(path: string, config: PluginSelection, lng = "de") {
	const i18n = await initI18n({ lng });
	const registry = await startPlugins({ config, catalogue: withAddon, i18n });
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
	return { registry, ...backend };
}

const entryId = (ownerId: string, name: string) => coreTestIds.sidebarItem("patient.overview", ownerId, name);

describe("the patient plugin: tab Übersicht with the patient table", () => {
	afterEach(cleanup);

	it("shows the table under /patient/overview/patient/patients, with the tab and the entry selected", async () => {
		await startAt("/patient/overview/patient/patients", patientOn);

		expect(await screen.findByTestId(patientTestIds.patientsPage)).toBeTruthy();
		expect(screen.getByTestId(patientTestIds.patientTable)).toBeTruthy();
		expect(screen.getByTestId(coreTestIds.navTab("patient", "overview")).getAttribute("aria-selected")).toBe("true");
		expect(screen.getByTestId(entryId("patient", "patients")).getAttribute("aria-current")).toBe("page");
	});

	it("leads /patient/overview to the entry Patienten", async () => {
		await startAt("/patient/overview", patientOn);

		expect(await screen.findByTestId(patientTestIds.patientsPage)).toBeTruthy();
	});

	it("names the tab and the entry in the language of the interface", async () => {
		await startAt("/patient/overview/patient/patients", patientOn, "de");

		await screen.findByTestId(patientTestIds.patientsPage);
		expect(screen.getByTestId(coreTestIds.navTab("patient", "overview")).textContent).toBe("Übersicht");
		expect(screen.getByTestId(entryId("patient", "patients")).textContent).toBe("Patienten");
	});

	it("lets another plugin that requires patient hang an entry into the sidebar", async () => {
		await startAt("/patient/overview/needs-patient/extra", withDependent);

		expect(await screen.findByTestId(addonTestId)).toBeTruthy();
		expect(screen.getByTestId(entryId("patient", "patients"))).toBeTruthy();
		expect(screen.getByTestId(entryId("needs-patient", "extra")).getAttribute("aria-current")).toBe("page");
	});

	it("keeps the selected patient when the entry changes", async () => {
		await startAt("/patient/overview/patient/patients?piz=05687261", withDependent);
		await screen.findByTestId(patientTestIds.patientsPage);

		screen.getByTestId(entryId("needs-patient", "extra")).click();

		await waitFor(() => expect(screen.getByTestId(addonTestId)).toBeTruthy());
		expect(screen.getByTestId(entryId("needs-patient", "extra")).getAttribute("href")).toContain("piz=05687261");
	});
});
