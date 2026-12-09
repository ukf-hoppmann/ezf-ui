import { patientTestIds } from "../../../../src/plugins/patient/testIds";
import { expectAddressPiz } from "../steps/address";
import type { App } from "../steps/browser";
import { waitForTestId } from "../steps/browser";
import { login } from "../steps/login";
import { changeFormField, fillPatientForm, openNewPatientForm, saveForm } from "../steps/patientForm";
import { expectPatientFieldText } from "../steps/patientSearch";
import { clickRowAction, expectCellText, openPatientOverview } from "../steps/patientTable";
import { ownPatient, patientLabel } from "../testData";

/**
 * Neuen Patienten anlegen, dann dessen Stammdaten ändern und speichern: Tabelle
 * und Kopfzeile zeigen jeweils den neuen Stand. Der Patient ist nicht in den
 * Testdaten (siehe `ownPatient`).
 */
export async function patientMasterDataScenario(app: App): Promise<void> {
	await login(app);
	await openPatientOverview(app);

	await openNewPatientForm(app);
	await fillPatientForm(app, ownPatient);
	await saveForm(app);
	await expectAddressPiz(app, ownPatient.piz);
	await expectPatientFieldText(app, patientLabel(ownPatient));
	await expectCellText(app, ownPatient.piz, "first_name", ownPatient.firstName);
	await expectCellText(app, ownPatient.piz, "last_name", ownPatient.lastName);

	await clickRowAction(app, "patient", "edit", ownPatient.piz);
	await waitForTestId(app, patientTestIds.coreDataPanel);
	const changedFirstName = "Lore";
	await changeFormField(app, "first_name", changedFirstName);
	await saveForm(app);

	await expectPatientFieldText(app, patientLabel({ ...ownPatient, firstName: changedFirstName }));
	await expectCellText(app, ownPatient.piz, "first_name", changedFirstName);
	await expectAddressPiz(app, ownPatient.piz);
}
