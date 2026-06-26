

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

    
    // Aliquot based Ids
    aliquots: {
        aliquotsFormField: "seleniumId-form-Aliquots",
        
        aliquotsAddNewOption: "seleniumId-form-Aliquots-Option-Add-New-Form",
        aliquotsChildOption: "seleniumId-form-Aliquots-Option-Child-Form",
        aliquotIdFormField: "seleniumId-str-Aliquot-Id",
        aliquotCountFormField: "seleniumId-integer-Number-of-Aliquots",
    },


    // Process based Ids
    process: {
        headerPatientSearchField: "seleniumId-PatientSearchField",
        newProcessButton: "seleniumId-templateLoader-newProcessButton",
        rootFormSaveButton: "seleniumId-stepperButtons-saveButton",

    },

    organoidProcess: {
        rootFormFields: {
            freezoId: "seleniumId-str-Organoids|$|Freeze-Organoids|$|Freeze-O-Id",
            feezeDate: "seleniumId-date-Organoids|$|Freeze-Organoids|$|Freeze-Date",
            aliquotsRecusiveField: {
                id: ""
            }

        },
        recursiveFormActions: "seleniumId-RecursiveFormActions",
        recursiveFormBackButton: "seleniumId-RecursiveFormBackButton",
        recursiveFormSaveButton: "seleniumId-RecursiveFormSaveButton",
        recursiveFormSavedIndicator: "seleniumId-RecursiveFormSavedIndicator",
        processFormStep: "seleniumId-process-form-step",
    
    }

}