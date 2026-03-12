/**
 * FlexibleTypeField component dynamically renders different types of form fields
 * based on the `field_type` property of the provided `field` object. It supports
 * various field types such as "datetime", "date", "bool", "integer", "float", "enum",
 * "str", and "fieldList". The component also handles validation and updates the field
 * value using the `persistField` callback.
 *
 * @param props - The properties for the FlexibleTypeField component.
 * @param props.field - The field object containing metadata and value for rendering.
 * @param props.persistField - Callback function to persist the updated field value.
 * @param props.errorEntryList - List of error entries for validation purposes.
 * @param props.setErrorEntryList - Function to update the error entry list.
 *
 * @returns A JSX element representing the appropriate form field based on the field type.
 */

// import { Stack, TextField } from "@mui/material"
import { IFieldTypes, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { RecursiveFormApi } from "../FormComponents/FormStepperMainView"
import BoolField from "./BoolField"
import DateField from "./DateField"
import DateTimeField from "./DateTimeField"
import EnumField from "./EnumField"
import FloatField from "./FloatField"
import FormRecursionField from "./FormRecursionField"
import IntegerField from "./IntegerField"
import StringField from "./TextField"


interface FlexibleTypeFieldProps {
    field: IFormField
    persistField: (field: IFormField) => void
    updateFieldValue?: (props: UpdateFieldValueProps) => void
    recursiveFormApi?: RecursiveFormApi
}

export default function FlexibleTypeField(props: FlexibleTypeFieldProps) {

    const { field, persistField } = props
    const fieldValueUpdater = props.updateFieldValue || updateFieldValue


    // Don't show deactivated fields if they are returned
    if (field.active === false) return
    

    // this switch statement checks the field type and renders the appropriate field component
    // it also passes the field and persistField function to the component
    // if the field type is not recognized, it returns a message indicating that the field type
    const fieldType: IFieldTypes = field.field_type
    
    switch (fieldType) {
        
        case "datetime": {
            return(
                <DateTimeField 
                    field={field}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                    
                />
            )
        }
        case "date": {
            return (
                <DateField 
                    field={field}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )
        }
        case "bool": {
            return (
                <BoolField 
                    field={field}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )

        }
        case "integer": {
            return (
                <IntegerField 
                    field={field}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )
        }
        case "float": {
            return(
                <FloatField 
                    field={field}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )
        }
        case "enum": {
            return(
                <EnumField 
                    field={field}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )
        }
        case "str": {
            return(
                <StringField
                    field={field}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )
        }

        case 'form': {
            return (
                props.recursiveFormApi ?
                    <FormRecursionField 
                        field={field}
                        recursiveFormApi={props.recursiveFormApi}
                        // updateFieldValue={fieldValueUpdater}
                        // persistField={persistField}
                    />
                    : null
            )

        }
    }
}



// This function checks if the field is valid or not. It returns a string with the name of the field that is invalid.
export function validateField(field: IFormField): string {
    let errors = new Set<string>()

    // validate the field recursively if it is a fieldList
    if (field.field_type === 'fieldList' && field.field_list_values) {
        field.field_list_values.forEach((listField) => {
            const innerErrorField = validateField(listField)
            if (Boolean(innerErrorField)) {
                errors.add(innerErrorField)
            }
        })

    } else{
        // check for mandatory fields
        if (field.field_mandatory && field.field_value === '') {
            
            errors.add(field.field_label)
        }
        
        // check for regex restrictions
        if (field.field_regex_validation && !field.field_regex_validation.test(field.field_value as string)) {
            errors.add(field.field_label)
        }
    }
    return Array.from(errors).join(', ')
}




export interface UpdateFieldValueProps {
    field: IFormField
    newValue: string | boolean | number | Date | IFormField[] | null
    persistField: (field: IFormField) => void
}

function updateFieldValue(props: UpdateFieldValueProps) {
    const { field, newValue, persistField } = props;
    let newField = { ...field }

        // check if there are input restrictions as regex
        // if so do not take value upon violation
        // without restrictions store all data
        if (newValue === '' || newValue === null || newValue === undefined) {
            newField.field_value = null
        } else if (field.field_regex_restriction) {
            const isValidInput = newField.field_regex_restriction?.test(newValue.toString())
            if (isValidInput){
                newField.field_value = newValue
            }
        } else {
            newField.field_value = newValue
        }
        persistField(newField)
    }