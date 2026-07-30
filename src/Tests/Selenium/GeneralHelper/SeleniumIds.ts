

/**
 * Formats a Selenium test ID into a CSS attribute selector for DOM queries.
 * @param id The test ID value
 * @returns CSS selector string like `[data-seleniumtestid="id"]`
 */
export function prepareSeleniumIdForTesting (id: string): string {
    return `[${SeleniumPrefix}="${id}"]`
}

/** Type-safe props object for applying Selenium test IDs to elements. */
export type SeleniumTestIdProps = Record<typeof SeleniumPrefix, string>

/**
 * Creates a props object with the Selenium test ID attribute.
 * @param id The test ID value
 * @returns Props object compatible with React/Vue component attributes
 */
export function prepareSeleniumIdProps(id: string): SeleniumTestIdProps {
    return { [SeleniumPrefix]: id } as SeleniumTestIdProps
}

/** HTML attribute name used for Selenium test IDs across the application. */
export const SeleniumPrefix = 'data-seleniumtestid'

export type SeleniumIdsTypes = typeof SeleniumIds

/**
 * Centralized registry of Selenium test IDs for all UI components.
 * Test IDs follow the pattern: `seleniumId-{type}-{component}` where type indicates the field type or element role.
 */
export const SeleniumIds = {

    /** IDs for patient information overview form */
    patientOverview: {
        firstName: "seleniumId-str-firstName",
        lastName: "seleniumId-str-lastName",
        dateOfBirth: "seleniumId-date-dob",
        sex: "seleniumId-enum-sex",
        piz: "seleniumId-str-piz",
        createNewPatientButton: "seleniumId-button-Create-New-Patient",
        saveButton: "seleniumId-PatientCoreDataViewSaveButton",
        cancelButton: "seleniumId-PatientCoreDataViewCancelButton"

    },

    
    // Process based Ids
    process: {
        headerPatientSearchField: "seleniumId-PatientSearchField",
        newProcessButton: "seleniumId-templateLoader-newProcessButton",
        rootFormSaveButton: "seleniumId-stepperButtons-saveButton",
        recusiveFormSaveButton: "seleniumId-RecursiveFormSaveButton",
        recursiveFormBackButton: "seleniumId-RecursiveFormBackButton",

    },

    organoidProcess: {
        rootFormFields: {
            freezoId: "seleniumId-str-Organoids|$|Freeze-Organoids|$|Freeze-O-Id",
            feezeDate: "seleniumId-date-Organoids|$|Freeze-Organoids|$|Freeze-Date",
            aliquotsRecusiveField: "seleniumId-form-Organoids|$|Freeze-Organoids|$|Aliquots"
        },

        aliquotsRecusiveFields: {
            aliquotsFilledForm: "seleniumId-form-Organoids|$|Freeze-Organoids|$|Aliquots-Option-Child-Form_AID_123 - 42",
            aliquotsAddNewOption: "seleniumId-form-Organoids|$|Freeze-Organoids|$|Aliquots-Option-Add-New-Form",
            aliquotIdField: "seleniumId-str-Organoids|$|Freeze-Organoids|$|Aliquots|$|Aliquots_child_form|$|Aliquot-Id",
            aliquotNumber: "seleniumId-float-Organoids|$|Freeze-Organoids|$|Aliquots|$|Aliquots_child_form|$|Number-of-Aliquots",
            passageFormField: "seleniumId-form-Organoids|$|Freeze-Organoids|$|Aliquots|$|Aliquots_child_form|$|Passage-Form",
        },

        passageFormFields: {
            noteField: "seleniumId-str-Organoids|$|Freeze-Organoids|$|Aliquots|$|Aliquots_child_form|$|Passage-Form|$|Passage-Form_child_form|$|Notes",
            howOftenField: "seleniumId-float-Organoids|$|Freeze-Organoids|$|Aliquots|$|Aliquots_child_form|$|Passage-Form|$|Passage-Form_child_form|$|How-often",
            toBeUsedBool: "seleniumId-bool-Organoids|$|Freeze-Organoids|$|Aliquots|$|Aliquots_child_form|$|To-be-used?"

        }

    }

}