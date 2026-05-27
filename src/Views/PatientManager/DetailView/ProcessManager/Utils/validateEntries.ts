import { IFieldOption, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"







export function validateForm() {
    
}







// This function checks if the field is valid or not. It returns a string with the name of the field that is invalid.
export interface ValidationReturnType {
    isValid: boolean,
    errorSet: Set<string>
}
export function validateField(field: IFormField): ValidationReturnType {

    let validationResult: ValidationReturnType = {
        isValid: true,
        errorSet: new Set()
    }

    // check for regex validation
    if (checkRegexValidation(field)) {
        validationResult.isValid = false
        validationResult.errorSet.add(field.field_label)
    }

    // check if field is labeled as mandatory but has no entry
    if (hasRequiredError(field)){
        validationResult.isValid = false
        validationResult.errorSet.add(field.field_label)
    }



    return validationResult
}






function checkRegexValidation(field: IFormField): boolean {
    // check if there are regex validation criteria
    if (!field.field_regex_validation) return true

    // check if entry meets regex validation criteria
    const isValid = (field.field_regex_validation.test(field.field_value as string))
    
    return isValid
}



function hasRequiredError(field: IFormField): boolean {

    const isRequired = (field.field_options?.some((option: IFieldOption) => option.option === 'requiredField' && option.value === "true")) ?? false
    
    if (!isRequired) return false
    
    return (
        field.field_value === "" ||
        field.field_value === null ||
        field.field_value === undefined
    );

    return (
        field.field_value !== "" &&
        field.field_value !== null &&
        field.field_value !== undefined
    )
    
}