import { expect } from "vitest";
import { processBuilderTestIds as ids } from "../../../../src/plugins/process-builder/testIds";
import { attribute, click, waitForTestId, type App } from "../steps/browser";
import {
	addEnumOption,
	addField,
	chooseBoolPreset,
	closeJson,
	expectChecked,
	expectDisabled,
	expectJsonCard,
	expectRemovedItem,
	expectSaveDisabled,
	jsonRawText,
	openBuilder,
	openJson,
	openTemplate,
	removeField,
	restoreRemoved,
	selectForm,
	selectField,
	setSwitch,
} from "../steps/builder";
import { login } from "../steps/login";
import { organoidsTemplate as template } from "../testData";

const dateId = template.fields.freezeDate.fieldId;
const aliquotsId = template.fields.aliquots.fieldId;

/**
 * Builder, Vorlage „Organoids“: Feld und Unterformular entfernen, in
 * „Entfernt“ sehen und das Feld wiederherstellen; Auswahlen einer Aufzählung
 * und die Voreinstellung eines Bool-Felds setzen; das Höchstdatum ist (noch)
 * nicht wählbar; „Entfernte anzeigen“ in der JSON-Ansicht; speichern.
 */
export async function builderRemoveRestoreScenario(app: App): Promise<void> {
	await login(app);
	await openBuilder(app);
	await openTemplate(app, template.processId);
	await selectForm(app, template.mainForm.formId);

	// Einstellungen neuer Felder: Auswahlen, Voreinstellung, Höchstdatum.
	const enumId = await addField(app, "enum", "Farbe");
	await addEnumOption(app, "Rot");
	await addEnumOption(app, "Grün");
	const boolId = await addField(app, "bool", "Zustimmung");
	await chooseBoolPreset(app, "yes");
	await expectChecked(app, ids.boolPreset("yes"), true);
	const newDateId = await addField(app, "date", "Frist");
	await waitForTestId(app, ids.maxDateUnavailable);
	await expectDisabled(app, ids.maxDateMode("today"));

	// Ein Feld und das Unterformular entfernen: beide stehen in „Entfernt“.
	await removeField(app, dateId);
	await removeField(app, aliquotsId);
	await expectRemovedItem(app, dateId);
	await expectRemovedItem(app, aliquotsId);

	// Das Feld kommt an seinen Platz zurück, das Unterformular bleibt entfernt.
	await restoreRemoved(app, dateId);
	await waitForTestId(app, ids.fieldRow(dateId));
	await expectRemovedItem(app, aliquotsId);
	await selectField(app, boolId);
	await expectChecked(app, ids.boolPreset("yes"), true);

	// JSON: das entfernte Unterformular ist als „entfernt“ markiert und mit „Entfernte anzeigen“ ein- und auszublenden.
	await openJson(app);
	await expectJsonCard(app, `field:${enumId}`);
	expect(await jsonRawText(app, `field:${enumId}`)).toContain("Rot");
	expect(await jsonRawText(app, `field:${enumId}`)).toContain("Grün");
	expect(await jsonRawText(app, `field:${boolId}`)).toContain("Zustimmung");
	await expectJsonCard(app, `field:${newDateId}`);
	await expectJsonCard(app, `field:${aliquotsId}`);
	expect(await attribute(app, ids.jsonCard(`field:${aliquotsId}`), "data-removed")).toBe("true");
	expect(await attribute(app, ids.jsonCard(`field:${dateId}`), "data-removed")).toBeNull();
	await setSwitch(app, ids.jsonShowRemoved, false);
	await expectJsonCard(app, `field:${aliquotsId}`, false);
	await setSwitch(app, ids.jsonShowRemoved, true);
	await expectJsonCard(app, `field:${aliquotsId}`);
	await closeJson(app);

	// Speichern: danach gibt es nichts Ungespeichertes mehr.
	await expectSaveDisabled(app, false);
	await click(app, ids.saveButton);
	await app.driver.wait(
		async () => !(await (await waitForTestId(app, ids.saveButton)).isEnabled()),
		app.settings.waitSeconds * 1000,
		"Speichern blieb aktiv",
	);
}
