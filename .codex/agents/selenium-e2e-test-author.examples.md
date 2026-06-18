# Selenium E2E Golden Examples

## Source of Truth

Use these examples as the stable style reference for ezf-ui Selenium E2E tests.
They are intentionally curated and should be preferred over copying whole test
files. Current project files may still be read for APIs and context, but style
decisions should follow this document.

Primary source patterns:
- `src/Tests/Selenium/createNewPatient.spec.js`
- `src/Tests/Selenium/OverviewTests.ts`
- `src/Tests/Selenium/Components/SeleniumPatientOverview.ts`
- `src/Tests/Selenium/GeneralHelper/TestHelper.ts`

Do not use `src/Tests/Selenium/patientAliquots.spec.mjs` as a style reference.

## Browser Setup

Prefer shared setup through `TestHelper` when writing or modifying tests.

```ts
import { Browser, By, WebDriver } from "selenium-webdriver";
import type * as Mocha from "mocha";
import { TestHelper } from "./GeneralHelper/TestHelper.ts";

const browsersToTest: string[] = [Browser.FIREFOX];
const testHelper = new TestHelper();

browsersToTest.forEach(browser => {
    describe("createNewPatientTest", function() {
        this.timeout(60000);
        let driver: WebDriver;

        beforeEach(async function(this: Mocha.Context) {
            driver = await testHelper.prepareBrowser({ browser, headless: false });
            await driver.get("http://localhost:5173/Overview");
        });

        afterEach(async function() {
            testHelper.closeBrowser(driver);
        });
    });
});
```

If a test needs a different base URL, prefer extracting it as a shared test
parameter instead of scattering string literals across files.

## TestHelper Usage

Use `TestHelper` for shared browser setup, shared test data, date conversion,
constants, and selector constants when reuse is likely.

```ts
const testHelper = new TestHelper();
const testDataList = testHelper.getTestPatientData();
const testData = testDataList[0];
```

```ts
const browsersToTest: string[] = [Browser.FIREFOX];
```

```ts
if (filterCol === "date_of_birth") {
    filterSettings.filterValue = testHelper.dateToIso(filterSettings.filterValue);
}
```

Keep one-off values local. Extract only values that are repeated, meaningful, or
likely to be shared by more Selenium tests.

## Stable Selenium Selectors

Prefer exact `data-seleniumtestid` selectors for every element the test clicks,
types into, or asserts on.

```ts
await driver.findElement(
    By.css('[data-seleniumtestid="seleniumId-button-Create-New-Patient"]'),
).click();
```

```ts
await driver.findElement(
    By.css('[data-seleniumtestid="seleniumId-str-First-Name"]'),
).sendKeys(firstName);

await driver.findElement(
    By.css('[data-seleniumtestid="seleniumId-str-Last-Name"]'),
).sendKeys(lastName);

await driver.findElement(
    By.css('[data-seleniumtestid="seleniumId-date-Date-of-Birth"]'),
).sendKeys(dob);

await driver.findElement(
    By.css('[data-seleniumtestid="seleniumId-enum-Sex"]'),
).click();

await driver.findElement(
    By.css('[data-seleniumtestid="seleniumId-str-PIZ"]'),
).sendKeys(piz);

await driver.findElement(
    By.css('[data-seleniumtestid="seleniumId-PatientCoreDataViewSaveButton"]'),
).click();
```

Use `data-testid` only when no `data-seleniumtestid` exists and the specific
`data-testid` is already stable for that element.

## Patient Creation Flow

Repeated flows belong in a helper or page-style class. Keep the method named
after the user action and keep selectors stable.

```ts
export class SeleniumPatientOverview extends BasePage {
    public async creteNewPatient(
        firstName: string,
        lastName: string,
        dob: string,
        piz: string,
        sex: string,
    ): Promise<void> {
        await this.driver.findElement(
            By.css('[data-seleniumtestid="seleniumId-button-Create-New-Patient"]'),
        ).click();

        await this.driver.findElement(
            By.css('[data-seleniumtestid="seleniumId-str-First-Name"]'),
        ).sendKeys(firstName);

        await this.driver.findElement(
            By.css('[data-seleniumtestid="seleniumId-str-Last-Name"]'),
        ).sendKeys(lastName);

        const browserName = await this.driver
            .getCapabilities()
            .then(capabilities => capabilities.getBrowserName());
        if (browserName === "firefox") {
            dob = new TestHelper().dateToIso(dob);
        }

        await this.driver.findElement(
            By.css('[data-seleniumtestid="seleniumId-date-Date-of-Birth"]'),
        ).sendKeys(dob);

        await this.driver.findElement(
            By.css('[data-seleniumtestid="seleniumId-str-PIZ"]'),
        ).sendKeys(piz);

        await this.driver.findElement(
            By.css('[data-seleniumtestid="seleniumId-PatientCoreDataViewSaveButton"]'),
        ).click();
    }
}
```

If a step needs text or XPath because a menu option lacks a stable selector,
report the missing `data-seleniumtestid` instead of treating the fallback as a
preferred pattern.

## Table Filter Assertions

Table interactions may need AG Grid structure selectors, but keep them scoped
and reusable. Prefer helper methods for repeated filter flows.

```ts
const filterCol = "primary_hospital_id";
const filterPrefix = "patient-piz-";

const filteredRows = await patientOverview.filterTable(
    testDatum.piz,
    filterCol,
    filterPrefix,
);

const pizCell = await filteredRows[0].findElement(
    By.css(`[col-id="${filterCol}"]`),
);

assert.equal(
    await pizCell.getText(),
    testDatum.piz,
    "The PIZ value in the table does not match the expected value.",
);
```

```ts
const filterBtn = By.css(
    `.ag-header-cell[col-id="${filterCol}"] [data-ref="eFilterButton"]`,
);
await this.driver.wait(until.elementLocated(filterBtn), 10000);
await this.driver.findElement(filterBtn).click();

const applyBtn = By.css('[data-ref="applyFilterButton"]');
await this.driver.wait(until.elementLocated(applyBtn), 10000);
await this.driver.findElement(applyBtn).click();
```

If a table action can be made more stable with a project-level selenium id,
report the missing id and where to add it.

## Constants and Test Parameters

Use local constants for values that are only meaningful in one test.

```ts
const filterCol = "primary_hospital_id";
const filterPrefix = "patient-piz-";
```

Use `TestHelper` or a nearby Selenium helper for values reused by multiple
tests.

```ts
public getTestPatientData() {
    return [
        {
            firstName: "Karl",
            lastName: "Marx",
            dob: "05-05-1818",
            piz: "14031883",
            sex: "m",
        },
    ];
}
```

Selector constants are useful when an id is shared across tests, but they must
remain exact and stable. Do not encode broad prefix or suffix fallback selectors
as golden examples.

## Missing Selenium IDs

When a stable selenium id is missing, do not silently switch to a name, label,
visible text, MUI class, generated id, or long XPath. Report the gap.

Use this reporting shape:

```text
Missing selenium id:
- File/component: src/path/Component.tsx
- Element: Save button in the patient form
- Needed by test: create patient happy path
- Suggested id: data-seleniumtestid="seleniumId-PatientCoreDataViewSaveButton"
- Temporary selector used: none, test not implemented until id exists
```

If a temporary selector is unavoidable, keep it narrow and call it temporary in
the result.

## Anti-Patterns

Do not use these patterns for new tests when a stable selenium id can be added
or already exists.

```ts
await driver.findElement(By.css(".MuiButton-root")).click();
await driver.findElement(By.css(".MuiButton-root:nth-child(3)")).click();
await driver.findElement(By.id("cell-primary_hospital_id-193")).click();
await driver.findElement(By.xpath("//div[@id='root']/div/div/div[2]/div[2]"));
await driver.findElement(By.xpath("//li[contains(., 'unknown')]")).click();
```

Avoid broad fallback selectors as a preferred solution.

```ts
By.css('[data-seleniumtestid^="seleniumId-form-"][data-seleniumtestid$="Aliquots"]');
```

If broad fallback matching appears necessary, treat it as evidence that the UI
needs a stable exact `data-seleniumtestid`.
