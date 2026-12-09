import { expectAddressPiz } from "../steps/address";
import type { App } from "../steps/browser";
import { patientLabel, testPatients } from "../testData";
import { login } from "../steps/login";
import { openPatientOverview } from "../steps/patientTable";
import { expectPatientFieldText, pickPatientHit, typeInPatientField, waitForPatientHit } from "../steps/patientSearch";

/** Kopfzeile: Teil der PIZ, dann Teil des Namens eintippen, Treffer wählen: `piz` in der Adresse, Feld zeigt den Patienten. */
export async function patientSearchScenario(app: App): Promise<void> {
	const { shamPhoo, klaraFall } = testPatients;
	await login(app);
	await openPatientOverview(app);

	await typeInPatientField(app, "0568");
	await waitForPatientHit(app, klaraFall.piz);
	await waitForPatientHit(app, shamPhoo.piz);
	await pickPatientHit(app, shamPhoo.piz);

	await expectAddressPiz(app, shamPhoo.piz);
	await expectPatientFieldText(app, patientLabel(shamPhoo));

	await typeInPatientField(app, "Fall");
	await waitForPatientHit(app, klaraFall.piz);
	await pickPatientHit(app, klaraFall.piz);

	await expectAddressPiz(app, klaraFall.piz);
	await expectPatientFieldText(app, patientLabel(klaraFall));
}
