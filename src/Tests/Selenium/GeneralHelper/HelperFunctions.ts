import { By, until, WebElement } from "selenium-webdriver"
import { prepareSeleniumId } from "./SeleniumIds.ts"
import { BasePage } from "./TestHelper.ts"




export class TestHelperFunctions extends BasePage {


    /**
     * Waits for an element to be located and visible on the page.
     * @param seleniumId The Selenium ID of the element to locate.
     * @param timeout Maximum time in milliseconds to wait (default: 10000).
     * @returns The visible WebElement.
     */
    public async waitVisibleBySeleniumId(seleniumId: string, timeout = 10000): Promise<WebElement> {
        const element = await this.driver.wait(until.elementLocated(By.css(prepareSeleniumId(seleniumId))), timeout)
        await this.driver.wait(until.elementIsVisible(element), timeout)
        return element
    }



    public async findElement(elementId: string): Promise<WebElement> {
        await this.driver.sleep(500)
        return this.driver.findElement(By.css(prepareSeleniumId(elementId)))
    }


    public async keepOpen(): Promise<void> {
        await this.driver.sleep(1000000)
    }




}



