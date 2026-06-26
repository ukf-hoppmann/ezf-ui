import { Builder, WebDriver, Browser } from "selenium-webdriver";
import * as chrome from "selenium-webdriver/chrome.js";
import * as firefox from "selenium-webdriver/firefox.js";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";




/**
 * Base class for Selenium page objects.
 *
 * Provides access to a shared WebDriver instance for page-object methods
 * to query, navigate, and interact with the browser.
 */
export abstract class BasePage {
    /** WebDriver instance shared across all page-object methods. */
    driver: WebDriver
    constructor(driver: WebDriver) {
        this.driver = driver
    }
}


/**
 * Configuration for launching a browser instance.
 */
interface IBrowserOptions {
    /** Selenium Browser identifier (e.g., Browser.CHROME, Browser.FIREFOX). */
    browser: string,
    /** When true, launches the browser in headless mode without UI. Defaults to TEST_CONSTANTS.headless. */
    headless?: boolean
}




/**
 * Shared Selenium test configuration.
 *
 * Centralizes the local app base URL, default browser launch mode, and
 * application routes used across tests.
 */
export const TEST_CONSTANTS = {
    baseUrl: "http://localhost:5173",
    headless: false,
    routes: {
        overview: "/Overview",
        details: "/Details"
    }
}





/**
 * Test fixture data for organoid process scenarios.
 */
export const TestData = {
    organoidProcess: {
        processName: "Organoids",
        freezoId: "OID_123",
        freezDate: "1983-06-29",
        aliqutoId: "AID_123",
        aliquotNumber: "42",
        
    }
}




/**
 * Test patient fixture definitions.
 */

export const TestPatientNames = {
    marks: "marks",
    engels: "engels",
    rosa: "rosa"
}
export type TestPatientNames = (typeof TestPatientNames) [keyof typeof TestPatientNames]

/** Schema for a test patient fixture. */
export interface TestPatient {
    firstName: string
    lastName: string
    dob: string
    piz: string
    sex: string
}


export const TestPatients: Record<TestPatientNames, TestPatient> = {
    marks: {
        firstName: 'Karl',
        lastName: 'Marx',
        dob: '05-05-1818',
        piz: '14031883',
        sex: 'm'
    },
    engels: {
        firstName: 'Friedrich',
        lastName: 'Engels',
        dob: '28-11-1820',
        piz: '05101895',
        sex: 'm'
    },
    rosa: {
        firstName: 'Rosa',
        lastName: 'Luxemburg',
        dob: '05-03-1871',
        piz: '15011919',
        sex: 'f'
    }
}


/**
 * Reusable Selenium utilities for browser lifecycle, fixtures, and cleanup.
 */
export class TestHelper {

    /**
     * Launches and configures a WebDriver for the specified browser.
     *
     * Chrome and Firefox are configured with matching viewport dimensions
     * to ensure consistent screenshots and layout assertions across browsers.
     *
     * @throws Error when the requested browser is not supported.
     */
    public async prepareBrowser(
        {browser, headless = TEST_CONSTANTS.headless}: IBrowserOptions
        ): Promise<WebDriver> {

        let driver: WebDriver
        switch (browser) {
            case Browser.CHROME:
                {
                    let options = new chrome.Options()
                    if (headless) {options.addArguments("--headless=new")}

                    options.addArguments("--window-size=1720,1410")
                    driver = await new Builder().forBrowser(Browser.CHROME).setChromeOptions(options).build()
                    break
                }
            
            case Browser.FIREFOX:
                {
                    let options = new firefox.Options()
                    if (headless) {options.addArguments("--headless")}
                    options.addArguments("--width=1720")
                    options.addArguments("--height=1410")
                    driver = await new Builder().forBrowser(Browser.FIREFOX).setFirefoxOptions(options).build()
                    break
                }

            default:
                throw new Error(`Browser ${browser} is currently not supported.`)
        }

        return driver
    }


    /**
     * Terminates a WebDriver session and closes the associated browser.
     */
    public async closeBrowser(driver: WebDriver): Promise<void> {
        if (driver) {
            await driver.quit();
        }
    }



    /**
     * Converts a date string to ISO 8601 format (YYYY-MM-DD).
     *
     * Detects and converts DD-MM-YYYY format (when the third segment has 4 digits)
     * and passes through dates already in year-first format. Does not validate
     * or pad individual date components.
     */
    public dateToIso(date: string): string {

        const [day, month, year] = date.split(/[-/.]/);
        if (year.length === 4) {
            return `${year}-${month}-${day}`;
        }
        return `${day}-${month}-${year}`;
    }



    /**
     * Executes Mocha afterEach cleanup for Selenium tests.
     *
     * On test failure, optionally captures and saves a timestamped screenshot.
     * Closes the browser unless keepBrowserOpen is enabled. When a test fails,
     * the process waits indefinitely to allow manual browser inspection.
     */
    public async prepareAfterEach({mocha, driver, keepBrowserOpen, screenshot}: {mocha: Mocha.Context, driver: WebDriver, keepBrowserOpen: boolean, screenshot: boolean}) {

        const failed = mocha.currentTest?.state === "failed";

        if (failed && driver && screenshot) {
            const screenshot = await driver.takeScreenshot();
            const safeTestName = mocha.currentTest?.title.replace(/[^a-z0-9-_]/gi, "_") ?? "unknown-test";
            const screenshotDir = "src/Tests/Selenium/screenshots";
            const screenshotPath = join(screenshotDir, `${Date.now()}-${safeTestName}.png`);

            await mkdir(screenshotDir, { recursive: true });
            await writeFile(screenshotPath, screenshot, "base64");

            console.log(`Screenshot saved: ${screenshotPath}`);
        }


        if (!keepBrowserOpen) {
            await this.closeBrowser(driver);
        }

        if (failed) {
            console.log("Test failed. Browser remains open. Stop the test process manually.");
            // Wait indefinitely to allow manual browser inspection before process termination.
            await new Promise(() => {});
        }
    }

}
