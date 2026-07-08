/**
 * Renders a list of form fields for a given form using Material-UI Grid layout.
 * Each field is rendered as a `FlexibleTypeField` component.
 *
 * @param props - The properties for the FormFields component.
 * @param props.curForm - The current form object containing form fields to display.
 * @param props.persistField - Optional callback to persist a field change. Defaults to dispatching `setFormField`.
 * @param props.updateFieldValue - Optional callback to update the value of a field.
 *
 * @returns A React component displaying the form fields in a grid.
 */
import { Grid } from "@mui/material"
import { IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities"
import { setFormField } from "../../../../../Redux/Api/PatientManager/PatientManagerSlice"
import { useAppDispatch } from "../../../../../Redux/ReduxStore"
import { FlexibleTypeField, UpdateFieldValueProps } from "../FieldComponents/FlexibleTypeFields"
import { UseRecursiveFormApiReturnType } from "../FieldComponents/RecursiveForms/RecursiveFormApi"



interface IFormComponentProps {
    curForm: IForm | null
    persistField: ((newField: IFormField, setIsPersisted: boolean) => void) | null
    updateFieldValue: ((props: UpdateFieldValueProps) => void) | null
    recursiveFormController: UseRecursiveFormApiReturnType
}


export function FormComponent (props: IFormComponentProps) {
    
    const dispatch = useAppDispatch()
    const defaultPersistField = (newField: IFormField, setIsPersisted: boolean) => {
        dispatch(setFormField({
            form: newField,
            isFormPersisted: !setIsPersisted
        }))
    }

    const persistField = props.persistField || defaultPersistField

    return (
        <Grid container spacing={2} aria-label="Form Fields">
            {props.curForm?.form_fields?.map((curField) => (
               <Grid 
                size={12} 
                key={curField.field_id}
            >
                    <FlexibleTypeField
                        parentForm={props.curForm!}
                        field={curField}
                        persistField={persistField}
                        {...(props.updateFieldValue ? { updateFieldValue: props.updateFieldValue } : {})}
                        recursiveFormController={props.recursiveFormController}
                    />
               </Grid>
            ))}
        </Grid>
    )
}