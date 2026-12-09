import { patientTestIds } from "../../../../src/plugins/patient/testIds";
import { click, replaceText, selectOption, type, waitForTestId, type App } from "./browser";
import type { ownPatient } from "../testData";

/** Was in das Stammdatenformular eingetragen wird. */
export type PatientFormInput = Pick<typeof ownPatient, "piz" | "firstName" | "lastName" | "dateOfBirth" | "sex">;

/** Öffnet das Formular für einen neuen Patienten. */
export async function openNewPatientForm(app: App): Promise<void> {
	await click(app, patientTestIds.newPatientButton);
	await waitForTestId(app, patientTestIds.newPatientPanel);
}

/** Trägt alle Felder des Formulars ein. */
export async function fillPatientForm(app: App, patient: PatientFormInput): Promise<void> {
	await replaceText(app, patientTestIds.formField("first_name"), patient.firstName);
	await replaceText(app, patientTestIds.formField("last_name"), patient.lastName);
	await fillDate(app, patient.dateOfBirth);
	await selectOption(app, patientTestIds.formField("sex"), patient.sex);
	await replaceText(app, patientTestIds.formField("primary_hospital_id"), patient.piz);
}

/** Ändert ein Feld des Formulars. */
export async function changeFormField(app: App, field: "first_name" | "last_name" | "primary_hospital_id", value: string): Promise<void> {
	await replaceText(app, patientTestIds.formField(field), value);
}

/** Speichert das Formular. */
export async function saveForm(app: App): Promise<void> {
	await click(app, patientTestIds.formSave);
}

/** Ein Datumsfeld nimmt die Ziffern in der Reihenfolge der Browsersprache; mit Tag und Monat `01` ist sie gleichgültig. */
async function fillDate(app: App, isoDate: string): Promise<void> {
	const [year = "", month = "", day = ""] = isoDate.split("-");
	if (month !== day) throw new Error(`Das Datum ${isoDate} hängt von der Sprache des Browsers ab; Tag und Monat müssen gleich sein.`);
	// Kein `replaceText`: Ende springt im Datumsfeld in den Jahresabschnitt, alle Ziffern landeten im Jahr.
	await type(app, patientTestIds.formField("date_of_birth"), `${month}${day}${year}`);
}
