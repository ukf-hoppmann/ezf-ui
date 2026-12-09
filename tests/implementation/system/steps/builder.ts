import { expect } from "vitest";
import { coreTestIds } from "../../../../src/core/testIds";
import { processBuilderTestIds as ids } from "../../../../src/plugins/process-builder/testIds";
import { processManagerTestIds } from "../../../../src/plugins/process-manager/testIds";
import { byTestId, click, replaceText, text, waitForBelow, waitForTestId, type App } from "./browser";
import { openSidebarEntry, openTab } from "./navigation";

/** Tab „Prozesse“, Sidebar-Eintrag „Builder“. */
export async function openBuilder(app: App): Promise<void> {
	await openTab(app, "process-manager", "processes");
	await openSidebarEntry(app, "process-manager.processes", "process-builder", "editor");
	await waitForTestId(app, ids.editorPage);
}

/** „Öffnen“ in der Vorlagenkarte, dann die Vorlage wählen; wartet, bis der Baum steht. */
export async function openTemplate(app: App, processId: string): Promise<void> {
	await click(app, ids.openButton);
	await click(app, processManagerTestIds.templatePickerOption(processId));
	await waitForTestId(app, ids.tree);
}

/** Wählt das Formular im Baum (Haupt- oder Unterformular). */
export async function selectForm(app: App, formId: string): Promise<void> {
	await click(app, ids.treeItem(formId));
	await waitUntilAttribute(app, ids.formEditor, "data-form-id", formId);
}

/**
 * Legt über „Hinzufügen“ einen Baustein im gewählten Formular an (`form`
 * für ein Unterformular oder ein Feldtyp) und gibt ihm die Beschriftung. Das
 * neue Element ist danach gewählt; sein `field_id` steht in den Eigenschaften.
 */
export async function addField(app: App, block: string, label: string): Promise<string> {
	const before = await currentFieldId(app);
	await click(app, ids.addItem(block));
	await app.driver.wait(async () => {
		const now = await currentFieldId(app);
		return now !== null && now !== before;
	}, app.settings.waitSeconds * 1000, `Neues Feld („${block}“) nicht gewählt`);
	const fieldId = (await currentFieldId(app)) as string;
	await replaceText(app, ids.fieldLabelField, label);
	return fieldId;
}

/**
 * Legt ein Unterformular an: der Baustein „Formular“ wird auf das Ende der
 * Feldliste gezogen (ein Klick legt ein Hauptformular an). Das neue Feld ist
 * danach gewählt und bekommt die Beschriftung; gibt seine `field_id` zurück.
 */
export async function addSubform(app: App, label: string): Promise<string> {
	const before = await currentFieldId(app);
	const block = await waitForTestId(app, ids.addItem("form"));
	const target = await waitForTestId(app, ids.fieldListEnd);
	// Der Zug braucht mehrere kleine Bewegungen: der Sensor startet erst nach 5 Pixeln.
	await app.driver
		.actions({ async: true })
		.move({ origin: block })
		.press()
		.move({ origin: block, x: 0, y: 12 })
		.move({ origin: target, x: 0, y: 0 })
		.move({ origin: target, x: 2, y: 2 })
		.release()
		.perform();
	await app.driver.wait(async () => {
		const now = await currentFieldId(app);
		return now !== null && now !== before;
	}, app.settings.waitSeconds * 1000, "Neues Unterformular nicht gewählt");
	const fieldId = (await currentFieldId(app)) as string;
	await replaceText(app, ids.fieldLabelField, label);
	return fieldId;
}

/** Die `field_id` des gewählten Felds, `null` ohne Auswahl. */
async function currentFieldId(app: App): Promise<string | null> {
	const found = await app.driver.findElements(byTestId(ids.fieldSettings));
	return found.length === 0 ? null : found[0].getAttribute("data-field-id");
}

/** Prüft, dass „Speichern“ aus (`true`) oder an (`false`) ist. */
export async function expectSaveDisabled(app: App, disabled: boolean): Promise<void> {
	const button = await waitForTestId(app, ids.saveButton);
	expect(await button.isEnabled()).toBe(!disabled);
}

/** Öffnet die JSON-Ansicht über „JSON“ und wartet auf den Inhalt. */
export async function openJson(app: App): Promise<void> {
	await click(app, ids.jsonButton);
	await waitForTestId(app, coreTestIds.modal);
	await waitForTestId(app, ids.jsonView);
}

/** Schließt den Dialog der JSON-Ansicht mit „Schließen“ und wartet, bis er weg ist. */
export async function closeJson(app: App): Promise<void> {
	await click(app, coreTestIds.modalAction("close"));
	await app.driver.wait(
		async () => (await app.driver.findElements(byTestId(coreTestIds.modal))).length === 0,
		app.settings.waitSeconds * 1000,
		"Dialog der JSON-Ansicht blieb offen",
	);
}

/** Prüft, dass die Karte da ist (`present`) oder fehlt. */
export async function expectJsonCard(app: App, anchor: string, present = true): Promise<void> {
	if (present) {
		await waitForTestId(app, ids.jsonCard(anchor));
		return;
	}
	await app.driver.wait(
		async () => (await app.driver.findElements(byTestId(ids.jsonCard(anchor)))).length === 0,
		app.settings.waitSeconds * 1000,
		`Karte ${anchor} steht noch da`,
	);
}

/** Wartet, bis das Attribut des Elements den Wert hat. */
export async function waitUntilAttribute(app: App, testId: string, name: string, value: string): Promise<void> {
	const element = await waitForTestId(app, testId);
	await app.driver.wait(
		async () => (await element.getAttribute(name)) === value,
		app.settings.waitSeconds * 1000,
		`${testId}: ${name} wurde nicht "${value}"`,
	);
}

/** Die Zahl in der Trefferanzeige der Suche („n Treffer“, sprachunabhängig). */
export async function jsonSearchHits(app: App): Promise<number> {
	const match = /\d+/.exec(await text(app, ids.jsonSearchCount));
	return match ? Number(match[0]) : 0;
}

/**
 * Wartet auf die markierte Stelle im Reiter „JSON“: die Zeilen sind ein
 * HTML-Text ohne Test-ID (Regel 7.4), die Marke steht als `data-active` an der
 * Zeile mit `data-anchor`.
 */
export async function waitForJsonMark(app: App, anchor: string): Promise<void> {
	await waitForBelow(app, ids.jsonOnly, `[data-anchor="${anchor}"][data-active="true"]`);
}

/** Wählt das Feld in der Liste (die Eigenschaften zeigen es danach). */
export async function selectField(app: App, fieldId: string): Promise<void> {
	await click(app, ids.fieldRow(fieldId));
	await waitUntilAttribute(app, ids.fieldSettings, "data-field-id", fieldId);
}

/** Entfernt das Feld mit dem Symbol am Ende seiner Zeile (sofort, ohne Rückfrage). */
export async function removeField(app: App, fieldId: string): Promise<void> {
	const row = await waitForTestId(app, ids.fieldRow(fieldId));
	// Das Symbol erscheint erst, wenn der Zeiger auf der Zeile steht.
	await app.driver.actions({ async: true }).move({ origin: row }).perform();
	await click(app, ids.fieldRemoveButton(fieldId));
	await expectGone(app, ids.fieldRow(fieldId));
}

/** Prüft, dass „Entfernt“ den Eintrag zeigt (`present`) oder nicht mehr. */
export async function expectRemovedItem(app: App, id: string, present = true): Promise<void> {
	if (present) await waitForTestId(app, ids.removedItem(id));
	else await expectGone(app, ids.removedItem(id));
}

/** Stellt den Eintrag aus „Entfernt“ an seinem alten Platz wieder her. */
export async function restoreRemoved(app: App, id: string): Promise<void> {
	await click(app, ids.removedRestoreButton(id));
	await expectGone(app, ids.removedItem(id));
}

/** Wartet, bis kein Element mit der Test-ID mehr im DOM steht. */
export async function expectGone(app: App, testId: string): Promise<void> {
	await app.driver.wait(
		async () => (await app.driver.findElements(byTestId(testId))).length === 0,
		app.settings.waitSeconds * 1000,
		`${testId} steht noch da`,
	);
}

/** Setzt die Voreinstellung des gewählten Bool-Felds (`yes`, `no` oder `none`). */
export async function chooseBoolPreset(app: App, preset: string): Promise<void> {
	await clickHiddenInput(app, ids.boolPreset(preset));
}

/** Fügt dem gewählten Aufzählungsfeld eine Auswahl hinzu. */
export async function addEnumOption(app: App, optionText: string): Promise<void> {
	await replaceText(app, ids.enumNewOption, optionText);
	await click(app, ids.enumAddButton);
}

/** Klappt die Rohdaten der Karte auf und gibt ihren Text zurück. */
export async function jsonRawText(app: App, anchor: string): Promise<string> {
	if ((await app.driver.findElements(byTestId(ids.jsonRaw(anchor)))).length === 0) await click(app, ids.jsonRawToggle(anchor));
	return text(app, ids.jsonRaw(anchor));
}

/** Klickt ein Eingabeelement, das die Oberfläche (Radio, Schalter) unsichtbar über dem Symbol hält. */
async function clickHiddenInput(app: App, testId: string): Promise<void> {
	await app.driver.wait(async () => (await app.driver.findElements(byTestId(testId))).length > 0, app.settings.waitSeconds * 1000, `${testId} fehlt`);
	const input = (await app.driver.findElements(byTestId(testId)))[0];
	await app.driver.executeScript("arguments[0].click()", input);
}

/** Setzt den Schalter (`<input type=checkbox>`) mit der Test-ID auf den Wert. */
export async function setSwitch(app: App, testId: string, on: boolean): Promise<void> {
	await app.driver.wait(async () => (await app.driver.findElements(byTestId(testId))).length > 0, app.settings.waitSeconds * 1000, `${testId} fehlt`);
	const input = (await app.driver.findElements(byTestId(testId)))[0];
	if ((await input.isSelected()) !== on) await app.driver.executeScript("arguments[0].click()", input);
}

/** Prüft den Zustand eines Radios oder Schalters mit der Test-ID. */
export async function expectChecked(app: App, testId: string, checked: boolean): Promise<void> {
	await app.driver.wait(async () => (await app.driver.findElements(byTestId(testId))).length > 0, app.settings.waitSeconds * 1000, `${testId} fehlt`);
	const input = (await app.driver.findElements(byTestId(testId)))[0];
	expect(await input.isSelected()).toBe(checked);
}

/** Prüft, dass das Eingabeelement mit der Test-ID gesperrt ist. */
export async function expectDisabled(app: App, testId: string): Promise<void> {
	await app.driver.wait(async () => (await app.driver.findElements(byTestId(testId))).length > 0, app.settings.waitSeconds * 1000, `${testId} fehlt`);
	const input = (await app.driver.findElements(byTestId(testId)))[0];
	expect(await input.isEnabled()).toBe(false);
}
