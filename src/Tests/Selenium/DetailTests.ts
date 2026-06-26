import assert from "assert";
import { it } from "mocha";
import { Browser, WebDriver } from "selenium-webdriver";
import { SeleniumDetailProcess } from "./Components/SeleniumDetailProcess.ts";
import { TEST_CONSTANTS, TestHelper, TestPatientNames, TestPatients } from "./GeneralHelper/TestHelper.ts";



const browsersToTest: string[] = [Browser.FIREFOX]
const testHelper = new TestHelper()

browsersToTest.forEach((browser) => {
    
    describe("DetailTests", function() {
        this.timeout(60000) // increase timeout for the entire suite
        let driver: WebDriver;

        beforeEach(async function(this: Mocha.Context) {
            driver = await testHelper.prepareBrowser({browser, headless: false})

            await driver.get( TEST_CONSTANTS.baseUrl + TEST_CONSTANTS.routes.details)
        })

        afterEach(async function() {
            await testHelper.prepareAfterEach({
                driver: driver,
                mocha: this,
                keepBrowserOpen: false,
                screenshot: false
            })
        })


        it('Test filling new process', async function() {
            
            assert ( true)

            const detailProcess = new SeleniumDetailProcess(driver)
            await detailProcess.loadPatientBySearchField({ piz: TestPatients[TestPatientNames.marks].piz })

            // await detailProcess.createNewProcessTest({testPatient: TestPatientNames.marks})

            await detailProcess.fillOrganoidForm()



        })




    })

});


