import { Builder, WebDriver, Browser } from "selenium-webdriver";
import * as chrome from "selenium-webdriver/chrome.js";
import * as firefox from "selenium-webdriver/firefox.js";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";




export abstract class BasePage {
    driver: WebDriver
    constructor(driver: WebDriver) {
        this.driver = driver
    }
}


interface IBrowserOptions {
    browser: string,
    headless?: boolean
}




type TestConstants = typeof TEST_CONSTANTS
const TEST_CONSTANTS = {
    baseUrl: "http://localhost:5173",
        headless: false,
        piz_to_fetch: "30116626",

        routes: {
            overview: "/Overview",
            details: "/Details"
        },
}




export class TestHelper {
    public getConstants(): TestConstants {
        return TEST_CONSTANTS
    }



    public async prepareBrowser(
        {browser, headless = this.getConstants().headless}: IBrowserOptions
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


    public async closeBrowser(driver: WebDriver): Promise<void> {
        if (driver) {
            await driver.quit();
        }
    }



    public getTestPatientData() {

        const testPatients = [
            {
                firstName: 'Karl',
                lastName: 'Marx',
                dob: '05-05-1818',
                piz: '14031883',
                sex: 'm'
            },
            {
                firstName: 'Friedrich',
                lastName: 'Engels',
                dob: '28-11-1820',
                piz: '05101895',
                sex: 'm'
            },
            {
                firstName: 'Rosa',
                lastName: 'Luxemburg',
                dob: '05-03-1871',
                piz: '15011919',
                sex: 'f'
            }
        ]

        return testPatients
    }

    public dateToIso(date: string): string {

        const [day, month, year] = date.split(/[-/.]/);
        if (year.length === 4) {
            // if the year is has 4 digits convert from DD-MM-YYYY to YYYY-MM-DD
            return `${year}-${month}-${day}`;
        }
        // otehrwise assume it's in year-month-day format and rearrange to year-month-day
        return `${day}-${month}-${year}`;
    }



    public async prepareAfterEach({moca, driver, keepBrowserOpen, screenshot}: {moca: Mocha.Context, driver: WebDriver, keepBrowserOpen: boolean, screenshot: boolean}) {

        const failed = moca.currentTest?.state === "failed";
        

        if (failed && driver && screenshot) {
            const screenshot = await driver.takeScreenshot();
            const safeTestName = moca.currentTest?.title.replace(/[^a-z0-9-_]/gi, "_") ?? "unknown-test";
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
            await new Promise(() => {});
        }
    }







}
