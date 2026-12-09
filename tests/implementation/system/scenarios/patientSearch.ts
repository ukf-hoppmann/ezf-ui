import type { App } from "../steps/browser";
import { login } from "../steps/login";
import { expectAddressPiz, openPatientOverview } from "../steps/patientTable";
import { expectPatientFieldText, pickPatientHit, typeInPatientField, waitForPatientHit } from "../steps/patientSearch";

/** Sham Phoo und Klara Fall teilen den Anfang der PIZ: „0568“ findet beide. */
const piz = "05687261";
const otherPiz = "05687262";

/** Kopfzeile: Teil der PIZ eintippen, Treffer wählen: `piz` in der Adresse, Feld zeigt den Patienten. */
export async function patientSearchScenario(app: App): Promise<void> {
	await login(app);
	await openPatientOverview(app);

	await typeInPatientField(app, "0568");
	await waitForPatientHit(app, otherPiz);
	await waitForPatientHit(app, piz);
	await pickPatientHit(app, piz);

	await expectAddressPiz(app, piz);
	await expectPatientFieldText(app, `Sham Phoo (${piz})`);
}
