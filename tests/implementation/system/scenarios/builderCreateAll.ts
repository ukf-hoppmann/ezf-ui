import { processBuilderTestIds as ids } from "../../../../src/plugins/process-builder/testIds";
import { click, waitForTestId, type App } from "../steps/browser";
import {
	addField,
	addSubform,
	closeJson,
	expectJsonCard,
	expectSaveDisabled,
	openBuilder,
	openJson,
	openTemplate,
	selectForm,
} from "../steps/builder";
import { login } from "../steps/login";
import { organoidsTemplate as template } from "../testData";

/** Die Bausteine, die der Test anlegt: Feldtyp und Beschriftung. */
const newFields = [
	{ block: "str", label: "Bezeichnung" },
	{ block: "integer", label: "Anzahl" },
	{ block: "float", label: "Menge" },
	{ block: "date", label: "Datum" },
	{ block: "datetime", label: "Zeitpunkt" },
	{ block: "enum", label: "Auswahl" },
	{ block: "bool", label: "Bestätigt" },
] as const;

/**
 * Builder, Vorlage „Organoids“ öffnen, im Hauptformular jeden Feldtyp und ein
 * Unterformular anlegen und beschriften, die JSON-Ansicht des ungespeicherten
 * Entwurfs prüfen und speichern: „Speichern“ ist danach wieder aus.
 */
export async function builderCreateAllScenario(app: App): Promise<void> {
	await login(app);
	await openBuilder(app);
	await openTemplate(app, template.processId);
	await selectForm(app, template.mainForm.formId);
	await expectSaveDisabled(app, true);

	const created: { anchor: string; label: string }[] = [];
	for (const { block, label } of newFields) {
		const fieldId = await addField(app, block, label);
		created.push({ anchor: `field:${fieldId}`, label });
		// Die Zeile der Liste trägt die Beschriftung.
		await waitUntilText(app, ids.fieldRow(fieldId), label);
	}
	// Ein Unterformular entsteht nur durch Ziehen des Bausteins „Formular“.
	const subformFieldId = await addSubform(app, "Unterlagen");
	created.push({ anchor: `field:${subformFieldId}`, label: "Unterlagen" });
	await waitUntilText(app, ids.fieldRow(subformFieldId), "Unterlagen");
	await expectSaveDisabled(app, false);

	// Die JSON-Ansicht zeigt den ungespeicherten Entwurf mit allen neuen Feldern.
	await openJson(app);
	await expectJsonCard(app, `form:${template.mainForm.formId}`);
	for (const { anchor } of created) await expectJsonCard(app, anchor);
	await closeJson(app);
	await expectSaveDisabled(app, false);

	// Speichern: das Backend antwortet 204, danach gibt es nichts Ungespeichertes mehr.
	await click(app, ids.saveButton);
	await app.driver.wait(
		async () => !(await (await waitForTestId(app, ids.saveButton)).isEnabled()),
		app.settings.waitSeconds * 1000,
		"Speichern blieb aktiv",
	);
}

/** Wartet, bis der Text des Elements die Beschriftung enthält. */
async function waitUntilText(app: App, testId: string, expected: string): Promise<void> {
	const element = await waitForTestId(app, testId);
	await app.driver.wait(
		async () => (await element.getText()).includes(expected),
		app.settings.waitSeconds * 1000,
		`${testId}: Text enthält nicht "${expected}"`,
	);
}
