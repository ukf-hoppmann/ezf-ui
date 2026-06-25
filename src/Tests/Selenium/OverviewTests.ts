import assert from "assert";
import { Browser, By, WebDriver } from "selenium-webdriver";

// Import Mocha types for type checking
import type * as Mocha from "mocha";
import { TEST_CONSTANTS, TEST_PATIENTS, TestHelper, TestPatientNames } from "./GeneralHelper/TestHelper.ts";
import { SeleniumPatientOverview } from "./Components/SeleniumPatientOverview.ts";

// const browsersToTest: string[] = [Browser.CHROME, Browser.FIREFOX]
// const browsersToTest: string[] = [Browser.CHROME]
const browsersToTest: string[] = [Browser.FIREFOX]

const testHelper = new TestHelper()

browsersToTest.forEach(browser => {
        

    describe('OverviewTests', function() {
        this.timeout(60000) // increase timeout for the entire suite
        let driver: WebDriver;

        beforeEach(async function(this: Mocha.Context) {
            driver = await testHelper.prepareBrowser({browser, headless: false})

            await driver.get( TEST_CONSTANTS.baseUrl + TEST_CONSTANTS.routes.overview)
        })

        afterEach(async function() {
           await testHelper.prepareAfterEach({
                driver: driver,
                mocha: this,
                keepBrowserOpen: true,
                screenshot: false
            })
        })

        it ('create new patient', async function() {

            
            const patientOverview = new SeleniumPatientOverview(driver)

            // define test data
            // const testDataList = testHelper.getTestPatientData()
            const testPatientList: TestPatientNames[] = [TestPatientNames.marks]
            const testDatum = TEST_PATIENTS[TestPatientNames.marks]
            const filterCol = 'primary_hospital_id'
            const filterPrefix = 'patient-piz-'

            for (const curTestPat of testPatientList) {

                await patientOverview.creteNewPatient(TEST_PATIENTS[curTestPat].firstName, TEST_PATIENTS[curTestPat].lastName, TEST_PATIENTS[curTestPat].dob, TEST_PATIENTS[curTestPat].piz, TEST_PATIENTS[curTestPat].sex)
            }

            // filter table for created patient by first name
            const filteredRows = await patientOverview.filterTable(testDatum.piz, filterCol, filterPrefix)
            
            // extract the cell with the PIZ value from the filtered row
            const pizCell = await filteredRows[0].findElement(By.css(`[col-id="${filterCol}"]`))
            
            assert.equal(await pizCell.getText(), testDatum.piz, "The PIZ value in the table does not match the expected value.")
        }),




        it ('filter patient table', async function() {

            const patientOverview = new SeleniumPatientOverview(driver)

            type FilterSettings = {
                filterValue: string,
                filterPrefix: string,
                rowCount: number
            }

            //// define test data
            // const testDataList = testHelper.getTestPatientData()
            // const testData = testDataList[0]
            const testData = TEST_PATIENTS[TestPatientNames.marks]

            const testValues = {
                'primary_hospital_id': {filterValue:testData.piz, filterPrefix: "patient-piz-", rowCount: 1},
                'first_name': {filterValue: testData.firstName, filterPrefix: "patient-first_name-", rowCount: 1},
                'last_name': {filterValue:testData.lastName, filterPrefix: "patient-last_name-", rowCount: 1},
                'date_of_birth': {filterValue:testData.dob, filterPrefix: "patient-dob-", rowCount: 1},
                'sex': {filterValue:testData.sex, filterPrefix: "patient-sex-", rowCount: 2},
            } as Record<string, FilterSettings>

            // test each filter
            for (const [filterCol, filterSettings] of Object.entries(testValues)) {
                const filteredRows = await patientOverview.filterTable(filterSettings.filterValue, filterCol, filterSettings.filterPrefix)

                // transform date to iso prior to assert. Backend uses iso, frontend displays in dd-mm-yyyy format but the test data is in dd-mm-yyyy format so we need to transform it to iso for the assertion
                if (filterCol === 'date_of_birth') {
                    filterSettings.filterValue = testHelper.dateToIso(filterSettings.filterValue)
                }

                // extract the cell with the filter value from the filtered row
                const filterCell = await filteredRows[0].findElement(By.css(`[col-id="${filterCol}"]`))

                assert.equal(filteredRows.length, filterSettings.rowCount, `Filtering by ${filterCol} did not return exactly one result.`)

                assert.equal(await filterCell.getText(), filterSettings.filterValue, `The PIZ value in the table does not match the expected value when filtering by ${filterCol}.`)
                console.log(`Filtering by ${filterCol} successful, value: ${await filterCell.getText()}`)

                // reset filter
                await patientOverview.clearFilter(filterCol)

                await driver.sleep(1000) // wait a short time to make the filter action visible for humans
            }
        })




    })
})