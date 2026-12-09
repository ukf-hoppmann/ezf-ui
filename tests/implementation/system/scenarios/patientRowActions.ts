import { patientTestIds } from "../../../../src/plugins/patient/testIds";
import { processManagerTestIds } from "../../../../src/plugins/process-manager/testIds";
import { expectAddressPiz } from "../steps/address";
import type { App } from "../steps/browser";
import { waitForTestId } from "../steps/browser";
import { testPatients } from "../testData";
import { login } from "../steps/login";
import { clickRowAction, clickRowMenuAction, doubleClickRow, openPatientOverview } from "../steps/patientTable";

const { piz } = testPatients.paraNoid;

/** Übersicht: Doppelklick und Menü-Aktion „In Prozessen öffnen“ öffnen die Prozesse; der Stift öffnet die Stammdaten. */
export async function patientRowActionsScenario(app: App): Promise<void> {
	await login(app);

	await openPatientOverview(app);
	await doubleClickRow(app, piz);
	await waitForTestId(app, processManagerTestIds.processesPage);
	await expectAddressPiz(app, piz);

	await openPatientOverview(app);
	await clickRowMenuAction(app, "process-manager", "open-processes", piz);
	await waitForTestId(app, processManagerTestIds.processesPage);
	await expectAddressPiz(app, piz);

	await openPatientOverview(app);
	await clickRowAction(app, "patient", "edit", piz);
	await waitForTestId(app, patientTestIds.coreDataPanel);
	await expectAddressPiz(app, piz);
}
