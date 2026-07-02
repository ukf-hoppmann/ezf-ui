import { By } from "selenium-webdriver"
import { TestHelperFunctions } from "../GeneralHelper/HelperFunctions.ts"
import { prepareSeleniumIdForTesting, SeleniumIds } from "../GeneralHelper/SeleniumIds.ts"
import { BasePage, TestData } from "../GeneralHelper/TestHelper.ts"
import assert from "assert";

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


    public async fillOrganoidForm(initial: boolean) {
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
        

        // if it was the initial filling check if form can be found
        // else check for uniqueFieldValue error
        if (initial) {
            // Save child form
            await this.helperFunctions.clickOn(SeleniumIds.process.recusiveFormSaveButton)
    
            // got back and check if form was saved
            await this.helperFunctions.clickOn(SeleniumIds.process.recursiveFormBackButton)
            await this.helperFunctions.clickOn(SeleniumIds.organoidProcess.rootFormFields.aliquotsRecusiveField)
    
            await this.helperFunctions.findElement(SeleniumIds.organoidProcess.aliquotsRecusiveFields.aliquotsFilledForm)
        } else {
            const aliquotIdField = await this.helperFunctions.waitVisibleBySeleniumId(
    SeleniumIds.organoidProcess.aliquotsRecusiveFields.aliquotIdField
)

        await this.driver.wait(
            async () => (await aliquotIdField.getAttribute("aria-invalid")) === "true",
            10000,
            "Expected Aliquot Id field to have validation error."
        )

        assert.equal(
            await aliquotIdField.getAttribute("aria-invalid"),
            "true",
            "Expected Aliquot Id field to be invalid."
        )
                }
            }
        }