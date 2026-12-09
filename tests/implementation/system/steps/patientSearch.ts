import { expect } from "vitest";
import { patientTestIds } from "../../../../src/plugins/patient/testIds";
import { Key } from "selenium-webdriver";
import { attribute, click, pause, waitForTestId, type App } from "./browser";

/**
 * Tippt Text in das Patientenfeld der Kopfzeile und ersetzt dabei den Inhalt
 * (z. B. den aktuellen Patienten); `clear()` greift bei dem React-Feld nicht.
 * Die Suche startet, sobald das Tippen ruht.
 */
export async function typeInPatientField(app: App, text: string): Promise<void> {
	const field = await waitForTestId(app, patientTestIds.patientField);
	await field.sendKeys(Key.END, Key.chord(Key.SHIFT, Key.HOME), text);
	await pause(app);
}

/** Wartet auf den Treffer mit dieser PIZ in der Trefferliste des Patientenfelds. */
export async function waitForPatientHit(app: App, piz: string): Promise<void> {
	await waitForTestId(app, patientTestIds.patientFieldOption(piz));
}

/** Wählt den Treffer mit dieser PIZ aus der Trefferliste. */
export async function pickPatientHit(app: App, piz: string): Promise<void> {
	await click(app, patientTestIds.patientFieldOption(piz));
}

/** Prüft den Text im Patientenfeld (Name und PIZ des aktuellen Patienten). */
export async function expectPatientFieldText(app: App, text: string): Promise<void> {
	await app.driver
		.wait(async () => (await attribute(app, patientTestIds.patientField, "value")) === text, app.settings.waitSeconds * 1000)
		.catch(() => undefined);
	expect(await attribute(app, patientTestIds.patientField, "value")).toBe(text);
}
