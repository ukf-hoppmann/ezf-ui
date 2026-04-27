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


import { Box, Button, Grid, MenuItem, Paper, Select, SelectChangeEvent, Stack } from "@mui/material";
import React, { useEffect } from "react";
import { usePostChildFormValuesMutation } from "../../../../../Redux/Api/PatientManager/PatientManagerApi";
import { setRecursiveFormSet } from "../../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { RootState, useAppDispatch, useAppSelector } from "../../../../../Redux/ReduxStore";
import { fetchChildFormBuilder } from "../../../../Basics/FunctionalElements/TemplateLoader";
import FormComponent from "../FormComponents/FormComponent";
import { UpdateFieldValueProps } from "./FlexibleTypeFields";


interface IFieldProps {
    field: IFormField;
}


/****************************************
 *  Recursive Form Field Component
 ************************
 * 
 * This component renders a button for a recursive form field, allowing users to open a modal containing a nested form.
 * When the button is clicked, it fetches the child form associated with the selected option and displays it in a modal.
 * The component also manages the state of the selected child form and provides an API for updating field values within the recursive form.
 * 
 * Props:
 * - field: The form field object containing metadata about the field (type, value, etc.).
 * - persistField: Callback function to persist the updated field value.
 * 
 * State:
 * - selectedChildFormId: The ID of the currently selected child form to display in the modal.
 * 
 * Functions:
 * - fetchNextForm: Fetches the next child form based on the selected option and adds it to the recursive form list.
 * - updateFieldValue: Updates the value of a field within the current child form and   persists the change by updating the current child form in the recursive form list.
 * 
 * Returns:
 * - A JSX element that renders a Select component for choosing a child form and conditionally renders the RecursiveFormView component for the selected child form.
 * 
 * Note: The component relies on a Redux store to manage the state of the recursive forms and uses Material-UI components for styling.
 */

export default function FormRecursionField (props: IFieldProps) {

    const {field} = props
    const curProcess = useAppSelector(state => state.patientManager.curProcess)
    const dispatch = useAppDispatch()
    // const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
    const [_, recursiveFormApi] = useRecursiveFormApi()
    const [selectedChildFormId, setSelectedChildFormId] = React.useState<string | undefined>(undefined)
    
    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;



    // function to fetch the next form in the recursion and add it to the recursive form list
    const fetchNextForm = async (nextChildId: string) => {

        const nextChild = field.child_forms?.find((child) => child.child_form_value_id === nextChildId)
        nextChild ?? console.error("Selected child form not found in field's child forms list")
        setSelectedChildFormId(nextChild?.child_form_value_id)

        // check if all necessary ids are available to fetch the next form, if not return
        if (
            !nextChild?.form_id
            || !nextChild?.parent_form_value_id
            || !nextChild?.child_form_value_id
            || !curProcess?.process_value_id

        ) return
        
        console.log("HERE");
        

        // do the actual fetch for the next form and add it to the recursive form list if the fetch was successful
        await fetchChildFormBuilder({
            pid: curProcess.process_value_id,
            fid: nextChild.form_id,
            pfvid: nextChild.parent_form_value_id,
            cfvid: nextChild.child_form_value_id,
            template: false, 
            includeInactives: false
        }, dispatch)
        .then((result: IForm[] | undefined) => {
            if (result && result.length > 0) {
                // console.log("The winner is: ", result);
                console.log("WINNER");
                
                recursiveFormApi.addForm(result[0]) 
            } else {
                console.error("No form returned from fetchChildFormBuilder for the selected child form.")
            }
        })
    }

    // prepare button to open modal with recursive form on click
    return (
        <>
            <Select
                data-seleniumtestid={seleniumId}
                fullWidth
                label={field.field_label}
                value={selectedChildFormId ?? "No Selection"}

                onChange={(event: SelectChangeEvent) => {
                    // setSelectedChildFormId(event.target.value)
                    if (event.target.value === "No Selection") {
                        setSelectedChildFormId(undefined)
                        console.log("Clearing recursive form list", selectedChildFormId);
                    }
                    fetchNextForm(event.target.value)
                }}
            
            >
                {
                    [...(field.child_forms?.map((childForm) => (
                        <MenuItem key={childForm.child_form_value_id} value={childForm.child_form_value_id}>
                            {childForm.form_label + " : " + childForm.child_form_value_id}
                        </MenuItem> 
                    ))) ?? [],
                    <MenuItem key={'none'} value={'No Selection'} >
                        No Selection
                    </MenuItem>
                    ]
                }
            </Select>
            
            {selectedChildFormId && selectedChildFormId !== "No Selection" && recursiveFormApi.getCurrentForm(selectedChildFormId) ? (
                <RecursiveFormView 
                    childFormId={selectedChildFormId}
                />
            ) : null}
            
        </>
    )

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
    childFormId: string

}

export function RecursiveFormView({childFormId}: IRecursionFieldViewProps) {
    // const {recur, recursiveFormApi} = props
    const [postChildFormValues] = usePostChildFormValuesMutation()
    const curProcess = useAppSelector(state => state.patientManager.curProcess)
    const curPatient = useAppSelector(state => state.patientManager.curPatient)
    const [_, recursiveFormApi] = useRecursiveFormApi()
    







    const handleSave = async () => {
        // console.log("Saving form data: ", recursiveFormApi.getCurrentForm());
        const currentForm = recursiveFormApi.getCurrentForm(childFormId);

        if (!curProcess || !curPatient || !curProcess.process_id || !currentForm) {
            return;
        }

        const postArgs: Parameters<typeof postChildFormValues>[0] = {
            isNew: false,
            processValueId: curProcess.process_value_id ?? null,
            patientId: curPatient.id,
            processId: curProcess.process_id, // jetzt sicher string
            childForm: currentForm,           // jetzt sicher IForm
        };

        try {
            await postChildFormValues(postArgs).unwrap();
        } catch (error) {
            console.error("Save failed:", error);
        }
        
        // if (curProcess && curPatient && recursiveFormApi.getCurrentForm(childFormId)) {
        //     const postArgs = {
        //         isNew: false,
        //         processValueId: curProcess.process_value_id ?? null,
        //         patientId: curPatient.id,
        //         processId: curProcess.process_id ?? null,
        //         childForm: recursiveFormApi.getCurrentForm(childFormId)
        //     }

        //     console.log("Posting Data: ", postArgs);
            


        //     postChildFormValues(postArgs).unwrap()
        //     .then((response: any) => {
        //         console.log("Form data saved successfully: ", response);
        //     })
        
        // }


    }



    // prepare buttons for navigating the recursive form and saving or canceling changes
    return (
        <Box 
        sx={{border: 'red 0.5px dotted', margin: 2}}
        >
            <Stack spacing={2}>
                <Grid 
                    container 
                    spacing={2}
                    sx={{justifyContent: 'flex-end'}}
                    aria-label="Recursive Form Actions"
                >
                    <Grid size={'grow'} />
                    <Grid
                        children={
                            <Button 
                            children="Save" 
                            onClick={() => { handleSave() }}  
                            />
                        }
                    />
                    <Grid size={'grow'} />
                </Grid>

                <FormComponent 
                    curForm={recursiveFormApi.getCurrentForm(childFormId)} 
                    updateFieldValue={recursiveFormApi.updateFieldValue}
                    recursiveFormApi={recursiveFormApi}
                />

            </Stack>
        </Box>
    )


}




export type RecursiveFormApi = {
    addForm: (form: IForm) => void
    removeForm: (formId: string) => void
    getCurrentForm: (childFormId: string) => IForm | null
    clearAllForms: () => void
    updateFieldValue: (props: UpdateFieldValueProps) => void
}

export type UseRecursiveFormApiReturnType = [Record<string, IForm>, RecursiveFormApi]


export const useRecursiveFormApi = (): UseRecursiveFormApiReturnType => {

     ////////////////////////////////////////////
    //////// Recursive form field logic ////////
    ////////////////////////////////////////////

    // const recursiveFormList = useAppSelector((state: RootState) => state.patientManager.childFormList)
    const recursiveFormSet = useAppSelector((state: RootState) => state.patientManager.childFormMap)
    const dispatch = useAppDispatch()

    const setHasKey = (formId: string): boolean => {
        return formId in recursiveFormSet
    }


    const addForm = (form: IForm) => {
        if (form.child_form_value_id) dispatch(setRecursiveFormSet({...recursiveFormSet, [form.child_form_value_id]: form}))
    }
    const removeForm = (formId: string) => {
        var newSet = structuredClone(recursiveFormSet)
        delete newSet[formId]
        dispatch(setRecursiveFormSet(newSet))
    }
    
    const clearAllForms = () => {
        dispatch(setRecursiveFormSet({}))
    }

    const updateCurrentForm = (updatedForm: IForm) => {
        if (!setHasKey(updatedForm.form_id)) {
            console.error("Trying to update a form that is not in the recursive form set. Form ID: ", updatedForm.form_id)
            return
        }
        let newSet = structuredClone(recursiveFormSet)
        newSet[updatedForm.form_id] = updatedForm
        dispatch(setRecursiveFormSet(newSet))
    }

    const getCurrentForm = (formId: string): IForm | null => {
        if (setHasKey(formId)) {
            return recursiveFormSet[formId]
        } else {
            return null
        }
    }

    // this function updates the field value and persists the change by updateing the current child form in the recursive form list
    const updateFieldValue = (props: UpdateFieldValueProps) => {
        const { field, newValue, formId } = props;
        
        if (!formId) {
            console.error("Form ID is required to update field value in recursive form.")
            return
        }

        let newField = { ...field, field_value: newValue }
        let newForm = structuredClone(recursiveFormSet[formId])
        if (newForm) {
            newForm.form_fields = newForm.form_fields?.map((f) => f.field_id === newField.field_id ? newField : f)
            updateCurrentForm(newForm)
        }
    }
    


    // this api is a collection of fucntions needed to manage the recursive form state and actions, such as:
    // - adding a form to the recursive form list
    // - removing a form from the recursive form list
    // - getting the current form from the recursive form list
    // - clearing the entire recursive form list
    const recursiveFormApi: RecursiveFormApi = {
        addForm,
        removeForm,
        // removeLastForm,
        // removeFormsFromIndex,
        getCurrentForm,
        clearAllForms,
        updateFieldValue,
    }

    return [recursiveFormSet, recursiveFormApi]
}


