import assert from "assert";
import { Builder, Browser, By, until } from "selenium-webdriver";
import * as firefox from "selenium-webdriver/firefox.js";



const BASE_URL = process.env.EZF_UI_BASE_URL ?? "http://localhost:5173";
const PATIENT_PIZ = "30116626";
const ALIQUOTS_SELECTOR =
	'[data-seleniumtestid="seleniumId-form-Aliquots"], [data-seleniumtestid^="seleniumId-form-"][data-seleniumtestid$="Aliquots"]';

describe("Patient aliquots", function () {
	this.timeout(90000);

	let driver;

	beforeEach(async function () {
		driver = await testHelper.prepareBrowser({browser, headless: false})
		const options = new firefox.Options();
		options.addArguments("--headless");
		options.addArguments("--width=1720");
		options.addArguments("--height=1410");

		driver = await new Builder()
			.forBrowser(Browser.FIREFOX)
			.setFirefoxOptions(options)
			.build();

		await driver.manage().setTimeouts({
			implicit: 0,
			pageLoad: 30000,
			script: 30000,
		});
	});

	afterEach(async function () {
		if (driver) {
			await driver.quit();
		}
	});

	it("adds a new aliquot entry for PIZ 30116626", async function () {
		const randomSuffix = Math.random().toString(36).slice(2, 8);
		const aliquotName = `e2e-aliquot-${Date.now()}-${randomSuffix}`;
		const aliquotCount = Math.floor(Math.random() * 101);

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
		await waitVisible(
			driver,
			By.css('[aria-label="Recursive Form Actions"]'),
			10000,
		);

		await setFieldValue(
			driver,
			{
				seleniumIds: [
					"seleniumId-str-Aliquot-Id",
					"seleniumId-str-Aliquot-ID",
					"seleniumId-str-Aliquot-id",
				],
				labels: ["Aliquot Id", "Aliquot ID", "Aliquot id"],
			},
			aliquotName,
		);

		await setFieldValue(
			driver,
			{
				seleniumIds: ["seleniumId-integer-Number-of-Aliquots"],
				labels: ["Number of Aliquots"],
			},
			String(aliquotCount),
		);

		await clickRecursiveAction(driver, ["Save", "Speichern"]);
		await waitRecursiveFormSaved(driver);
		await clickRecursiveAction(driver, ["Back", "Zur\u00fcck"]);

		await driver.wait(
			async () =>
				(await driver.findElements(
					By.css('[aria-label="Recursive Form Actions"]'),
				)).length === 0,
			10000,
			"Expected recursive aliquot form to close after Back",
		);

		await openAliquotsMenu(driver);
		const createdAliquotOption = await waitVisible(
			driver,
			By.xpath(
				`//li[contains(normalize-space(.), ${xpathLiteral(
					aliquotName,
				)})]`,
			),
			15000,
		);

		assert(
			await createdAliquotOption.isDisplayed(),
			`Expected ${aliquotName} to be visible under Aliquots`,
		);
	});
});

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
					const cell = await row.findElement(
						By.css(`[col-id="${colId}"]`),
					);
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
	await waitVisible(
		driver,
		By.css('[aria-label="Process Manager Main View"]'),
		15000,
	);
	await waitVisible(driver, By.css('[aria-label="Process List"]'), 15000);
	await waitVisible(driver, By.css('[aria-label="Process Forms"]'), 15000);
	await waitVisible(driver, By.css('[aria-label="Form Fields"]'), 15000);

	await driver.wait(
		async () => {
			const buttons = await driver.findElements(
				By.css('[aria-label="Process List"] button'),
			);
			const visibleButtons = await Promise.all(
				buttons.map((button) => safeIsDisplayed(button)),
			);
			return visibleButtons.filter(Boolean).length > 1;
		},
		15000,
		"Expected at least one existing process to be loaded for the patient",
	);

	await findAliquotsField(driver);
}

async function openAliquotsAddForm(driver) {
	await openAliquotsMenu(driver);

	const addNewOption = await waitVisible(
		driver,
		By.xpath(
			"//li[contains(normalize-space(.), 'Add New Form') or contains(normalize-space(.), 'Neues Formular hinzuf\u00fcgen')]",
		),
		10000,
	);

	await addNewOption.click();
}

async function openAliquotsMenu(driver) {
	const field = await findAliquotsField(driver);
	const clickableField = await getClickableFieldElement(field);
	await clickableField.click();
	await waitVisible(driver, By.css('[role="listbox"]'), 10000);
}

async function findAliquotsField(driver) {
	const field = await findPresent(driver, By.css(ALIQUOTS_SELECTOR));
	if (field) {
		return field;
	}

	const initialSteps = await driver.findElements(
		By.css('[aria-label="Process Forms"] .MuiStepButton-root'),
	);

	for (let index = 0; index < initialSteps.length; index += 1) {
		const stepButtons = await driver.findElements(
			By.css('[aria-label="Process Forms"] .MuiStepButton-root'),
		);
		const stepButton = stepButtons[index];

		if (
			!stepButton ||
			!(await safeIsDisplayed(stepButton)) ||
			!(await safeIsEnabled(stepButton))
		) {
			continue;
		}

		await stepButton.click();

		const fieldOnStep = await waitOptionalPresent(
			driver,
			By.css(ALIQUOTS_SELECTOR),
			5000,
		);
		if (fieldOnStep) {
			return fieldOnStep;
		}
	}

	throw new Error(
		`Expected to find Aliquots field via ${ALIQUOTS_SELECTOR}`,
	);
}

async function getClickableFieldElement(field) {
	const comboboxes = await field.findElements(
		By.xpath(
			"./ancestor::*[contains(@class, 'MuiFormControl-root') or contains(@class, 'MuiTextField-root')][1]//*[@role='combobox']",
		),
	);
	const visibleCombobox = await firstDisplayed(comboboxes);

	return visibleCombobox ?? field;
}

async function setFieldValue(driver, fieldTarget, value) {
	const field = await findField(driver, fieldTarget);
	await field.clear();
	await field.sendKeys(value);

	await driver.wait(
		async () => (await field.getAttribute("value")) === value,
		5000,
		`Expected field value to be ${value}`,
	);
}

async function findField(driver, { seleniumIds, labels }) {
	for (const seleniumId of seleniumIds) {
		const field = await findFieldBySeleniumId(driver, seleniumId);
		if (field) {
			return field;
		}
	}

	for (const label of labels) {
		const field = await findDisplayed(
			driver,
			By.xpath(
				`(//label[contains(normalize-space(.), ${xpathLiteral(
					label,
				)})]/following::*[self::input or self::textarea][1])[1]`,
			),
		);
		if (field) {
			return field;
		}
	}

	throw new Error(
		`Expected to find field by selenium ids ${seleniumIds.join(
			", ",
		)} or labels ${labels.join(", ")}`,
	);
}

async function findFieldBySeleniumId(driver, seleniumId) {
	const exactField = await findDisplayed(
		driver,
		By.css(`[data-seleniumtestid="${seleniumId}"]`),
	);
	if (exactField) {
		return exactField;
	}

	const idParts = seleniumId.match(/^(seleniumId-[^-]+-)(.+)$/);
	if (!idParts) {
		return null;
	}

	const [, typePrefix, fieldNameSuffix] = idParts;
	return findDisplayed(
		driver,
		By.css(
			`[data-seleniumtestid^="${typePrefix}"][data-seleniumtestid$="${fieldNameSuffix}"]`,
		),
	);
}

async function clickRecursiveAction(driver, labels) {
	const actions = await waitVisible(
		driver,
		By.css('[aria-label="Recursive Form Actions"]'),
		10000,
	);
	const button = await actions.findElement(
		By.xpath(
			`.//button[${labels
				.map((label) => `normalize-space(.) = ${xpathLiteral(label)}`)
				.join(" or ")}]`,
		),
	);

	await button.click();
}

async function waitRecursiveFormSaved(driver) {
	await driver.wait(
		async () =>
			(await driver.findElements(
				By.css(
					'[aria-label="Recursive Form Breadcrumbs"] [data-testid="CheckCircleIcon"]',
				),
			)).length > 0,
		15000,
		"Expected recursive form breadcrumb to show a saved state",
	);
}

async function waitVisible(driver, locator, timeout = 10000) {
	const element = await driver.wait(until.elementLocated(locator), timeout);
	await driver.wait(until.elementIsVisible(element), timeout);
	return element;
}

async function waitOptionalPresent(driver, locator, timeout = 1000) {
	try {
		return await driver.wait(until.elementLocated(locator), timeout);
	} catch {
		return null;
	}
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

async function findDisplayed(driver, locator) {
	const elements = await driver.findElements(locator);
	return firstDisplayed(elements);
}

async function findPresent(driver, locator) {
	const elements = await driver.findElements(locator);
	return elements[0] ?? null;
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

function xpathLiteral(value) {
	if (!value.includes("'")) {
		return `'${value}'`;
	}

	if (!value.includes('"')) {
		return `"${value}"`;
	}

	return `concat(${value
		.split("'")
		.map((part) => `'${part}'`)
		.join(`, "'", `)})`;
}
