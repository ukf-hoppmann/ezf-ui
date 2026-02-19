import { By, until, WebDriver, WebElement } from "selenium-webdriver"
import { TestHelper } from "../GeneralHelper/TestHelper.ts"



abstract class BasePage {
    driver: WebDriver
    
    constructor(driver: WebDriver) {
        this.driver = driver
    }


}






export class SeleniumPatientOverview extends BasePage {



    public async creteNewPatient(firstName: string, lastName: string, dob: string, piz: string, sex: string): Promise<void> {

        // Click the "Create New Patient" button by data-seleniumtestid
        await this.driver.sleep(500)
        await this.driver.findElement(By.css('[data-seleniumtestid="seleniumId-button-Create-New-Patient"]')).click()
    
        // Wait for the patient creation form to be visible (adjust the selector as needed)
       
            
        // Add patient first name by data-seleniumtestid
        await this.driver.sleep(500)
        await this.driver.findElement(By.css('[data-seleniumtestid=seleniumId-str-First-Name]')).sendKeys(firstName)
    
        // Add patient last name by data-seleniumtestid
        await this.driver.findElement(By.css('[data-seleniumtestid=seleniumId-str-Last-Name]')).sendKeys(lastName)
    
        console.log(dob);
        
        
        // Add patient Date of Birth by data-seleniumtestid
        // firefox needs the date as iso, while chrome can handle the dd-mm-yyyy format.
        // => check for browser and transform date to iso if browser is firefox
        const browserName = await this.driver.getCapabilities().then(capabilities => capabilities.getBrowserName());
        if (browserName === 'firefox') {
            dob = new TestHelper().dateToIso(dob)
        }
        await this.driver.findElement(By.css('[data-seleniumtestid=seleniumId-date-Date-of-Birth]')).sendKeys(dob)
        
        // Add patient SEX by data-seleniumtestid
        await this.driver.findElement(By.css('[data-seleniumtestid=seleniumId-enum-Sex]')).click()
        const option = await this.driver.wait(
            until.elementLocated(By.xpath(`//li[contains(.,'${sex}')]`)),
            10000
        )
        await option.click()
        
        // Add patient PIZ by data-seleniumtestid
        await this.driver.findElement(By.css('[data-seleniumtestid=seleniumId-str-PIZ]')).sendKeys(piz)
    
        // Wait a short time to make entries visible for humans then click the save button by data-seleniumtestid
        await this.driver.sleep(1000) 
        await this.driver.findElement(By.css('[data-seleniumtestid=seleniumId-PatientCoreDataViewSaveButton]')).click()

    }



    public async filterTable(filterValue: string, filterCol: string, filterPrefix: string): Promise<WebElement[]> { 
        // column to check 
        // Click the filter icon in the PIZ column header
        await this.driver.sleep(500) // Wait a short time to make the filter button visible for humans
        const filterBtn = By.css(`.ag-header-cell[col-id="${filterCol}"] [data-ref="eFilterButton"]`);
        await this.driver.wait(until.elementLocated(filterBtn), 10000);
        await this.driver.findElement(filterBtn).click();
    
    
        // Wait for popup to be visible
        await this.driver.sleep(500)
        const popup = By.css('.ag-popup');
        await this.driver.wait(until.elementLocated(popup), 10000);
    
        // Find and fill the filter input in the popup (broader selector to be more stable)
        // in case of firefox dates need to be entered in iso format for the filter to work, so check for firefox and transform date to iso if necessary
        const browserName = await this.driver.getCapabilities().then(capabilities => capabilities.getBrowserName());
        if (browserName === 'firefox' && filterPrefix === 'patient-dob-') {
            filterValue = new TestHelper().dateToIso(filterValue)
        }


        const popupInput = By.css(
            '.ag-popup .ag-filter input, .ag-popup .ag-mini-filter input, .ag-popup input.ag-input-field-input'
        );
        const input = (await this.driver.findElements(popupInput))[0];
        await input.clear();
        await input.sendKeys(filterValue);
    
        // Click the apply button in the filter popup
        // const applyBtn = By.css('.ag-filter-apply-panel-apply-button');
        const applyBtn = By.css('[data-ref="applyFilterButton"]');
        await this.driver.wait(until.elementLocated(applyBtn), 10000);
        await this.driver.findElement(applyBtn).click();

        // transform to iso format for date of birth filter which is used in backend and thus needs to be in iso format for filtering but the test data is in dd-mm-yyyy format
        if (filterPrefix === "patient-dob-") {
            filterValue = new TestHelper().dateToIso(filterValue)
        }

        // get first row in order to validate if it is the correct one
        await this.driver.sleep(500) // wait a short time to let the table update after filtering
        await this.driver.wait(
            until.elementLocated(By.css('.ag-center-cols-container .ag-row')),
        )

        // extract all visible rows
        const rows = await this.driver.findElements(By.css('.ag-center-cols-container .ag-row'));

        return rows
    }

    public async clearFilter(filterCol: string): Promise<void> {
        // Click the filter icon in the column header
        await this.driver.sleep(500) // Wait a short time to make the filter button visible for humans
        const filterBtn = By.css(`.ag-header-cell[col-id="${filterCol}"] [data-ref="eFilterButton"]`);
        await this.driver.wait(until.elementLocated(filterBtn), 10000);
        await this.driver.findElement(filterBtn).click();

        // Wait for popup to be visible
        await this.driver.sleep(500)
        const popup = By.css('.ag-popup');
        await this.driver.wait(until.elementLocated(popup), 10000);


        // Click the clear button in the filter popup
        await this.driver.sleep(500)
        const clearBtn = By.css('[data-ref="resetFilterButton"]');
        await this.driver.wait(until.elementLocated(clearBtn), 10000);
        await this.driver.findElement(clearBtn).click();
    }




}