import type { App } from "../steps/browser";
import { login } from "../steps/login";
import { expectAddressPiz, openPatientOverview } from "../steps/patientTable";
import { expectPatientFieldText, pickPatientHit, typeInPatientField, waitForPatientHit } from "../steps/patientSearch";

/** Sham Phoo und Klara Fall teilen den Anfang der PIZ: „0568“ findet beide. */
const piz = "05687261";
const otherPiz = "05687262";
/** Klara Fall, gefunden über einen Teil des Nachnamens. */
const fallPiz = otherPiz;

/** Kopfzeile: Teil der PIZ, dann Teil des Namens eintippen, Treffer wählen: `piz` in der Adresse, Feld zeigt den Patienten. */
export async function patientSearchScenario(app: App): Promise<void> {
	await login(app);
	await openPatientOverview(app);

	await typeInPatientField(app, "0568");
	await waitForPatientHit(app, otherPiz);
	await waitForPatientHit(app, piz);
	await pickPatientHit(app, piz);

	await expectAddressPiz(app, piz);
	await expectPatientFieldText(app, `Sham Phoo (${piz})`);

	await typeInPatientField(app, "Fall");
	await waitForPatientHit(app, fallPiz);
	await pickPatientHit(app, fallPiz);

	await expectAddressPiz(app, fallPiz);
	await expectPatientFieldText(app, `Klara Fall (${fallPiz})`);
}
