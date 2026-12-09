import { expect } from "vitest";
import { processBuilderTestIds as ids } from "../../../../src/plugins/process-builder/testIds";
import { attribute, click, replaceText, waitForTestId, type App } from "../steps/browser";
import {
	closeJson,
	expectJsonCard,
	expectSaveDisabled,
	jsonSearchHits,
	openBuilder,
	openJson,
	openTemplate,
	selectForm,
	waitForJsonMark,
	waitUntilAttribute,
} from "../steps/builder";
import { login } from "../steps/login";
import { organoidsTemplate as template } from "../testData";

const main = `form:${template.mainForm.formId}`;
const aliquots = `field:${template.fields.aliquots.fieldId}`;
const freezeId = `field:${template.fields.freezeId.fieldId}`;

/**
 * Builder, Vorlage „Organoids“ öffnen, „JSON“: Karten und Baum sind da, ein
 * Formular klappt ein und aus, die Suche filtert, „Im JSON zeigen“ springt in
 * den Reiter „JSON“ und markiert die Stelle, Schließen ändert die Vorlage nicht.
 */
export async function builderJsonViewScenario(app: App): Promise<void> {
	await login(app);
	await openBuilder(app);
	await openTemplate(app, template.processId);
	await selectForm(app, template.mainForm.formId);
	await expectSaveDisabled(app, true);

	await openJson(app);
	await waitForTestId(app, ids.jsonNav);
	await waitForTestId(app, ids.jsonNavItem(main));
	await expectJsonCard(app, main);
	await expectJsonCard(app, freezeId);
	await expectJsonCard(app, aliquots);
	await expectJsonCard(app, `form:${template.fields.aliquots.subformId}`);

	// Ein Formular ein- und ausklappen: seine Felder verschwinden und kommen wieder.
	await click(app, ids.jsonFormToggle(main));
	await waitUntilAttribute(app, ids.jsonFormToggle(main), "aria-expanded", "false");
	await expectJsonCard(app, freezeId, false);
	await click(app, ids.jsonFormToggle(main));
	await waitUntilAttribute(app, ids.jsonFormToggle(main), "aria-expanded", "true");
	await expectJsonCard(app, freezeId);

	// Die Suche filtert nach der Beschriftung und lässt sich leeren.
	await replaceText(app, ids.jsonSearch, template.fields.freezeDate.label);
	await app.driver.wait(async () => (await jsonSearchHits(app)) > 0, app.settings.waitSeconds * 1000, "Suche ohne Treffer");
	await expectJsonCard(app, `field:${template.fields.freezeDate.fieldId}`);
	await expectJsonCard(app, freezeId, false);
	await replaceText(app, ids.jsonSearch, "gibt-es-nicht-xyz");
	await waitForTestId(app, ids.jsonNoHits);
	await click(app, ids.jsonSearchClear);
	await expectJsonCard(app, freezeId);

	// „Im JSON zeigen“ wechselt in den Reiter „JSON“ und markiert die Stelle.
	await click(app, ids.jsonJump(aliquots));
	await waitForTestId(app, ids.jsonOnly);
	expect(await attribute(app, ids.jsonViewMode("json"), "aria-pressed")).toBe("true");
	await waitForJsonMark(app, aliquots);

	// Schließen ändert die Vorlage nicht: „Speichern“ bleibt aus.
	await closeJson(app);
	await expectSaveDisabled(app, true);
}
