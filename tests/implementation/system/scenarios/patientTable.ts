import { expectAddressPiz } from "../steps/address";
import type { App } from "../steps/browser";
import { login } from "../steps/login";
import { reload } from "../steps/navigation";
import { clickRow, expectOnlyRowSelected, firstRowId, openPatientOverview } from "../steps/patientTable";

/** Tab „Übersicht“, erste Zeile anklicken, Neuladen: gleicher `piz`, Zeile weiter markiert. */
export async function patientTableScenario(app: App): Promise<void> {
	await login(app);
	await openPatientOverview(app);
	const piz = await firstRowId(app);

	await clickRow(app, piz);
	await expectAddressPiz(app, piz);
	await expectOnlyRowSelected(app, piz);

	await reload(app);

	await expectAddressPiz(app, piz);
	await firstRowId(app);
	await expectOnlyRowSelected(app, piz);
}
