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


import { Breadcrumbs, Button, Chip, Grid, MenuItem, Paper, Popover, Select, SelectChangeEvent, Stack } from "@mui/material";
import React, { useEffect } from "react";
import { usePostChildFormValuesMutation } from "../../../../../Redux/Api/PatientManager/PatientManagerApi";
import { setRecursiveFormList } from "../../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { IForm, IFormField } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { RootState, useAppDispatch, useAppSelector } from "../../../../../Redux/ReduxStore";
import { fetchChildFormBuilder } from "../../../../Basics/FunctionalElements/TemplateLoader";
import FormComponent from "../FormComponents/FormComponent";
import { UpdateFieldValueProps } from "./FlexibleTypeFields";


interface IFieldProps {
    field: IFormField;
    // updateFieldValue?: (props: UpdateFieldValueProps) => void;
    // persistField: (field: IFormField) => void;
}


// I BREAK
//     So far we created a list of child elementsLocated. This was needed in order to create the bread crups. 
//     Now each rec form should hold its own states. No more list is needed.



export default function FormRecursionField (props: IFieldProps) {

    const {field} = props
    const curProcess = useAppSelector(state => state.patientManager.curProcess)
    const dispatch = useAppDispatch()
    // const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
    const [_, recursiveFormApi] = useRecursiveFormApi()
    const [selectedChildFormId, setSelectedChildFormId] = React.useState<string | undefined>(undefined)
    const [selectedChildForm, setSelectedChildForm] = React.useState<IForm | null>(null)
    
    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;



    // function to fetch the next form in the recursion and add it to the recursive form list
    const fetchNextForm = async (nextChildId: string) => {

        const nextChild = field.child_forms?.find((child) => child.form_id === nextChildId)
        nextChild ?? console.error("Selected child form not found in field's child forms list")


        // check if all necessary ids are available to fetch the next form, if not return
        if (
            !nextChild?.form_id
            || !nextChild?.parent_form_value_id
            || !nextChild?.child_form_value_id
            || !curProcess?.process_value_id

        ) return
        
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
                recursiveFormApi.addForm(result[0]) 
            }
        })
    }

    useEffect(() => {
        console.log(selectedChildFormId);
        console.log(recursiveFormApi.getCurrentForm());
        
        
    }, [selectedChildFormId])


    // prepare button to open modal with recursive form on click
    return (
        <>
            <Select
                data-seleniumtestid={seleniumId}
                fullWidth
                label={field.field_label}
                value={selectedChildFormId ?? "No Selection"}

                onChange={(event: SelectChangeEvent) => {
                    setSelectedChildFormId(event.target.value)
                    if (event.target.value === "No Selection") {
                        console.log("Clearing recursive form list", selectedChildFormId);
                    }
                    fetchNextForm(event.target.value)
                }}
            
            >
                {
                    [...(field.child_forms?.map((childForm) => (
                        <MenuItem key={childForm.form_id} value={childForm.form_id}>
                            {childForm.form_label + " : " + childForm.form_id}
                        </MenuItem> 
                    ))) ?? [],
                    <MenuItem key={'none'} value={'No Selection'} >
                        No Selection
                    </MenuItem>
                    ]
                }
            </Select>
            
            
            {recursiveFormApi.getCurrentForm()?.form_id === selectedChildFormId
            ? <Paper>
                <RecursiveFormView 
                    recursionFormsList={recursiveFormApi.getCurrentForm() ? [recursiveFormApi.getCurrentForm() as IForm] : []} 
                    recursiveFormApi={recursiveFormApi}
                />
            </Paper>
            : null
            }



            {/* <Button
                variant="outlined"
                data-seleniumtestid={seleniumId}
                onClick={(event) => {
                    setAnchorEl(event.currentTarget)
                }}
                children={field.field_label}
            />

            <FormRecursionListPopover
                anchorEl={anchorEl}
                setAnchorEl={setAnchorEl}
                formList={field.child_forms ?? []}
                fetchNextForm={(nextChild: IForm) => fetchNextForm(nextChild.form_id)}
            /> */}
        </>
    )

}


interface IFormRecursionFieldProps {
    anchorEl: HTMLElement | null
    setAnchorEl: (el: HTMLElement | null) => void
    formList: IForm[]
    fetchNextForm: (nextChild: IForm) => void
}

function FormRecursionListPopover(props: IFormRecursionFieldProps) {
    const { anchorEl, setAnchorEl, formList, fetchNextForm } = props

    return (
        <Popover
            open={Boolean(anchorEl)}
            anchorEl={anchorEl}
            onClose={() => setAnchorEl(null)}
            anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left'
            }}
        >
            <Stack spacing={2}>

                {formList.map((form) => (
                    <Button
                        key={form.form_id}
                        children={ form.form_label }
                        onClick={() => {
                            fetchNextForm(form)
                            setAnchorEl(null)}
                        }
                    />
                ))}
            </Stack>
        </Popover>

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
    recursionFormsList: IForm[]
    recursiveFormApi: RecursiveFormApi

}

export function RecursiveFormView(props: IRecursionFieldViewProps) {
    const {recursionFormsList, recursiveFormApi} = props
    const [postChildFormValues] = usePostChildFormValuesMutation()
    const curProcess = useAppSelector(state => state.patientManager.curProcess)
    const curPatient = useAppSelector(state => state.patientManager.curPatient)








    const handleSave = () => {
        console.log("Saving form data: ", recursiveFormApi.getCurrentForm());


        if (curProcess && curPatient) {
            const postArgs = {
                isNew: false,
                processValueId: curProcess.process_value_id ?? null,
                patientId: curPatient.id,
                processId: curProcess.process_id ?? null,
                childForm: recursiveFormApi.getCurrentForm() as IForm
            }

            console.log("Posting Data: ", postArgs);
            


            postChildFormValues(postArgs).unwrap()
            .then((response: any) => {
                console.log("Form data saved successfully: ", response);
            })   
        
        }


    }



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
                updateFieldValue={recursiveFormApi.updateFieldValue}
                recursiveFormApi={recursiveFormApi}
            />

            <Grid 
                container 
                spacing={2}
                sx={{justifyContent: 'flex-end'}}
                aria-label="Recursive Form Actions"
            >
                
                <Grid
                children={
                    <Button
                        children="Close"
                        onClick={() => {
                            recursiveFormApi.clearAllForms()
                        }} 
                    />
                }
                />
                

                <Grid
                    sx={{ marginRight: 2 }}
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
                            onClick={() => { handleSave() }}  
                        />
                    }
                />
                
            </Grid>
        </Stack>
    )


}




export type RecursiveFormApi = {
    addForm: (form: IForm) => void
    removeForm: (formId: string) => void
    removeLastForm: () => void
    removeFormsFromIndex: (index: number) => void
    getCurrentForm: () => IForm | null
    clearAllForms: () => void
    updateFieldValue: (props: UpdateFieldValueProps) => void
}

export type UseRecursiveFormApiReturnType = [IForm[], RecursiveFormApi]


export const useRecursiveFormApi = (): UseRecursiveFormApiReturnType => {

     ////////////////////////////////////////////
    //////// Recursive form field logic ////////
    ////////////////////////////////////////////

    const recursiveFormList = useAppSelector((state: RootState) => state.patientManager.childFormList)
    const dispatch = useAppDispatch()

    const addForm = (form: IForm) => {
        dispatch(setRecursiveFormList([...recursiveFormList, form]))
    }
    const removeForm = (formId: string) => {
        dispatch(setRecursiveFormList(recursiveFormList.filter((form) => form.form_id !== formId)))
    }
    const removeLastForm = () => {
        dispatch(setRecursiveFormList(recursiveFormList.slice(0, -1)))
    }
    const removeFormsFromIndex = (index: number) => {
        dispatch(setRecursiveFormList(recursiveFormList.slice(0, index)))
    }
    const clearAllForms = () => {
        dispatch(setRecursiveFormList([]))
    }

    const updateCurrentForm = (updatedForm: IForm) => {
        const newList = recursiveFormList.map((form: IForm) => form.form_id === updatedForm.form_id ? updatedForm : form)
        dispatch(setRecursiveFormList(newList))
    }

    const getCurrentForm = (): IForm | null => {
        if (recursiveFormList.length > 0) {
            return recursiveFormList[recursiveFormList.length -1]
        } else {
            return null
        }
    }

    // this function updates the field value and persists the change by updateing the current child form in the recursive form list
    const updateFieldValue = (props: UpdateFieldValueProps) => {
        const { field, newValue } = props;
        
        let newField = { ...field, field_value: newValue }
        let newForm = structuredClone(getCurrentForm())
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
        removeLastForm,
        removeFormsFromIndex,
        getCurrentForm,
        clearAllForms,
        updateFieldValue,
    }

    return [recursiveFormList, recursiveFormApi]
}


