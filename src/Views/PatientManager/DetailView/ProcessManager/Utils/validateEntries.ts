import { FieldOptionTypes, IFieldOption, IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"


export interface ValidationReturnType {
    isValid: boolean,
    errorSet: Set<string>
}



/**
 * This function checks if all fields in the form are valid. It returns a set with the names of the fields that are invalid.
 * @param form
 * @return ValidationReturnType
 */
export function validateForm(form: IForm): ValidationReturnType {

    let validationResult: ValidationReturnType = {
        isValid: true,
        errorSet: new Set()
    }

    form.form_fields?.map((curField: IFormField) => {
        const result = validateField(curField)
        if (!result.isValid) {
            validationResult.isValid = false
            result.errorSet.forEach((curError: string) => validationResult.errorSet.add(curError))
        }
    })

    return validationResult
}






// This function checks if the field is valid or not. It returns a string with the name of the field that is invalid.

/**
 * This function checks if the field is valid or not. It returns a string with the name of the field that is invalid.
 * @param field 
 * @returns ValidationReturnType
 */
export function validateField(field: IFormField): ValidationReturnType {

    let validationResult: ValidationReturnType = {
        isValid: true,
        errorSet: new Set()
    }

    // check for regex validation
    if (hasRegexError(field)) {
        validationResult.isValid = false
        validationResult.errorSet.add(field.field_label)
    }

    // check if field is labeled as mandatory but has no entry
    if (hasRequiredError(field)){
        validationResult.isValid = false
        validationResult.errorSet.add(field.field_label)
    }

    if (hasUniqueFieldValuesError(field)) {
        validationResult.isValid = false
        validationResult.errorSet.add(field.field_label)
    }




    return validationResult
}




// check if the current value is already in the list of uniqe field values if so return error
function hasUniqueFieldValuesError(field: IFormField) {

    if (field.field_extensions) console.log("Field: ", field.field_label);
    
    if (!field.field_extensions || !field.field_extensions?.unique_field_values) return false
    
    
    
    return (field.field_extensions.unique_field_values.includes(field.field_value))
}






function hasRegexError(field: IFormField): boolean {
    
    // check if there are regex validation criteria
    if (!field.field_regex_validation) return false

    // check if entry meets regex validation criteria
     return !(field.field_regex_validation.test(field.field_value as string))
}



function hasRequiredError(field: IFormField): boolean {

    const isRequired = (field.field_options?.some((option: IFieldOption) => option.option === FieldOptionTypes.RequiredField && option.active === true)) ?? false
    
    if (!isRequired) return false
    
    return (
        field.field_value === "" ||
        field.field_value === null ||
        field.field_value === undefined
    );
}