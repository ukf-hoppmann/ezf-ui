import { Builder, WebDriver, Browser } from "selenium-webdriver";


export class TestHelper {

    public async prepareBrowser(browser: string): Promise<WebDriver> {

        let driver: WebDriver = await new Builder().forBrowser(browser).build()
        // Maximize the window (optional, but can help with element visibility issues)
        await driver.manage().window().setRect({ width: 1720, height: 1410 })
        return driver

    }

    public async closeBrowser(driver: WebDriver): Promise<void> {
        if (driver) {
            await driver.quit();
        }
    }

    public getTestPatientData() {
        return {
            firstName: 'Karl',
            lastName: 'Marx',
            dob: '05-05-1818',
            piz: '14031883',
            sex: 'm'
        }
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