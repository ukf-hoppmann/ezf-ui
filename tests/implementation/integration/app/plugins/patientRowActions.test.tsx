import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it } from "vitest";
import { coreContributions } from "../../../../../src/app/coreContributions";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { AppRouter, AuthProvider, createAppRouter, createAppStore, initI18n, PluginRegistryProvider, StoreProvider, viewPath, type PluginSelection } from "../../../../../src/core";
import { patientTestIds, type Patient } from "../../../../../src/plugins/patient";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager";
import { fakeAuth } from "../../../../helpers/fakeAuth";
import { fakeConnection } from "../../../../helpers/fakeBackend";
import { anna, jsonAnswer } from "../../../../helpers/patientHost";

/** The row actions of `patient` with the action of `process-manager` in the running app (only the backend is faked). */

const berta: Patient = { ...anna, id: "id-2", first_name: "Berta", last_name: "Beispiel", sex: "m", primary_hospital_id: "00000002" };
const patientsEntry = "/core/overview/patient/patients";
const processesPath = viewPath("process-manager", "processes", { ownerId: "process-manager", name: "processes" });
const answers = {
	"/getPatientList": () => jsonAnswer([anna, berta]),
	"/getTableRowCount": () => jsonAnswer(2),
	"/getProcessListById": () => jsonAnswer([]),
};

const selection = (processes: boolean): PluginSelection => ({
	plugins: { patient: { enabled: true }, "process-manager": { enabled: true, features: { processes, "process-overview": true } } },
});

async function start(config: PluginSelection) {
	const i18n = await initI18n({ lng: "de" });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const store = createAppStore({ registry, connection: fakeConnection(answers).connection });
	const router = createAppRouter({ registry, coreContributions, initialEntries: [patientsEntry] });
	await act(async () => {
		render(
			<I18nextProvider i18n={i18n}>
				<AuthProvider auth={fakeAuth()}>
					<PluginRegistryProvider registry={registry}>
						<StoreProvider store={store}>
							<AppRouter router={router} />
						</StoreProvider>
					</PluginRegistryProvider>
				</AuthProvider>
			</I18nextProvider>,
		);
	});
	return router;
}

const where = (router: { state: { location: { pathname: string; search: string } } }) => router.state.location.pathname + router.state.location.search;
const rowCell = async (piz: string) => {
	await waitFor(() => expect(screen.getByTestId(patientTestIds.patientTable).querySelector(`.ag-row[row-id="${piz}"] [col-id="last_name"]`)).not.toBeNull(), { timeout: 5000 });
	return screen.getByTestId(patientTestIds.patientTable).querySelector(`.ag-row[row-id="${piz}"] [col-id="last_name"]`) as HTMLElement;
};
const action = (ownerId: string, name: string, piz: string) => patientTestIds.rowAction(ownerId, name, piz);

afterEach(cleanup);

describe("row actions of the patient table with the process manager", () => {
	it("opens the processes of the patient on a double click on a row", async () => {
		const router = await start(selection(true));

		fireEvent.doubleClick(await rowCell("00000002"));

		await waitFor(() => expect(where(router)).toBe(`${processesPath}?piz=00000002`));
		expect(await screen.findByTestId(processManagerTestIds.processesPage)).toBeTruthy();
	});

	it("opens the processes of the patient on a click on its item in the menu", async () => {
		const router = await start(selection(true));
		await rowCell("00000002");

		fireEvent.click(await screen.findByTestId(patientTestIds.rowActionsMenu("00000002")));
		fireEvent.click(await screen.findByTestId(action("process-manager", "open-processes", "00000002")));

		await waitFor(() => expect(where(router)).toBe(`${processesPath}?piz=00000002`));
		expect(await screen.findByTestId(processManagerTestIds.processesPage)).toBeTruthy();
	});

	it("has no three dots and only selects on a double click with the feature processes switched off", async () => {
		const router = await start(selection(false));
		await rowCell("00000002");

		expect(screen.queryByTestId(patientTestIds.rowActionsMenu("00000002"))).toBeNull();
		expect(screen.getByTestId(action("patient", "edit", "00000002"))).toBeTruthy();
		// A real double click contains two clicks; the double click itself must add nothing.
		const row = await rowCell("00000002");
		fireEvent.click(row);
		fireEvent.click(row);
		fireEvent.doubleClick(row);

		await waitFor(() => expect(where(router)).toBe(`${patientsEntry}?piz=00000002`));
	});

	it("still opens the master data with the pencil", async () => {
		const router = await start(selection(true));
		await rowCell("00000002");

		fireEvent.click(await screen.findByTestId(action("patient", "edit", "00000002")));

		await waitFor(() => expect(where(router)).toBe(`${patientsEntry}?piz=00000002&edit=1`));
		expect(await screen.findByTestId(patientTestIds.coreDataPanel)).toBeTruthy();
	});

	it("shows the pencil as an icon and the processes in the menu behind the three dots", async () => {
		await start(selection(true));
		await rowCell("00000002");

		expect(screen.getByTestId(action("patient", "edit", "00000002"))).toBeTruthy();
		expect(screen.queryByTestId(action("process-manager", "open-processes", "00000002"))).toBeNull();
		fireEvent.click(screen.getByTestId(patientTestIds.rowActionsMenu("00000002")));
		expect((await screen.findByTestId(action("process-manager", "open-processes", "00000002"))).textContent).toContain("Doppelklick");
	});
});
