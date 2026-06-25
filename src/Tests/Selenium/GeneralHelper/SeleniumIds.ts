

export function prepareSeleniumId (id: string): string {
    return '[data-seleniumtestid=' + id + ']'
}


export type SeleniumIdsTypes = typeof SeleniumIds
export const SeleniumIds = {

    // Patient overview based ids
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
        newProcessButton: "seleniumId-templateLoader-newProcessButton"
    },

    recursiveForm: {
        recursiveFormActions: "seleniumId-RecursiveFormActions",
        recursiveFormBackButton: "seleniumId-RecursiveFormBackButton",
        recursiveFormSaveButton: "seleniumId-RecursiveFormSaveButton",
        recursiveFormSavedIndicator: "seleniumId-RecursiveFormSavedIndicator",
        processFormStep: "seleniumId-process-form-step",

    }
}