/**
 * Renders a button for a recursive form field, allowing users to open a modal containing a nested form.
 *
 * @component
 * @param {IFieldProps} props - The properties for the field component.
 * @param {IFormField} props.field - The form field to render.
 * @param {(field: IFormField) => void} props.persistField - Callback to persist the field value.
 * @returns {JSX.Element} The rendered button for the recursive form field.
 */

/**
 * Opens a confirmation modal containing a nested form component.
 *
 * @async
 * @param {string} formId - The ID of the form to fetch and display.
 * @param {string} curProcessId - The current process ID.
 * @param {AppDispatch} dispatch - The Redux dispatch function.
 * @returns {Promise<void>} Resolves when the modal is opened.
 */


import { Breadcrumbs, Button, Chip, Grid, Stack } from "@mui/material";
import { IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { useAppDispatch, useAppSelector } from "../../../../../Redux/ReduxStore";
import { fetchFormBuilder } from "../../../../Basics/FunctionalElements/TemplateLoader";
import FormComponent from "../FormComponents/FormComponent";
import { RecursiveFormApi } from "../FormComponents/FormStepperMainView";


interface IFieldProps {
  field: IFormField;
  recursiveFormApi: RecursiveFormApi;
//   updateFieldValue: (props: UpdateFieldValueProps) => void;
//   persistField: (field: IFormField) => void;
//   persistForm: () => void;
}



export default function(props: IFieldProps) {

    const {field, recursiveFormApi} = props
    const curProcess = useAppSelector(state => state.patientManager.curProcess)
    const dispatch = useAppDispatch()

    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;

    const recursiveFormId = field.field_options?.[0]?.option ?? undefined
    

    const fetchNextForm = async () => {
        if (!recursiveFormId || !curProcess?.process_value_id) return
        
        fetchFormBuilder({
            template: false,
            pid: curProcess.process_value_id,
            fid: recursiveFormId,
            includeInactives: false
        }, dispatch).then(result => {
            if (result && recursiveFormApi) {
                recursiveFormApi.addForm(result)
            }
        })

        console.log(recursiveFormApi.getCurrentForm());
        

    }
    





    // prepare button to open modal with recursive form on click
    return (
        <>
            <Button
                variant="outlined"
                data-seleniumtestid={seleniumId}
                onClick={() => {
                    fetchNextForm()
                }}
            >
                {field.field_label} 
            </Button>

        </>
    )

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










/**
 * This component renders a view for a recursive form, allowing users to navigate through nested forms using breadcrumbs and providing options to save, go back, or close the form.
 *
 * @component
 * @param {IRecursionFieldViewProps} props - The properties for the recursive form view.
 * @param {IForm[]} props.recursionFormsList - The list of forms in the recursive form hierarchy.
 * @param {RecursiveFormApi} props.recursiveFormApi - The API for managing the recursive form state.
 * @returns {JSX.Element} The rendered view for the recursive form.
 */

interface IRecursionFieldViewProps {
    recursionFormsList: IForm[]
    recursiveFormApi: RecursiveFormApi

}

export function RecursiveFormView(props: IRecursionFieldViewProps) {
    const {recursionFormsList, recursiveFormApi} = props

    // prepare buttons for navigating the recursive form and saving or canceling changes
    return (
        <Stack spacing={2}>
            <Breadcrumbs aria-label="Recursive Form Breadcrumbs">
                {recursionFormsList.map((form, index) => (
                    <Chip 
                        key={form.form_id}
                        label={index + 1}
                        onClick={() => {
                            // remove all forms after the clicked one
                            recursiveFormApi.removeFormsFromIndex(index + 1)
                        }}
                    />
                ))}
            </Breadcrumbs>

            <FormComponent 
                curForm={recursionFormsList[recursionFormsList.length - 1]} 
                recursiveFormApi={recursiveFormApi}
            />

            <Grid container spacing={2} justifyContent="flex-end" aria-label="Recursive Form Actions">
                
                <Grid
                children={
                    <Button
                        children="Close"
                        onClick={() => recursiveFormApi.clearAllForms()} 
                    />
                }
                />

                <Grid
                    marginRight={2}
                    children={
                        <Button 
                            // variant="outlined"
                            children="Cancel"
                            onClick={() => recursiveFormApi.removeLastForm()} 
                        />
                    }
                />

                <Grid size={'grow'} />

                <Grid
                    children={
                        <Button 
                            children="Save" 
                            onClick={() => {}}    
                        />
                    }
                />
                
            </Grid>
        </Stack>
    )


}
