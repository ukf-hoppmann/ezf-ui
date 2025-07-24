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
import { IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import BoolField from "./BoolField"
import DateField from "./DateField"
import DateTimeField from "./DateTimeField"
import EnumField from "./EnumField"
import FloatField from "./FloatField"
import IntegerField from "./IntegerField"
import StringField from "./TextField"


interface FlexibleTypeFieldProps {
    field: IFormField
    persistField: (field: IFormField) => void
    // errorEntryList?: string[]
    // setErrorEntryList?: React.Dispatch<React.SetStateAction<string[]>>
    updateFieldValue?: (props: UpdateFieldValueProps) => void
}

export default function FlexibleTypeField(props: FlexibleTypeFieldProps) {

    const { field, persistField } = props
    const fieldValueUpdater = props.updateFieldValue || updateFieldValue

    // const updateFieldValue = (field: IFormField, newValue: string | boolean | number | Date | IFormField[] | null) => {
    //     const newField = { ...field }

    //     // check if there are input restrictions as regex
    //     // if so do not take value upon violation
    //     // without restrictions store all data
    //     if (newValue == '' || newValue === null || newValue === undefined) {
    //         newField.field_value = null
    //     } else if (field.field_regex_restriction) {
    //         const isValidInput = newField.field_regex_restriction?.test(newValue.toString())
    //         if (isValidInput){
    //             newField.field_value = newValue
    //         }
    //     } else {
    //         newField.field_value = newValue
    //     }
    //     persistField(newField)
    // }



    switch (field.field_type) {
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


        // // The fieldlist generates a list of FlexibleTypeFields 
        // case "fieldList": {

        //     const handleInnerChange = (innerField: IFormField) => {
        //         const updatedFieldList = field.field_list_values?.map((listField) => {
        //             return listField.field_id === innerField.field_id ? innerField : listField;
        //         })
        //         field.field_list_values = updatedFieldList;
        //         persistField(field);
        //     }


        //     // // This section handles adding a new field to the list of fields
        //     // const handleAddNewField = (newField: IFormField) => {

        //     //     let persist = true
        //     //     // check if type and name is set
        //     //     if (!newField.field_type ) {
        //     //         const errorText = "Choose a field type."
        //     //         dispatch(setAlertMessage({alertText: errorText, alertType: "error"}))
        //     //         persist = false
        //     //     }

        //     //     if (!newField.field_label) {
        //     //         const errorText = "Field name must be set"
        //     //         dispatch(setAlertMessage({alertText: errorText, alertType: "error"}))
        //     //         persist = false
        //     //     }
        //     //     const fieldExists = field.field_list_values?.find((curField) => curField.field_label === newField.field_label)
        //     //     if (fieldExists){
        //     //         const errorText = newField.field_label + " already exists. Choose a different name"
        //     //         dispatch(setAlertMessage({alertText: errorText, alertType: "error"}))
        //     //         persist = false
        //     //     }

        //     //     if (persist) {
        //     //         field.field_list_values?.push(newField)
        //     //         persistField(field)
        //     //     }
        //     // }

        //     return (
        //         <>
        //             <Stack spacing={1}>
        //                 <TextField variant="standard" label={field.field_label} disabled />
        //                 {field.field_list_values?.map(listField => (
        //                     <FlexibleTypeField 
        //                             key={listField.field_id}
        //                             errorEntryList={errorEntryList} 
        //                             field={listField} 
        //                             persistField={handleInnerChange}
        //                             setErrorEntryList={setErrorEntryList} 
        //                     />
        //                 ))}
                    

        //                 {/* <AddNewField 
        //                         isOpen={isOpen}
        //                         setOpen={setOpen}
        //                         handleAddNewField={handleAddNewField}
        //                         choiceList={field.enum_values ?? []}
        //                 /> */}
                    
        //             </Stack>
        //         </>
        //     )
        // }

        default:
            return (
                <h3>The field {field.field_type} could not be mapped.</h3>
            )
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
        if (newValue == '' || newValue === null || newValue === undefined) {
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