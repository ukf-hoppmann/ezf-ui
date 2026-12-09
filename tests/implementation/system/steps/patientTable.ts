import { expect } from "vitest";
import { patientTestIds } from "../../../../src/plugins/patient/testIds";
import { click, doubleClickElement, pause, waitForBelow, waitForTestId, type App } from "./browser";
import { openTab } from "./navigation";

/** Öffnet den Tab „Übersicht“ und wartet auf die Patiententabelle. */
export async function openPatientOverview(app: App): Promise<void> {
	await openTab(app, "core", "overview");
	await waitForTestId(app, patientTestIds.patientsPage);
	await waitForTestId(app, patientTestIds.patientTable);
}

/** Wartet auf die erste geladene Zeile der Tabelle und gibt ihre Zeilen-ID (die PIZ) zurück. */
export async function firstRowId(app: App): Promise<string> {
	const row = await waitForBelow(app, patientTestIds.patientTable, ".ag-row[row-id]");
	const id = await row.getAttribute("row-id");
	if (!id) throw new Error("Die erste Zeile der Patiententabelle hat keine row-id");
	return id;
}

/** Klickt die PIZ-Zelle der Zeile. */
export async function clickRow(app: App, rowId: string): Promise<void> {
	const cell = await waitForBelow(app, patientTestIds.patientTable, `.ag-row[row-id="${rowId}"] [col-id="primary_hospital_id"]`);
	await cell.click();
	await pause(app);
}

/** Prüft, dass genau diese Zeile markiert ist (`ag-row-selected`). */
export async function expectOnlyRowSelected(app: App, rowId: string): Promise<void> {
	await app.driver
		.wait(async () => (await selectedRowIds(app)).join(",") === rowId, app.settings.waitSeconds * 1000)
		.catch(() => undefined);
	expect(await selectedRowIds(app)).toEqual([rowId]);
}

async function selectedRowIds(app: App): Promise<string[]> {
	const table = await waitForTestId(app, patientTestIds.patientTable);
	const rows = await table.findElements({ css: ".ag-row.ag-row-selected" });
	return Promise.all(rows.map(async (row) => (await row.getAttribute("row-id")) ?? ""));
}

/** Der Wert von `piz` in der Adresse der Seite, oder `null`. */
export async function addressPiz(app: App): Promise<string | null> {
	return new URL(await app.driver.getCurrentUrl()).searchParams.get("piz");
}

/** Prüft, dass die Adresse `piz` mit diesem Wert trägt. */
export async function expectAddressPiz(app: App, piz: string): Promise<void> {
	await app.driver.wait(async () => (await addressPiz(app)) === piz, app.settings.waitSeconds * 1000).catch(() => undefined);
	expect(await addressPiz(app)).toBe(piz);
}

/** Doppelklickt die PIZ-Zelle der Zeile. */
export async function doubleClickRow(app: App, rowId: string): Promise<void> {
	const cell = await waitForBelow(app, patientTestIds.patientTable, `.ag-row[row-id="${rowId}"] [col-id="primary_hospital_id"]`);
	await doubleClickElement(app, cell);
}

/** Klickt das Icon der Zeilenaktion `name` des Plugins `ownerId` in der Zeile mit dieser PIZ. */
export async function clickRowAction(app: App, ownerId: string, name: string, rowId: string): Promise<void> {
	await click(app, patientTestIds.rowAction(ownerId, name, rowId));
}

/** Öffnet das Drei-Punkte-Menü der Zeile und wählt darin die Aktion `name` des Plugins `ownerId`. */
export async function clickRowMenuAction(app: App, ownerId: string, name: string, rowId: string): Promise<void> {
	await click(app, patientTestIds.rowActionsMenu(rowId));
	await click(app, patientTestIds.rowAction(ownerId, name, rowId));
}
