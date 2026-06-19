import { Builder, WebDriver, Browser } from "selenium-webdriver";
import * as chrome from "selenium-webdriver/chrome.js";
import * as firefox from "selenium-webdriver/firefox.js";


interface IBrowserOptions {
    browser: string,
    headless?: boolean
}

interface IConstants {
    baseUrl: string,
    headless: boolean,
    piz_to_fetch: string,
    seleniumIds: {
        aliquotsFormField: string,
        aliquotsAddNewOption: string,
        aliquotsChildOption: string,
        aliquotIdFormField: string,
        aliquotCountFormField: string,
        recursiveFormActions: string,
        recursiveFormBackButton: string,
        recursiveFormSaveButton: string,
        recursiveFormSavedIndicator: string,
        processFormStep: string,
    }
}

export class TestHelper {

    public getConstants(): IConstants {
        return {
            baseUrl: "http://localhost:5173",
            headless: false,
            piz_to_fetch: "30116626",
            
            seleniumIds: {
                aliquotsFormField: "seleniumId-form-Aliquots",
                aliquotsAddNewOption: "seleniumId-form-Aliquots-Option-Add-New-Form",
                aliquotsChildOption: "seleniumId-form-Aliquots-Option-Child-Form",
                aliquotIdFormField: "seleniumId-str-Aliquot-Id",
                aliquotCountFormField: "seleniumId-integer-Number-of-Aliquots",
                recursiveFormActions: "seleniumId-RecursiveFormActions",
                recursiveFormBackButton: "seleniumId-RecursiveFormBackButton",
                recursiveFormSaveButton: "seleniumId-RecursiveFormSaveButton",
                recursiveFormSavedIndicator: "seleniumId-RecursiveFormSavedIndicator",
                processFormStep: "seleniumId-process-form-step",
            }
        }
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

    // private getEnvValue(key: string): string | undefined {
    //     return TestHelper.getEnvValue(key)
    // }

    // private static getEnvValue(key: string): string | undefined {
    //     return (globalThis as ProcessEnv).process?.env?.[key]
    // }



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





}
