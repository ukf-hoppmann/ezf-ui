import { Browser, Builder, By, Key, until, type WebDriver, type WebElement } from "selenium-webdriver";
import * as chrome from "selenium-webdriver/chrome.js";
import * as firefox from "selenium-webdriver/firefox.js";
// The types of selenium-webdriver do not export `Select` from the package itself.
import { Select } from "selenium-webdriver/lib/select.js";
import type { BrowserName, SystemTestSettings } from "../settings";

/** Der Browser und die Einstellungen; Bausteine bekommen immer `app`. */
export interface App {
	driver: WebDriver;
	settings: SystemTestSettings;
}

/** Startet den Browser nach den Einstellungen; et.localhost hat ein selbstsigniertes Zertifikat. */
export async function startBrowser(browser: BrowserName, settings: SystemTestSettings): Promise<App> {
	// withCapabilities ersetzt die Fähigkeiten, deshalb vor forBrowser.
	const builder = new Builder()
		.withCapabilities({ acceptInsecureCerts: true })
		.forBrowser(browser === "chrome" ? Browser.CHROME : Browser.FIREFOX);
	if (browser === "chrome") {
		const options = new chrome.Options();
		options.addArguments("--window-size=1600,1000", "--ignore-certificate-errors");
		if (settings.headless) options.addArguments("--headless=new", "--no-sandbox", "--disable-dev-shm-usage");
		builder.setChromeOptions(options);
		// Ein ChromeDriver, der zur Browserversion passt (Cloud); sonst findet Selenium Manager einen.
		if (settings.chromeDriver) builder.setChromeService(new chrome.ServiceBuilder(settings.chromeDriver));
	} else {
		const options = new firefox.Options();
		options.addArguments("--width=1600", "--height=1000");
		if (settings.headless) options.addArguments("-headless");
		builder.setFirefoxOptions(options);
	}
	return { driver: await builder.build(), settings };
}

/** Schließt den Browser. */
export async function closeBrowser(app: App): Promise<void> {
	await app.driver.quit();
}

/** Die Suche nach einem Element ausschließlich über `data-testid` (Regel 7). */
export function byTestId(testId: string): By {
	return By.css(`[data-testid="${testId.replace(/(["\\])/g, "\\$1")}"]`);
}

/** Wartet, bis das Element mit der Test-ID sichtbar ist (Wartezeit `waitSeconds`). */
export async function waitForTestId(app: App, testId: string): Promise<WebElement> {
	const timeout = app.settings.waitSeconds * 1000;
	try {
		const element = await app.driver.wait(until.elementLocated(byTestId(testId)), timeout);
		await app.driver.wait(until.elementIsVisible(element), timeout);
		return element;
	} catch (error) {
		throw new Error(`Element "${testId}" nicht sichtbar nach ${app.settings.waitSeconds} s: ${String(error)}`, {
			cause: error,
		});
	}
}

/** Klickt das Element mit der Test-ID. */
export async function click(app: App, testId: string): Promise<void> {
	const element = await waitForTestId(app, testId);
	await element.click();
	await pause(app);
}

/** Doppelklickt das übergebene Element. */
export async function doubleClickElement(app: App, element: WebElement): Promise<void> {
	await app.driver.actions({ async: true }).doubleClick(element).perform();
	await pause(app);
}

/** Gibt Text in das Element mit der Test-ID ein. */
export async function type(app: App, testId: string, text: string): Promise<void> {
	const element = await waitForTestId(app, testId);
	await element.clear();
	await element.sendKeys(text);
	await pause(app);
}

/**
 * Ersetzt den Inhalt des Eingabefelds mit der Test-ID durch den Text (Ende,
 * so oft Rückschritt wie Zeichen, tippen). `clear()` greift bei React-Feldern
 * nicht und Strg+A ist auf dem Mac Cmd+A. Umschalt+Pos1 wäre möglich, aber
 * Firefox lässt die Umschalttaste danach gedrückt (alles wird groß getippt,
 * Ziffern werden zu Sonderzeichen); deshalb keine Modifikatortaste.
 */
export async function replaceText(app: App, testId: string, text: string): Promise<void> {
	const element = await waitForTestId(app, testId);
	const length = ((await element.getAttribute("value")) ?? "").length;
	await element.sendKeys(Key.END, ...Array<string>(length).fill(Key.BACK_SPACE), text);
	await pause(app);
}

/**
 * Setzt den Wert eines Datumsfelds (`<input type="date">`) als ISO-Datum
 * `YYYY-MM-DD`. Tippen hängt von Browser und Sprache ab (Reihenfolge der
 * Abschnitte, Firefox springt anders als Chrome); der native Setter mit
 * `input`-Ereignis wirkt in beiden und bei React-Feldern.
 */
export async function setDateValue(app: App, testId: string, isoDate: string): Promise<void> {
	const element = await waitForTestId(app, testId);
	await app.driver.executeScript(
		`const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
		setter.call(arguments[0], arguments[1]);
		arguments[0].dispatchEvent(new Event("input", { bubbles: true }));
		arguments[0].dispatchEvent(new Event("change", { bubbles: true }));`,
		element,
		isoDate,
	);
	await pause(app);
}

/** Wählt im Auswahlfeld (`<select>`) mit der Test-ID den Eintrag mit diesem Wert. */
export async function selectOption(app: App, testId: string, value: string): Promise<void> {
	const element = await waitForTestId(app, testId);
	await new Select(element).selectByValue(value);
	await pause(app);
}

/** Liest den sichtbaren Text des Elements mit der Test-ID. */
export async function text(app: App, testId: string): Promise<string> {
	const element = await waitForTestId(app, testId);
	return element.getText();
}

/** Liest ein Attribut des Elements mit der Test-ID (nach dem Warten auf das Element). */
export async function attribute(app: App, testId: string, name: string): Promise<string | null> {
	const element = await waitForTestId(app, testId);
	return element.getAttribute(name);
}

/** Pause nach einem Schritt (`slowDownMs`), damit man zuschauen kann. */
export async function pause(app: App): Promise<void> {
	if (app.settings.slowDownMs > 0) {
		await new Promise((resolve) => setTimeout(resolve, app.settings.slowDownMs));
	}
}

/**
 * Wartet auf ein Element unterhalb des Elements mit der Test-ID, gefunden über
 * einen CSS-Selektor. Nur für Drittkomponenten, die keine Test-ID tragen können
 * (z. B. Zellen von AG Grid über `row-id` und `col-id`, Regel 7.4).
 */
export async function waitForBelow(app: App, testId: string, css: string): Promise<WebElement> {
	const root = await waitForTestId(app, testId);
	const timeout = app.settings.waitSeconds * 1000;
	try {
		const element = await app.driver.wait(async () => (await root.findElements(By.css(css)))[0], timeout);
		await app.driver.wait(until.elementIsVisible(element), timeout);
		return element;
	} catch (error) {
		throw new Error(`"${css}" unterhalb von "${testId}" nicht sichtbar nach ${app.settings.waitSeconds} s: ${String(error)}`, {
			cause: error,
		});
	}
}
