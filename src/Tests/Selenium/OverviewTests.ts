import assert from "assert";
import { Browser, WebDriver } from "selenium-webdriver";
import { SeleniumPatientOverview } from "./Components/SeleniumPatientOverview.ts";

// Import Mocha types for type checking
import type * as Mocha from "mocha";
import { TestHelper } from "./GeneralHelper/TestHelper.ts";

// const browsersToTest: string[] = [Browser.CHROME, Browser.FIREFOX]
const browsersToTest: string[] = [Browser.CHROME]
// const browsersToTest: string[] = [Browser.FIREFOX]

const testHelper = new TestHelper()

browsersToTest.forEach(browser => {
        

    describe('createNewPatientTest', function() {
        this.timeout(60000) // increase timeout for the entire suite
        let driver: WebDriver;

        beforeEach(async function(this: Mocha.Context) {
            driver = await testHelper.prepareBrowser({browser, headless: false})
        })



        afterEach(async function() {
            testHelper.closeBrowser(driver)
        })

        it ('create new patient', async function() {

            await driver.get('http://localhost:5173/Overview')  
            const patientOverview = new SeleniumPatientOverview()

            // define test data
            const testData = testHelper.getTestPatientData()
            const filterCol = 'primary_hospital_id'
            const filterPrefix = 'patient-piz-'

            
            // create new patient with test data
            await patientOverview.creteNewPatient(driver, testData.firstName, testData.lastName, testData.dob, testData.piz, testData.sex)

            // filter table for created patient by first name
            const pizCell = await patientOverview.filterTable(driver, testData.piz, filterCol, filterPrefix)
            
            assert.equal(await pizCell.getText(), testData.piz, "The PIZ value in the table does not match the expected value.")
        }),




        it ('filter patient table', async function() {

            await driver.get('http://localhost:5173/Overview')  
            const patientOverview = new SeleniumPatientOverview()

            type FilterSettings = {
                filterValue: string,
                filterPrefix: string
            }

            //// define test data
            const testData = testHelper.getTestPatientData()
            const testValues = {
                'primary_hospital_id': {filterValue:testData.piz, filterPrefix: "patient-piz-"},
                'first_name': {filterValue: testData.firstName, filterPrefix: "patient-first_name-"},
                'last_name': {filterValue:testData.lastName, filterPrefix: "patient-last_name-"},
                'date_of_birth': {filterValue:testData.dob, filterPrefix: "patient-dob-"},
                'sex': {filterValue:testData.sex, filterPrefix: "patient-sex-"}
            } as Record<string, FilterSettings>

            // test each filter
            for (const [filterCol, filterSettings] of Object.entries(testValues)) {
                const filterCell = await patientOverview.filterTable(driver, filterSettings.filterValue, filterCol, filterSettings.filterPrefix)

                // if (filterCol === 'date_of_birth') {
                //     // transform date to iso prior to assert. Backend uses iso, frontend displays in dd-mm-yyyy format but the test data is in dd-mm-yyyy format so we need to transform it to iso for the assertion
                //     filterSettings.filterValue = testHelper.dateToIso(filterSettings.filterValue)
                // }

                if (filterCol === 'date_of_birth') {
                    // transform date to iso prior to assert. Backend uses iso, frontend displays in dd-mm-yyyy format but the test data is in dd-mm-yyyy format so we need to transform it to iso for the assertion
                    filterSettings.filterValue = testHelper.dateToIso(filterSettings.filterValue)
                }

                assert.equal(await filterCell.getText(), filterSettings.filterValue, `The PIZ value in the table does not match the expected value when filtering by ${filterCol}.`)
                console.log(`Filtering by ${filterCol} successful, value: ${await filterCell.getText()}`)
                await driver.sleep(1000) // wait a short time to make the filter action visible for humans
            }
        })




    })
})