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
import { FieldTypes, IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import BoolField from "./BoolField"
import DateField from "./DateField"
import DateTimeField from "./DateTimeField"
import EnumField from "./EnumField"
import FloatField from "./FloatField"
import IntegerField from "./IntegerField"
import FormRecursionField from "./RecursiveForms/FormRecursionField"
import { UseRecursiveFormApiReturnType } from "./RecursiveForms/RecursiveFormApi"
import StringField from "./TextField"


interface FlexibleTypeFieldProps {
    field: IFormField
    parentForm: IForm | null
    persistField: (field: IFormField, setIsPersisted: boolean) => void
    updateFieldValue?: (props: UpdateFieldValueProps) => void
    recursiveFormController: UseRecursiveFormApiReturnType
}

export function FlexibleTypeField(props: FlexibleTypeFieldProps) {

    const { field, parentForm, persistField } = props
    const fieldValueUpdater = props.updateFieldValue || updateFieldValue


    // Don't show deactivated fields if they are returned
    if (field.active === false) return


    // this switch statement checks the field type and renders the appropriate field component
    // it also passes the field and persistField function to the component
    // if the field type is not recognized, it returns a message indicating that the field type
    const fieldType: FieldTypes = field.field_type
    
    switch (fieldType) {
        
        case FieldTypes.DateTime: {
            return(
                <DateTimeField 
                    field={field}
                    parentForm={parentForm}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )
        }
        case FieldTypes.Date: {
            return (
                <DateField 
                    field={field}
                    parentForm={parentForm}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )
        }
        case FieldTypes.Bool: {
            return (
                <BoolField 
                    field={field}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )

        }
        case FieldTypes.Integer: {
            return (
                <IntegerField
                    field={field}
                    parentForm={parentForm}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )
        }
        case FieldTypes.Float: {
            return(
                <FloatField 
                    field={field}
                    parentForm={parentForm}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )
        }
        case FieldTypes.Enum: {
            return(
                <EnumField 
                    field={field}
                    parentForm={parentForm}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )
        }
        case FieldTypes.String: {
            return(
                <StringField
                    field={field}
                    parentForm={parentForm}
                    updateFieldValue={fieldValueUpdater}
                    persistField={persistField}
                />
            )
        }

        case FieldTypes.Form: {
            return (
                <FormRecursionField
                    field={field}
                    recursiveFormController={props.recursiveFormController}
                />
            )

        }
    }
}



export interface UpdateFieldValueProps {
    field: IFormField
    newValue: string | boolean | number | Date | IFormField[] | null
    persistField: (field: IFormField, setIsPersisted: boolean) => void | null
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
        persistField(newField, true)
}
