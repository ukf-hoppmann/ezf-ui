/** Browser, die Selenium ansteuern kann. */
export type BrowserName = "chrome" | "firefox";

/** Alle Einstellungen der Systemtests. */
export interface SystemTestSettings {
	browsers: BrowserName[];
	headless: boolean;
	baseUrl: string;
	replay: boolean;
	chromeDriver: string;
	run: string[];
	keepBrowserOpen: boolean;
	screenshotOnFailure: boolean;
	waitSeconds: number;
	slowDownMs: number;
}

/**
 * Alle Einstellungen der Systemtests an einer Stelle: Hier passt der
 * Projektverantwortliche an. Umgebungsvariablen überschreiben einzelne Werte
 * (für die Cloud, TASK-142): `SYSTEM_TEST_BASE_URL`, `SYSTEM_TEST_HEADLESS`,
 * `SYSTEM_TEST_REPLAY`, `SYSTEM_TEST_CHROMEDRIVER`, `SYSTEM_TEST_BROWSERS` und
 * `SYSTEM_TEST_RUN` (die beiden letzten kommagetrennt).
 */
export function systemTestSettings(): SystemTestSettings {
	const settings: SystemTestSettings = {
		// In welchen Browsern jeder Test läuft: "chrome", "firefox" oder beide.
		browsers: ["chrome", "firefox"],
		// true: Browser ohne sichtbares Fenster (z. B. in der Cloud).
		headless: false,
		// Adresse der laufenden App; der Test startet sie nicht selbst.
		baseUrl: "https://et.localhost",
		// true: kein echtes System; der Testlauf startet einen Replay-Server (Antworten
		// aus tests/fixtures/backend/) und die App selbst, `baseUrl` gilt dann nicht.
		replay: false,
		// Pfad zu einem ChromeDriver; leer: Selenium Manager sucht oder lädt ihn (lokal der Normalfall).
		chromeDriver: "",
		// Namen der Tests, die laufen (wie in systemTests.test.ts); leer heißt alle.
		run: [],
		// true: Browser nach dem Test offen lassen (zum Ansehen).
		keepBrowserOpen: false,
		// true: bei einem Fehler Screenshot nach test-results/system/ speichern.
		screenshotOnFailure: true,
		// Wartezeit in Sekunden, bis ein Element erscheint.
		waitSeconds: 10,
		// Pause in Millisekunden nach jedem Schritt, damit man zuschauen kann.
		slowDownMs: 1000,
	};
	return applyEnvironment(settings, process.env);
}

/** Überschreibt Werte der Einstellungen durch gesetzte Umgebungsvariablen. */
export function applyEnvironment(
	settings: SystemTestSettings,
	env: Record<string, string | undefined>,
): SystemTestSettings {
	const result = { ...settings };
	if (env.SYSTEM_TEST_BASE_URL) result.baseUrl = env.SYSTEM_TEST_BASE_URL;
	if (env.SYSTEM_TEST_HEADLESS) result.headless = env.SYSTEM_TEST_HEADLESS === "true";
	if (env.SYSTEM_TEST_REPLAY) result.replay = env.SYSTEM_TEST_REPLAY === "true";
	if (env.SYSTEM_TEST_CHROMEDRIVER) result.chromeDriver = env.SYSTEM_TEST_CHROMEDRIVER;
	if (env.SYSTEM_TEST_BROWSERS) result.browsers = parseBrowsers(env.SYSTEM_TEST_BROWSERS);
	if (env.SYSTEM_TEST_RUN) result.run = splitList(env.SYSTEM_TEST_RUN);
	return result;
}

function splitList(value: string): string[] {
	return value.split(",").map((part) => part.trim()).filter((part) => part !== "");
}

function parseBrowsers(value: string): BrowserName[] {
	return splitList(value).map((name) => {
		if (name !== "chrome" && name !== "firefox") {
			throw new Error(`SYSTEM_TEST_BROWSERS: unbekannter Browser "${name}" (erlaubt: chrome, firefox)`);
		}
		return name;
	});
}
