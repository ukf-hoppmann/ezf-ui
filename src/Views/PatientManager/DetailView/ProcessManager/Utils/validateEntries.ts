import { FieldOptionTypes, IFieldExtension, IFieldOption, IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"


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

    function setValidationResultFalse(field: IFormField) {
        validationResult.isValid = false
        validationResult.errorSet.add(field.field_label)
    }

    // check for regex validation
    if (hasRegexError(field)) {
        setValidationResultFalse(field)
    }

    // check if field is labeled as mandatory but has no entry
    if (hasRequiredError(field)){
        setValidationResultFalse(field)
    }

    // check if field has a clash with another field value if unique field value is chosen
    if (hasUniqueFieldValuesError(field)) {
        setValidationResultFalse(field)
    }

    return validationResult
}




// check if the current value is already in the list of uniqe field values if so return error
function hasUniqueFieldValuesError(field: IFormField): boolean{
    // console.log("Beginning", field);

    const isUniqueFieldValue = field.field_options?.some((option: IFieldOption) => option.option === FieldOptionTypes.UniqueFieldValue && option.active === true)
    if (!isUniqueFieldValue) return false

    // console.log("Extensions", field.field_extensions?.unique_field_values);
    // field.field_extensions?.unique_field_values?.forEach(entry => console.log(entry))
    
    // console.log("Field value: ", field.field_value);
    


    const isValueIncluded = field.field_extensions?.unique_field_values?.flat().includes(field.field_value) ?? false

    // console.log("Value included", isValueIncluded);
    

    return isValueIncluded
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