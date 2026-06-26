import { By } from "selenium-webdriver"
import { TestHelperFunctions } from "../GeneralHelper/HelperFunctions.ts"
import { prepareSeleniumIdForTesting, SeleniumIds } from "../GeneralHelper/SeleniumIds.ts"
import { BasePage, TestData } from "../GeneralHelper/TestHelper.ts"

export class SeleniumDetailProcess extends BasePage {

    helperFunctions = new TestHelperFunctions(this.driver)

    public async loadPatientBySearchField({piz}: {piz: string}): Promise<void> {
        
        // click search field and load patient

        await this.driver.sleep(500)
        await this.driver.findElement(By.css(prepareSeleniumIdForTesting(SeleniumIds.process.headerPatientSearchField))).sendKeys(piz)
        // await this.driver.findElement(By.css('[data-seleniumtestid="seleniumId-PatientSearchField-option-"]')).click();

        await this.driver.sleep(500)
        const element = await this.driver.findElement(By.css(prepareSeleniumIdForTesting(`${SeleniumIds.process.headerPatientSearchField}-${piz}`)))
        await element.click()

    }

    public async createNewProcessTest(): Promise<void> {

        // start a new process for the test patient
        await this.helperFunctions.clickOn(SeleniumIds.process.newProcessButton)
        await this.helperFunctions.clickOn(`${SeleniumIds.process.newProcessButton}-${TestData.organoidProcess.processName}`)

    }


    public async fillOrganoidForm() {
         // fill fields
        await this.helperFunctions.fillField(
            SeleniumIds.organoidProcess.rootFormFields.freezoId, 
            TestData.organoidProcess.freezoId
        )
        await this.helperFunctions.fillField(
            SeleniumIds.organoidProcess.rootFormFields.feezeDate, 
            TestData.organoidProcess.freezDate
        )

        // save form
        await this.helperFunctions.clickOn(SeleniumIds.process.rootFormSaveButton)
        
        //open child form
        await this.helperFunctions.clickOn(SeleniumIds.organoidProcess.rootFormFields.aliquotsRecusiveField)
        await this.helperFunctions.clickOn(SeleniumIds.organoidProcess.aliquotsRecusiveFields.aliquotsAddNewOption)


        // fill child form
        await this.helperFunctions.fillField(
            SeleniumIds.organoidProcess.aliquotsRecusiveFields.aliquotIdField,
            TestData.organoidProcess.aliqutoId
        )
        await this.helperFunctions.fillField(
            SeleniumIds.organoidProcess.aliquotsRecusiveFields.aliquotNumber,
            TestData.organoidProcess.aliquotNumber
        )
        await this.helperFunctions.clickOn(SeleniumIds.organoidProcess.passageFormFields.toBeUsedBool)
        




        this.helperFunctions.keepOpen()

    }
}

    // private async openAliquotsAddForm(): Promise<void> {
    //     await this.openAliquotsMenu()
    //     await this.clickVisibleBySeleniumId(SeleniumIds.aliquots.aliquotsAddNewOption)
    //     await this.waitVisibleBySeleniumId(SeleniumIds.recursiveForm.recursiveFormActions)
    // }

    // private async openAliquotsMenu(): Promise<void> {
    //     const field = await this.findAliquotsField()
    //     await field.click()
    //     await this.driver.wait(until.elementLocated(By.css('[role="listbox"]')), 10000)
    // }

    // private async findAliquotsField(): Promise<WebElement> {
    //     const visibleField = await this.waitOptionalVisibleBySeleniumId(SeleniumIds.aliquots.aliquotsFormField, 1000)
    //     if (visibleField) return visibleField

    //     const stepButtons = await this.driver.findElements(By.css(prepareSeleniumId(SeleniumIds.recursiveForm.processFormStep)))

    //     for (let index = 0; index < stepButtons.length; index += 1) {
    //         const freshStepButtons = await this.driver.findElements(By.css(prepareSeleniumId(SeleniumIds.recursiveForm.processFormStep)))
    //         const stepButton = freshStepButtons[index]

    //         if (!stepButton || !(await stepButton.isDisplayed()) || !(await stepButton.isEnabled())) continue

    //         await stepButton.click()

    //         const fieldOnStep = await this.waitOptionalVisibleBySeleniumId(SeleniumIds.aliquots.aliquotsFormField, 5000)
    //         if (fieldOnStep) return fieldOnStep
    //     }

    //     throw new Error(`Expected to find Aliquots field via ${prepareSeleniumId(SeleniumIds.aliquots.aliquotsFormField)}`)
    // }

    // // private async selectFirstProcessTemplate(): Promise<void> {
    // //     const templateButton = await this.driver.wait(until.elementLocated(By.css('[role="presentation"] button')), 10000)
    // //     await this.driver.wait(until.elementIsVisible(templateButton), 10000)
    // //     await templateButton.click()
    // // }

    // private async setFieldValueBySeleniumId(seleniumId: string, value: string): Promise<void> {
    //     const field = await this.waitVisibleBySeleniumId(seleniumId)
    //     await field.clear()
    //     await field.sendKeys(value)
    // }

    // private async waitForCreatedAliquotOption(aliquotName: string): Promise<WebElement> {
    //     return await this.driver.wait(
    //         async () => {
    //             const options = await this.driver.findElements(By.css(prepareSeleniumId(SeleniumIds.aliquots.aliquotsChildOption)))

    //             for (const option of options) {
    //                 if ((await option.isDisplayed()) && (await option.getText()).includes(aliquotName)) {
    //                     return option
    //                 }
    //             }

    //             return false
    //         },
    //         15000,
    //         `Expected aliquot option ${aliquotName} to be visible.`,
    //     ) as WebElement
    // }

    // private async clickVisibleBySeleniumId(seleniumId: string): Promise<WebElement> {
    //     const element = await this.waitVisibleBySeleniumId(seleniumId)
    //     await element.click()
    //     return element
    // }

    // private async waitVisibleBySeleniumId(seleniumId: string, timeout = 10000): Promise<WebElement> {
    //     const element = await this.driver.wait(until.elementLocated(By.css(prepareSeleniumId(seleniumId))), timeout)
    //     await this.driver.wait(until.elementIsVisible(element), timeout)
    //     return element
    // }

    // private async waitOptionalVisibleBySeleniumId(seleniumId: string, timeout = 1000): Promise<WebElement | null> {
    //     try {
    //         return await this.waitVisibleBySeleniumId(seleniumId, timeout)
    //     } catch {
    //         return null
    //     }
    // }

