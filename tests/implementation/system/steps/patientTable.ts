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

/**
 * Scrollt die Tabelle, bis die Zeile mit dieser PIZ gezeichnet ist: AG Grid
 * zeichnet nur die sichtbaren Zeilen, und wo eine neue Zeile in der Liste
 * steht, ist nicht vorhersehbar. Gescrollt wird der erste Bereich unterhalb des
 * Elements mit der Test-ID der Tabelle, der senkrecht scrollen kann; seine
 * Klasse ist Sache von AG Grid und wird nicht benutzt.
 */
export async function showRow(app: App, rowId: string): Promise<void> {
	const table = await waitForTestId(app, patientTestIds.patientTable);
	const rowSelector = { css: `.ag-row[row-id="${rowId}"]` };
	const scrollDown = (reset: boolean) =>
		app.driver.executeScript<boolean>(
			`const area = [...arguments[0].querySelectorAll("*")].find((el) => el.scrollHeight > el.clientHeight + 1 && ["auto", "scroll"].includes(getComputedStyle(el).overflowY));
			if (!area) return true;
			if (arguments[1]) area.scrollTop = 0; else area.scrollTop += area.clientHeight / 2;
			return area.scrollTop + area.clientHeight >= area.scrollHeight - 1;`,
			table,
			reset,
		);
	let atEnd = await scrollDown(true);
	for (let step = 0; step < 100; step++) {
		await app.driver.sleep(50);
		if ((await table.findElements(rowSelector)).length > 0) return;
		if (atEnd) return;
		atEnd = await scrollDown(false);
	}
}

/** Der Text der Zelle `colId` in der Zeile mit dieser PIZ. */
export async function cellText(app: App, rowId: string, colId: string): Promise<string> {
	await showRow(app, rowId);
	const cell = await waitForBelow(app, patientTestIds.patientTable, `.ag-row[row-id="${rowId}"] [col-id="${colId}"]`);
	return cell.getText();
}

/** Prüft den Text einer Zelle; wartet, bis der Text stimmt (die Tabelle lädt nach dem Speichern neu). */
export async function expectCellText(app: App, rowId: string, colId: string, expected: string): Promise<void> {
	await app.driver
		.wait(async () => (await cellText(app, rowId, colId).catch(() => "")) === expected, app.settings.waitSeconds * 1000)
		.catch(() => undefined);
	expect(await cellText(app, rowId, colId)).toBe(expected);
}

/** Öffnet die Übersicht direkt mit dem Patienten in der Adresse (Link mit `piz`) und wartet auf die Tabelle. */
export async function openPatientLink(app: App, piz: string): Promise<void> {
	await app.driver.get(`${app.settings.baseUrl}/core/overview?piz=${piz}`);
	await pause(app);
	await waitForTestId(app, patientTestIds.patientTable);
}
