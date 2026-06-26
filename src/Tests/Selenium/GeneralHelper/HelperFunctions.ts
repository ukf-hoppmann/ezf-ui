import { By, until, WebElement } from "selenium-webdriver"
import { prepareSeleniumIdForTesting } from "./SeleniumIds.ts"
import { BasePage } from "./TestHelper.ts"




export class TestHelperFunctions extends BasePage {


    /**
     * Waits for an element to be located and visible on the page.
     * @param seleniumId The Selenium ID of the element to locate.
     * @param timeout Maximum time in milliseconds to wait (default: 10000).
     * @returns The visible WebElement.
     */
    public async waitVisibleBySeleniumId(seleniumId: string, timeout = 10000): Promise<WebElement> {
        const element = await this.driver.wait(until.elementLocated(By.css(prepareSeleniumIdForTesting(seleniumId))), timeout)
        await this.driver.wait(until.elementIsVisible(element), timeout)
        return element
    }
    
        public async keepOpen(): Promise<void> {
            await this.driver.sleep(1000000)
        }



    public async findElement(elementId: string, timeout=500): Promise<WebElement> {
        await this.driver.sleep(timeout)
        return this.driver.findElement(By.css(prepareSeleniumIdForTesting(elementId)))
    }


    public async pressButton(elementId: string, timeout=500): Promise<void> {
        await this.driver.sleep(timeout)
        const button = await this.findElement(elementId)
        await button.click()

    }



    public async fillField(elementId: string, fillText: string) {
        const field = await this.findElement(elementId)
        await field.sendKeys(fillText)
        return field
    }



}



