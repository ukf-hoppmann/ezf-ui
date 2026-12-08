import { coreTestIds } from "../../../../src/core/testIds";
import { byTestId, click, pause, waitForTestId, type App } from "./browser";

/**
 * Öffnet die App unter `baseUrl` und meldet an: Erscheint die Anmeldeseite,
 * wird der Anmelde-Knopf geklickt (das Backend meldet ohne Zugangsdaten an).
 * Wartet danach auf die Tab-Leiste.
 */
export async function login(app: App): Promise<void> {
	await app.driver.get(app.settings.baseUrl);
	await pause(app);
	await waitForAnyOf(app, [coreTestIds.loginPage, coreTestIds.tabBar]);
	if ((await app.driver.findElements(byTestId(coreTestIds.loginPage))).length > 0) {
		await click(app, coreTestIds.loginButton);
	}
	await waitForTestId(app, coreTestIds.tabBar);
}

/** Wartet, bis eines der Elemente (Test-IDs) im DOM steht. */
async function waitForAnyOf(app: App, testIds: string[]): Promise<void> {
	await app.driver.wait(async () => {
		for (const testId of testIds) {
			if ((await app.driver.findElements(byTestId(testId))).length > 0) return true;
		}
		return false;
	}, app.settings.waitSeconds * 1000, `Weder Anmeldeseite noch Tab-Leiste nach ${app.settings.waitSeconds} s (läuft die App unter ${app.settings.baseUrl}?)`);
}
