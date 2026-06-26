import { By, until, WebElement } from "selenium-webdriver"
import { TestHelperFunctions } from "../GeneralHelper/HelperFunctions.ts"
import { prepareSeleniumIdForTesting, SeleniumIds } from "../GeneralHelper/SeleniumIds.ts"
import { BasePage, TestPatientNames } from "../GeneralHelper/TestHelper.ts"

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

    public async createNewProcessTest({testPatient}: {testPatient: TestPatientNames}): Promise<void> {
        // const testConstants = this.testHelper.getConstants()
        // const testPatient = this.testHelper.getTestPatientData()[0]
        // const aliquotName = `e2e-aliquot-${Date.now()}`
        // const aliquotCount = "3"

        // start a new process for the test patient

        const newProcessButton = await this.helperFunctions.findElement(SeleniumIds.process.newProcessButton)
        await newProcessButton.click()
        
        const organoidsButton = await this.helperFunctions.findElement(`${SeleniumIds.process.newProcessButton}-Organoids`)
        await organoidsButton.click()



        // fill fields
        // const foField = await this.helperFunctions.findElement(SeleniumIds.organoidProcess.rootFormFields.freezoId)

        await this.helperFunctions.fillField(SeleniumIds.organoidProcess.rootFormFields.freezoId, "OID_123")
        await this.helperFunctions.fillField(SeleniumIds.organoidProcess.rootFormFields.feezeDate, "1983-06-29")

        // save form


    








        this.helperFunctions.keepOpen()



        // // create Process
        // await this.clickVisibleBySeleniumId(SeleniumIds.process.newProcessButton)
        // await this.selectFirstProcessTemplate()

        // // Fill elements with data
        // await this.waitVisibleBySeleniumId(SeleniumIds.recursiveForm.processFormStep, 15000)
        // await this.openAliquotsAddForm()
        // await this.setFieldValueBySeleniumId(SeleniumIds.aliquots.aliquotIdFormField, aliquotName)
        // await this.setFieldValueBySeleniumId(SeleniumIds.aliquots.aliquotCountFormField, aliquotCount)

        // // Save Process
        // await this.clickVisibleBySeleniumId(SeleniumIds.recursiveForm.recursiveFormSaveButton)
        // await this.waitVisibleBySeleniumId(SeleniumIds.recursiveForm.recursiveFormSavedIndicator, 15000)
        // await this.clickVisibleBySeleniumId(SeleniumIds.recursiveForm.recursiveFormBackButton)

        // // Reload page with piz param
        // await this.driver.get(`${TEST_CONSTANTS.baseUrl}${TEST_CONSTANTS.routes.details}?piz=${testPatient.piz}`)
        // await this.waitVisibleBySeleniumId(SeleniumIds.recursiveForm.processFormStep, 15000)

        // // check if process is started
        // await this.openAliquotsMenu()
        // const createdAliquotOption = await this.waitForCreatedAliquotOption(aliquotName)

        // assert(
        //     await createdAliquotOption.isDisplayed(),
        //     `Expected ${aliquotName} to be visible under Aliquots for Karl Marx.`,
        // )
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

}
