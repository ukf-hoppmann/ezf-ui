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


import { Button } from "@mui/material";
import { IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { useAppDispatch, useAppSelector } from "../../../../../Redux/ReduxStore";
import { fetchFormBuilder } from "../../../../Basics/FunctionalElements/TemplateLoader";
import { RecursiveFormApi } from "../FormComponents/FormStepperMainView";
import FormComponent from "../FormComponents/FormComponent";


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
            console.log("Result: ", result);
            if (result && recursiveFormApi) {
                console.log("Adding Data");
                
                recursiveFormApi.addForm(result)
            }
        })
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




interface IRecursionFieldViewProps {
    recursionFormsList: IForm[]
    recursiveFormApi: RecursiveFormApi

}

export function RecursiveFormView(props: IRecursionFieldViewProps) {
    const {recursionFormsList, recursiveFormApi} = props

    return (
        <>
            <FormComponent 
                curForm={recursionFormsList[recursionFormsList.length - 1]} 
                recursiveFormApi={recursiveFormApi}
            />

            <Button 
                variant="outlined"
                children="Back"
                onClick={() => recursiveFormApi.removeLastForm()} 
            />
        </>
    )


}
