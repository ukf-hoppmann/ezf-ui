import { By, until, WebDriver, WebElement } from "selenium-webdriver"
import { TestHelper } from "../GeneralHelper/TestHelper.ts"




export class SeleniumPatientOverview {



    public async creteNewPatient(driver: WebDriver, firstName: string, lastName: string, dob: string, piz: string, sex: string): Promise<void> {

        // Click the "Create New Patient" button by data-seleniumtestid
        await driver.sleep(500)
        await driver.findElement(By.css('[data-seleniumtestid="seleniumId-button-Create-New-Patient"]')).click()
    
        // Wait for the patient creation form to be visible (adjust the selector as needed)
       
            
        // Add patient first name by data-seleniumtestid
        await driver.sleep(500)
        await driver.findElement(By.css('[data-seleniumtestid=seleniumId-str-First-Name]')).sendKeys(firstName)
    
        // Add patient last name by data-seleniumtestid
        await driver.findElement(By.css('[data-seleniumtestid=seleniumId-str-Last-Name]')).sendKeys(lastName)
    
        // Add patient Date of Birth by data-seleniumtestid
        await driver.findElement(By.css('[data-seleniumtestid=seleniumId-date-Date-of-Birth]')).sendKeys(dob)
        
        // Add patient SEX by data-seleniumtestid
        await driver.findElement(By.css('[data-seleniumtestid=seleniumId-enum-Sex]')).click()
        const option = await driver.wait(
            until.elementLocated(By.xpath(`//li[contains(.,'${sex}')]`)),
            10000
        )
        await option.click()
        
        // Add patient PIZ by data-seleniumtestid
        await driver.findElement(By.css('[data-seleniumtestid=seleniumId-str-PIZ]')).sendKeys(piz)
    
        // Wait a short time to make entries visible for humans then click the save button by data-seleniumtestid
        await driver.sleep(1000) 
        await driver.findElement(By.css('[data-seleniumtestid=seleniumId-PatientCoreDataViewSaveButton]')).click()

    }



    public async filterTable(driver: WebDriver, filterValue: string, filterCol: string, filterPrefix: string): Promise<WebElement> { 
        // column to check 
            // Click the filter icon in the PIZ column header
            await driver.sleep(500) // Wait a short time to make the filter button visible for humans
            const filterBtn = By.css(`.ag-header-cell[col-id="${filterCol}"] [data-ref="eFilterButton"]`);
            await driver.wait(until.elementLocated(filterBtn), 10000);
            await driver.findElement(filterBtn).click();
        
        
            // Wait for popup to be visible
            await driver.sleep(500)
            const popup = By.css('.ag-popup');
            await driver.wait(until.elementLocated(popup), 10000);
        
            // Find and fill the filter input in the popup (broader selector to be more stable)
            const popupInput = By.css(
              '.ag-popup .ag-filter input, .ag-popup .ag-mini-filter input, .ag-popup input.ag-input-field-input'
            );
            const input = (await driver.findElements(popupInput))[0];
            await input.clear();
            await input.sendKeys(filterValue);
        
            // Click the apply button in the filter popup
            const applyBtn = By.css('.ag-filter-apply-panel-apply-button');
            await driver.wait(until.elementLocated(applyBtn), 10000);
            await driver.findElement(applyBtn).click();

            // Check if the cell with the test PIZ is visible in the patient list
            if (filterPrefix === "patient-dob-") {
                // transform to iso format for date of birth filter which is used in backend and thus needs to be in iso format for filtering but the test data is in dd-mm-yyyy format
                filterValue = new TestHelper().dateToIso(filterValue)
            }
            const pizCell = await driver.wait(
              until.elementLocated(By.css(`[data-seleniumtestid="${filterPrefix}${filterValue}"]`)),
              1000
            )

            return pizCell
    }




}