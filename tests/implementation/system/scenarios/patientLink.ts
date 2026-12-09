import { expect } from "vitest";
import { processBuilderTestIds } from "../../../../src/plugins/process-builder/testIds";
import { patientTestIds } from "../../../../src/plugins/patient/testIds";
import { processManagerTestIds } from "../../../../src/plugins/process-manager/testIds";
import { addressParameter, expectAddressParameter, expectAddressPiz } from "../steps/address";
import type { App } from "../steps/browser";
import { waitForTestId } from "../steps/browser";
import { login } from "../steps/login";
import { expectSidebarEntrySelected, expectTabSelected, openSidebarEntry, openTab, reload } from "../steps/navigation";
import { expectPatientFieldText } from "../steps/patientSearch";
import { clickRowAction, expectOnlyRowSelected, openPatientLink } from "../steps/patientTable";
import { patientLabel, testPatients } from "../testData";

/**
 * Patient per Link mit `piz` öffnen, Neuladen (Patient bleibt gewählt), Tab und
 * Sidebar-Eintrag wechseln (`piz` bleibt, Ansichts-Parameter fallen weg).
 */
export async function patientLinkScenario(app: App): Promise<void> {
	const { bond } = testPatients;
	await login(app);

	await openPatientLink(app, bond.piz);
	await expectAddressPiz(app, bond.piz);
	await expectPatientFieldText(app, patientLabel(bond));
	await expectOnlyRowSelected(app, bond.piz);

	await reload(app);
	await expectAddressPiz(app, bond.piz);
	await expectPatientFieldText(app, patientLabel(bond));
	await expectOnlyRowSelected(app, bond.piz);

	// Der Stift setzt einen Ansichts-Parameter (`edit`); er fällt beim Wechsel weg, `piz` bleibt.
	await clickRowAction(app, "patient", "edit", bond.piz);
	await waitForTestId(app, patientTestIds.coreDataPanel);
	await expectAddressParameter(app, "edit", "1");

	await openTab(app, "process-manager", "processes");
	await waitForTestId(app, processManagerTestIds.processesPage);
	await expectTabSelected(app, "process-manager", "processes");
	await expectAddressPiz(app, bond.piz);
	expect(await addressParameter(app, "edit")).toBeNull();
	await expectPatientFieldText(app, patientLabel(bond));

	await openSidebarEntry(app, "process-manager.processes", "process-builder", "editor");
	await waitForTestId(app, processBuilderTestIds.editorPage);
	await expectSidebarEntrySelected(app, "process-manager.processes", "process-builder", "editor");
	await expectAddressPiz(app, bond.piz);
}
