import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { afterEach, beforeEach, describe, inject, it } from "vitest";
import { systemTestSettings } from "../settings";
import { closeBrowser, startBrowser, type App } from "./browser";

/** Ein Eintrag des Starters: kurze Beschreibung und der Testablauf. */
export interface SystemTest {
	description: string;
	scenario: (app: App) => Promise<void>;
}

const screenshotFolder = join(process.cwd(), "test-results", "system");

/**
 * Legt je Browser und Test einen Vitest-Test an. Tests, die nicht in `run`
 * stehen, werden übersprungen (leer heißt alle). Vor jedem Test öffnet sich ein
 * Browser, danach schließt er sich (außer bei `keepBrowserOpen`).
 */
export function runSystemTests(tests: Record<string, SystemTest>): void {
	// Im Replay-Modus startet globalSetup.ts die App und gibt ihre Adresse vor.
	const settings = systemTestSettings();
	settings.baseUrl = inject("systemTestBaseUrl") ?? settings.baseUrl;
	// Nur im Replay-Modus: der Replay-Server vergisst, was ein Test gespeichert hat.
	const replayUrl = inject("systemTestReplayUrl");
	for (const browser of settings.browsers) {
		describe(browser, () => {
			let app: App | undefined;

			beforeEach(async () => {
				if (replayUrl) await fetch(`${replayUrl}/__replay/reset`, { method: "POST" });
				app = await startBrowser(browser, settings);
			});

			afterEach(async () => {
				if (app && !settings.keepBrowserOpen) await closeBrowser(app);
				app = undefined;
			});

			for (const [name, test] of Object.entries(tests)) {
				const selected = settings.run.length === 0 || settings.run.includes(name);
				const register = selected ? it : it.skip;
				register(`${name}: ${test.description}`, async () => {
					if (!app) throw new Error("Browser nicht gestartet");
					try {
						await test.scenario(app);
					} catch (error) {
						if (settings.screenshotOnFailure) await saveScreenshot(app, `${browser}-${name}`);
						throw error;
					}
				});
			}
		});
	}
}

async function saveScreenshot(app: App, name: string): Promise<void> {
	try {
		const png = await app.driver.takeScreenshot();
		await mkdir(screenshotFolder, { recursive: true });
		await writeFile(join(screenshotFolder, `${name}.png`), png, "base64");
	} catch {
		// Ein fehlender Screenshot darf den eigentlichen Fehler nicht verdecken.
	}
}
