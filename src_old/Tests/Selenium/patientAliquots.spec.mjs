import assert from "assert";
import { Browser, By, until } from "selenium-webdriver";
import { TestHelper } from "./GeneralHelper/TestHelper.ts";

const browsersToTest = [Browser.FIREFOX];
const testHelper = new TestHelper();
const testConstants = testHelper.getConstants();
const BASE_URL = testConstants.baseUrl;
const PATIENT_PIZ = testConstants.piz_to_fetch;
const SELENIUM_IDS = testConstants.seleniumIds;

browsersToTest.forEach((browser) => {
	describe("Patient aliquots", function () {
		this.timeout(90000);

		let driver;

		beforeEach(async function () {
			driver = await testHelper.prepareBrowser({
				browser,
				headless: testConstants.headless,
			});
			await driver.manage().setTimeouts({
				implicit: 0,
				pageLoad: 30000,
				script: 30000,
			});
		});

		afterEach(async function () {
			await testHelper.closeBrowser(driver);
		});

		it(`adds a new aliquot entry for PIZ ${PATIENT_PIZ}`, async function () {
			const aliquotName = buildAliquotName();
			const aliquotCount = Math.floor(Math.random() * 100) + 1;

			await driver.get(`${BASE_URL}/Overview`);

			await filterPatientByPiz(driver, PATIENT_PIZ);
			const patientRow = await findPatientRowByPiz(driver, PATIENT_PIZ);
			await driver.actions({ bridge: true }).doubleClick(patientRow).perform();

			await driver.wait(
				async () => (await driver.getCurrentUrl()).includes("/Details"),
				10000,
				"Expected double-clicking the patient row to navigate to /Details",
			);

			await waitForProcessLoaded(driver);
			await openAliquotsAddForm(driver);
			await waitVisibleBySeleniumId(driver, SELENIUM_IDS.recursiveFormActions);

			await setFieldValueBySeleniumId(
				driver,
				SELENIUM_IDS.aliquotIdFormField,
				aliquotName,
			);
			await setFieldValueBySeleniumId(
				driver,
				SELENIUM_IDS.aliquotCountFormField,
				String(aliquotCount),
			);

			await clickVisibleBySeleniumId(
				driver,
				SELENIUM_IDS.recursiveFormSaveButton,
			);
			await waitVisibleBySeleniumId(
				driver,
				SELENIUM_IDS.recursiveFormSavedIndicator,
				15000,
			);
			await clickVisibleBySeleniumId(
				driver,
				SELENIUM_IDS.recursiveFormBackButton,
			);

			await driver.wait(
				async () =>
					(
						await driver.findElements(
							bySeleniumId(SELENIUM_IDS.recursiveFormActions),
						)
					).length === 0,
				10000,
				"Expected recursive aliquot form to close after Back",
			);

			await openAliquotsMenu(driver);
			const createdAliquotOption = await waitForCreatedAliquotOption(
				driver,
				aliquotName,
			);

			assert(
				await createdAliquotOption.isDisplayed(),
				`Expected ${aliquotName} to be visible under Aliquots`,
			);
		});
	});
});

function buildAliquotName() {
	const randomSuffix = Math.random().toString(36).slice(2, 8);
	return `e2e-aliquot-${Date.now()}-${randomSuffix}`;
}

async function filterPatientByPiz(driver, piz) {
	const colId = "primary_hospital_id";
	const filterButton = By.css(
		`.ag-header-cell[col-id="${colId}"] [data-ref="eFilterButton"]`,
	);

	await clickVisible(driver, filterButton);
	await waitVisible(driver, By.css(".ag-popup"), 10000);

	const filterInput = await driver.wait(
		async () => {
			const inputs = await driver.findElements(
				By.css(
					".ag-popup .ag-filter input, .ag-popup .ag-mini-filter input, .ag-popup input.ag-input-field-input",
				),
			);
			return firstDisplayed(inputs);
		},
		10000,
		"Expected AG Grid filter input to be visible",
	);

	await filterInput.clear();
	await filterInput.sendKeys(piz);
	await clickVisible(driver, By.css('[data-ref="applyFilterButton"]'));

	return findPatientRowByPiz(driver, piz);
}

async function findPatientRowByPiz(driver, piz) {
	const colId = "primary_hospital_id";

	return driver.wait(
		async () => {
			const rows = await driver.findElements(
				By.css(".ag-center-cols-container .ag-row"),
			);

			for (const row of rows) {
				try {
					const cell = await row.findElement(By.css(`[col-id="${colId}"]`));
					if ((await cell.getText()).trim() === piz) {
						return row;
					}
				} catch {
					// AG Grid can re-render rows while the datasource refreshes.
				}
			}

			return false;
		},
		15000,
		`Expected a patient row with PIZ ${piz}`,
	);
}

async function waitForProcessLoaded(driver) {
	await waitVisibleBySeleniumId(driver, SELENIUM_IDS.processFormStep, 15000);
	await findAliquotsField(driver);
}

async function openAliquotsAddForm(driver) {
	await openAliquotsMenu(driver);
	await clickVisibleBySeleniumId(driver, SELENIUM_IDS.aliquotsAddNewOption);
}

async function openAliquotsMenu(driver) {
	const field = await findAliquotsField(driver);
	await field.click();
	await waitVisible(driver, By.css('[role="listbox"]'), 10000);
}

async function findAliquotsField(driver) {
	const visibleField = await waitOptionalVisibleBySeleniumId(
		driver,
		SELENIUM_IDS.aliquotsFormField,
		1000,
	);
	if (visibleField) {
		return visibleField;
	}

	const stepButtons = await driver.findElements(
		bySeleniumId(SELENIUM_IDS.processFormStep),
	);

	for (let index = 0; index < stepButtons.length; index += 1) {
		const freshStepButtons = await driver.findElements(
			bySeleniumId(SELENIUM_IDS.processFormStep),
		);
		const stepButton = freshStepButtons[index];

		if (
			!stepButton ||
			!(await safeIsDisplayed(stepButton)) ||
			!(await safeIsEnabled(stepButton))
		) {
			continue;
		}

		await stepButton.click();

		const fieldOnStep = await waitOptionalVisibleBySeleniumId(
			driver,
			SELENIUM_IDS.aliquotsFormField,
			5000,
		);
		if (fieldOnStep) {
			return fieldOnStep;
		}
	}

	throw new Error(
		`Expected to find Aliquots field via ${selectorForSeleniumId(
			SELENIUM_IDS.aliquotsFormField,
		)}`,
	);
}

async function setFieldValueBySeleniumId(driver, seleniumId, value) {
	const field = await waitVisibleBySeleniumId(driver, seleniumId);
	await field.clear();
	await field.sendKeys(value);

	await driver.wait(
		async () => (await field.getAttribute("value")) === value,
		5000,
		`Expected field value to be ${value}`,
	);
}

async function waitForCreatedAliquotOption(driver, aliquotName) {
	return driver.wait(
		async () => {
			const options = await driver.findElements(
				bySeleniumId(SELENIUM_IDS.aliquotsChildOption),
			);

			for (const option of options) {
				if (
					(await safeIsDisplayed(option)) &&
					(await option.getText()).includes(aliquotName)
				) {
					return option;
				}
			}

			return false;
		},
		15000,
		`Expected aliquot option ${aliquotName} to be visible`,
	);
}

async function waitVisibleBySeleniumId(driver, seleniumId, timeout = 10000) {
	return waitVisible(driver, bySeleniumId(seleniumId), timeout);
}

async function waitOptionalVisibleBySeleniumId(driver, seleniumId, timeout = 1000) {
	try {
		return await waitVisibleBySeleniumId(driver, seleniumId, timeout);
	} catch {
		return null;
	}
}

async function clickVisibleBySeleniumId(driver, seleniumId) {
	return clickVisible(driver, bySeleniumId(seleniumId));
}

async function waitVisible(driver, locator, timeout = 10000) {
	const element = await driver.wait(until.elementLocated(locator), timeout);
	await driver.wait(until.elementIsVisible(element), timeout);
	return element;
}

async function clickVisible(driver, locator) {
	let lastError;

	for (let attempt = 0; attempt < 3; attempt += 1) {
		try {
			const element = await waitVisible(driver, locator, 10000);
			await element.click();
			return element;
		} catch (error) {
			lastError = error;
			await driver.sleep(250);
		}
	}

	throw lastError;
}

async function firstDisplayed(elements) {
	for (const element of elements) {
		if (await safeIsDisplayed(element)) {
			return element;
		}
	}
	return null;
}

async function safeIsDisplayed(element) {
	try {
		return await element.isDisplayed();
	} catch {
		return false;
	}
}

async function safeIsEnabled(element) {
	try {
		return await element.isEnabled();
	} catch {
		return false;
	}
}

function bySeleniumId(seleniumId) {
	return By.css(selectorForSeleniumId(seleniumId));
}

function selectorForSeleniumId(seleniumId) {
	return `[data-seleniumtestid="${seleniumId}"]`;
}
