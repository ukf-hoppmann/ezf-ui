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


import { AddCircle } from "@mui/icons-material";
import { Grid, MenuItem, Select, SelectChangeEvent } from "@mui/material";
import React from "react";
import { useTranslation } from "react-i18next";
import { v4 as uuidv4 } from 'uuid';
import logger from "../../../../../../General/Logging/logger";
import { IConfirmationModalInfo } from "../../../../../../Redux/Entities/ModalEntities";
import { IForm, IFormField } from "../../../../../../Redux/Entities/ProcessManagerEntities";
import { confirmationModalThunk } from "../../../../../../Redux/LoggingAndUserinteractions/ModalThunk";
import { useAppDispatch, useAppSelector } from "../../../../../../Redux/ReduxStore";
import { fetchChildFormBuilder, fetchFormBuilder, IFetchFormBuilder } from "../../../../../Basics/FunctionalElements/TemplateLoader";
import useRecursiveFormApi from "./RecursiveFormApi";
import { RecursiveFormView } from "./RecursiveFormChildView";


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

 interface IFieldProps {
    field: IFormField;
}
 


export default function FormRecursionField (props: IFieldProps) {

    const {field} = props
    const patManagerState = useAppSelector(state => state.patientManager)
    const curProcess = patManagerState.curProcess
    const dispatch = useAppDispatch()
    // const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
    const {recursiveFormApi, recursiveFormIdList} = useRecursiveFormApi()
    const { t } = useTranslation();
    

    const [selectedChildFormValueId, setSelectedChildFormValueId] = React.useState<string | undefined>(undefined)
    const seleniumId = `seleniumId-${field.field_type}-${field.field_name.replace(/\s/g, '-')}`;
    


    const checkForUnsavedChanges = async () => {

        // let curFormId: string | null = null

        let isPersisted = false

        if (recursiveFormIdList.length > 0) {
            const curFormId = recursiveFormIdList[recursiveFormIdList.length - 1]
            isPersisted = recursiveFormApi.isChildPersistedById(curFormId)
        } else {
            isPersisted = patManagerState.isFormPersisted
        }


        // const isChildPersisted = recursiveFormApi.isChildPersistedById(formId)
        if (!isPersisted) {

            const confirmationObject = {
                alertType: 'warning',
                modalHeader: t('modalChoices.unsavedChanges.modalHeader'),
                userMessage: t('modalChoices.unsavedChanges.userMessage'),
                cancelButtonText: t('modalChoices.unsavedChanges.cancelButtonText'),
                confirmButtonText: t('modalChoices.unsavedChanges.confirmButtonText'),
            } as IConfirmationModalInfo

            const result = await dispatch(confirmationModalThunk(confirmationObject))
            
            console.log("Modal result", result.buttonSelection);
            
            
            if (result.buttonSelection === false) {
                return false
            }
        }
        return true
    }




    const fetchEmptyTemplateForm = async (formId: string | undefined) => {
        if (!formId) return;

        const fetchParams: IFetchFormBuilder = {
            template: true,
            pid: curProcess?.process_value_id ?? '',
            fid: formId,
            includeInactives: false
        }

        await fetchFormBuilder(fetchParams, dispatch).then((result) => {
            if (result) {
                console.log(result)

                let newForm: IForm = structuredClone(result)
                
                newForm.child_form_value_id = uuidv4()
                
                // add the new form but set it as not persisted since it is a new unsaved form 
                recursiveFormApi.addForm(newForm, false) 
            } else {
                logger({action: "FormRecursionField - fetchEmptyTemplateForm", message: "No form returned from fetchFormBuilder when fetching empty template form for new child form entry. ID: " + formId, element: "FormRecursionField", logLevel: "error"})
            }
        })
    }




    // function to fetch the next form in the recursion and add it to the recursive form list
    const fetchNextForm = async (nextChildId: string) => {

        const nextChild = field.child_forms?.find((child) => child.child_form_value_id === nextChildId)
        nextChild ?? console.error("Selected child form not found in field's child forms list")
        setSelectedChildFormValueId(nextChild?.child_form_value_id)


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
                recursiveFormApi.addForm(result[0]) 
            } else {
                console.error("No form returned from fetchChildFormBuilder for the selected child form.")
            }
        })
    }


    const handleChange = async (selection: string) => {
        
        const isParentSaved = await checkForUnsavedChanges()
        if (selection === "No Selection") {
            setSelectedChildFormValueId(undefined)
        } else if (selection === "add-new") {
            if (!isParentSaved) return
            fetchEmptyTemplateForm(field.child_form_id ?? undefined)
        } else {
            if (!isParentSaved) return
            fetchNextForm(selection)
        }


    }

    // prepare button to open modal with recursive form on click
    return (
        <>
        
        {/* <>
            <Button
                sx={{minWidth: '200px'}}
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
                fetchNextForm={fetchNextForm}
                parentForm={recursiveFormApi.getCurrentForm()}
                curField={field}
                curProcess={curProcess}
            />
        </> */}



        <>
            <Select
                data-seleniumtestid={seleniumId}
                fullWidth
                label={field.field_label}
                value={selectedChildFormValueId ?? "No Selection"}

                onChange={(event: SelectChangeEvent) => {
                    handleChange(event.target.value)
                    // if (event.target.value === "No Selection") {
                    //     setSelectedChildFormValueId(undefined)
                    // } else if (event.target.value === "add-new") {
                    //     const canProceed = await checkForUnsavedChanges(formId)
                    //     if (!canProceed) return
                    //     fetchEmptyTemplateForm(field.child_form_id ?? undefined)
                    // } else {
                    //     fetchNextForm(event.target.value)
                    // }
                }}
            
            >
                {
                    [
                    <MenuItem key={'none'} value={'No Selection'} >
                        {t('builder.fieldTypes.form.emptyOption')}
                    </MenuItem>,

                    <MenuItem key={'add-new'} value={'add-new'} >
                        <Grid container sx={{alignItems: 'center'}} spacing={1}>
                            <Grid>
                                <AddCircle />
                            </Grid>
                            <Grid>
                                {t('builder.fieldTypes.form.addNewOption')}
                            </Grid>
                        </Grid>
                    </MenuItem>,

                    ...(field.child_forms?.map((childForm) => (
                        <MenuItem key={childForm.child_form_value_id} value={childForm.child_form_value_id}>
                            {childForm.form_label + " : " + childForm.child_form_value_id}
                        </MenuItem> 
                    ))) ?? [],




                    ]
                }
            </Select>
            
            {selectedChildFormValueId && selectedChildFormValueId !== "No Selection" && recursiveFormApi.getFormById(selectedChildFormValueId) ? (
                <RecursiveFormView
                    childFormValueId={selectedChildFormValueId}
                />
            ) : null}
            
        </>
        </>
    )

}




// interface IFormRecursionFieldProps {
//     anchorEl: HTMLElement | null
//     setAnchorEl: (el: HTMLElement | null) => void
//     formList: IForm[]
//     fetchNextForm:  (form: string) => Promise<void>
//     curField: IFormField | undefined
//     parentForm: IForm | null
//     curProcess: IProcess | null
// }

// function FormRecursionListPopover(props: IFormRecursionFieldProps) {
//     const { anchorEl, setAnchorEl, formList, fetchNextForm, curField, parentForm, curProcess } = props



//     const fetchNewChildTemplate = async () => {
        
//         console.log(curProcess);
//         console.log(curField);
//         console.log(parentForm);
        
//         if (!curField || !parentForm || !curProcess) return

//         // const fetchArgs: IFetchChildFormBuilder = {
//         //     template: true,
//         //     pid: curProcess.process_id,
//         //     fid: curField.child_forms && curField.child_forms.length > 0 ? curField.child_forms[0].form_id : '',
//         //     pfvid: parentForm.form_value_id,
//         //     cfvid: '' // no child form value id yet since this is a new form, backend should handle this case and generate a new id
//         // }


//         // fetchChildFormBuilder({
//         //     template: true,
//         //     pid: curProcess.process_id,
//         //     fid: curField.ch

//         // })
        

//     }






//     return (
//         <Popover
//             open={Boolean(anchorEl)}
//             anchorEl={anchorEl}
//             onClose={() => setAnchorEl(null)}
//             anchorOrigin={{
//                 vertical: 'bottom',
//                 horizontal: 'left'
//             }}
//         >

//             <p>
//                 ON CLICK THERE SHOUD BE A NEW CHILD VALUE BE CREATED
//             </p>
//             <p>
//                 The new child form should be fetched as empty template form and added to the recursive form list. The new child form should then be opened in the RecursiveFormView.
//             </p>
//             <p>
//                 So far for fetching some data is missing.
//                 - child form id only exists if there are already child form values availabe.
                
//             </p>

//             <Stack spacing={2}>
//                 <Button
//                     startIcon= {<AddCircle />}
//                     children={"New Entry"}
//                     onClick={() => fetchNewChildTemplate()}
//                 />
//                 {formList.map((form) => (
//                     <Button
//                         key={form.child_form_value_id}
//                         sx={{minWidth: '100px'}}
//                         onClick={async () =>{
//                             if (!form.child_form_value_id) {
//                                 logger({action: "FormRecursionField - FormRecursionListPopover - onClick", message: "Selected form does not have a child_form_value_id, cannot fetch next form in recursion.", element: "FormRecursionListPopover"})
//                                 return
//                             }
//                             await fetchNextForm(form.child_form_value_id)
//                             setAnchorEl(null)}
//                         }
//                         children={ form.form_label + " : " + form.child_form_value_id }
//                     />
//                 ))}
//             </Stack>
//         </Popover>

//     )
// }