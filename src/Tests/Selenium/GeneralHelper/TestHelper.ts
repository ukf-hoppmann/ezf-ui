import { Builder, WebDriver, Browser } from "selenium-webdriver";
import * as chrome from "selenium-webdriver/chrome.js";
import * as firefox from "selenium-webdriver/firefox.js";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";




/**
 * Base class for Selenium page objects.
 *
 * Stores the WebDriver instance that concrete page objects use to query,
 * navigate, and interact with the browser.
 */
export abstract class BasePage {
    /** Selenium driver shared by page-object methods. */
    driver: WebDriver
    constructor(driver: WebDriver) {
        this.driver = driver
    }
}


/**
 * Browser launch options used by TestHelper.prepareBrowser.
 */
interface IBrowserOptions {
    /** Selenium browser identifier, for example Browser.CHROME or Browser.FIREFOX. */
    browser: string,
    /** Runs the browser without a visible UI when enabled. */
    headless?: boolean
}




/**
 * Shared Selenium test defaults.
 *
 * The constants centralize local app routing, browser mode, and the PIZ used
 * by tests that need a stable patient lookup value.
 */
export const TEST_CONSTANTS = {
    baseUrl: "http://localhost:5173",
        headless: false,
        routes: {
            overview: "/Overview",
            details: "/Details"
        },
        processName: "Organoids",
}




///////////////////////////////////////////////////////////////
//////// Define Types and Interfaces for Test Patients ////////
///////////////////////////////////////////////////////////////

// export type TestPatientNames = 'marks' | 'engels' | 'rosa'

export const TestPatientNames = {
    marks: "marks",
    engels: "engels",
    rosa: "rosa"
}
export type TestPatientNames = (typeof TestPatientNames) [keyof typeof TestPatientNames]

export interface TestPatient {
    firstName: string
    lastName: string
    dob: string
    piz: string
    sex: string
}


export const TEST_PATIENTS: Record<TestPatientNames, TestPatient> = {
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
     * Builds a configured Selenium WebDriver for the requested browser.
     *
     * Chrome and Firefox receive equivalent viewport dimensions so screenshots
     * and layout assertions are comparable between browsers.
     *
     * @throws When the requested browser is not supported by this helper.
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
     * Quits an active WebDriver session when one was created.
     */
    public async closeBrowser(driver: WebDriver): Promise<void> {
        if (driver) {
            await driver.quit();
        }
    }



    // /**
    //  * Returns deterministic patient fixtures for Selenium test flows.
    //  *
    //  * Dates are stored in DD-MM-YYYY format so tests can exercise date
    //  * normalization before submitting or comparing UI values.
    //  */
    // public getTestPatientData() {

    //     const testPatients = [
    //         {
    //             firstName: 'Karl',
    //             lastName: 'Marx',
    //             dob: '05-05-1818',
    //             piz: '14031883',
    //             sex: 'm'
    //         },
    //         {
    //             firstName: 'Friedrich',
    //             lastName: 'Engels',
    //             dob: '28-11-1820',
    //             piz: '05101895',
    //             sex: 'm'
    //         },
    //         {
    //             firstName: 'Rosa',
    //             lastName: 'Luxemburg',
    //             dob: '05-03-1871',
    //             piz: '15011919',
    //             sex: 'f'
    //         }
    //     ]

    //     return testPatients
    // }

    /**
     * Normalizes common date separators and fixture-style dates to YYYY-MM-DD.
     *
     * Values with a four-digit third segment are treated as DD-MM-YYYY. Other
     * values are treated as already year-first. The method does not validate or
     * pad individual date parts.
     */
    public dateToIso(date: string): string {

        const [day, month, year] = date.split(/[-/.]/);
        if (year.length === 4) {
            return `${year}-${month}-${day}`;
        }
        return `${day}-${month}-${year}`;
    }



    /**
     * Performs Mocha afterEach cleanup for Selenium tests.
     *
     * On failed tests, optionally writes a timestamped screenshot under the
     * Selenium screenshots directory. Unless `keepBrowserOpen` is enabled, the
     * driver is closed before the helper intentionally waits forever on failure
     * so the test process remains available for debugging.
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
            // Keep the failed test process attached for manual inspection.
            await new Promise(() => {});
        }
    }

}
