

import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { Grid, Paper } from "@mui/material";
import { useEffect, useState } from "react";
import { v4 as uuidv4 } from 'uuid';
import logger from "../../General/Logging/logger";
import { createNewForm, createNewProcess, IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { BaseOutlet, MultiOutletProvider, useBaseOutlet } from "../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider";
import { addNewField, ProcessEditorContext, reactivateField, sortAndReassignForms } from "./ProcessBuilderUtils";
import ProcessEditor from "./ProcessEditor/ProcessEditorMainView";
import ProcessPreviewMainView from "./ProcessPreview/ProcessPreviewMainView";
import RemovedElementsView from "./RemovedElements/RemovedElementsMainView";
import SelectionPanel from "./SelectionPanel/SelectionPanel";
import { ProcessBuilderProvider, useCurFormContext, useProcessTemplateContext } from "./ProcessBuilderContext";


/**
 * Initializes a new process instance with a single empty form.
 *
 * - Creates a new process template.
 * - Adds one form to the process, assigning its position and a unique name.
 *
 * @returns {IProcess} The newly initialized process object.
 */
export function initProcess(): IProcess {
    // Create a new process template with an empty form
    let process = createNewProcess();
    process.forms = [createNewForm()];
    process.forms.forEach((form, idx) => {
        form.form_position = idx;
        form.form_name = uuidv4()
    });
    return process;
}



// this is a wrapper needed to add the MultiOutletProvider to the ProcessBuilderMainView
export default function ProcessBuilderMainView() {
    return (
        <ProcessBuilderProvider>
            <MultiOutletProvider>
                <ProcessBuilderMainViewElement />
            </MultiOutletProvider>
        </ProcessBuilderProvider>
    )
}





// The main view component for the process builder, handling both the editor and preview modes.
function ProcessBuilderMainViewElement() {


    // const [processTemplate, setProcessTemplate] = useState<IProcess>(initProcess());
    // setCurForm should NOT be used in this context if the template should also be updated.
    // Rather the function updateForm does update the template and the curForm
    // const [curForm, _setCurForm] = useState<IForm>(processTemplate.forms[0]);
    const [isPreview, setIsPreview] = useState<boolean>(false);
    const { setBaseContent } = useBaseOutlet()
    const { curForm, setCurForm, moveFieldToForm, removeField, updateForm, updateFormFromRecursiveField } = useCurFormContext()
    const { processTemplate, setProcessTemplate } = useProcessTemplateContext()

    /*
     * check if view is preview or editor and render accordingly
     * if preview render ProcessPreviewMainView
     * if editor render ProcessEditorMainView
     */
    useEffect(()=> {
        isPreview 
        ? setBaseContent(
            <ProcessPreviewMainView
                processTemplate={processTemplate} 
                curForm={curForm} 
                updateForm={updateForm}
            />
        )
        : null
    }, [isPreview, processTemplate, curForm])




    // useEffect(() => {
    //     console.log("UseEffect curForm: ", curForm);
        
    // }, [curForm])




    // if template gets updated, check if there is no curForm or if curForm does not exist in template if so set new curForm
    // this is needed due to the fact that the curForm can get deleted or deactivated and we need to switch to a new form in this case
    useEffect(() => {
        const formIsInTemplate = processTemplate.forms.some(form => form.form_id === curForm?.form_id)
        if (processTemplate && (!!!curForm || !!!formIsInTemplate || curForm.active === false)) {
            const firstActiveForm = processTemplate.forms.find(form => form.active === true || form.active == null);
            if (firstActiveForm) {
                setCurForm(firstActiveForm);
            } else {
                setCurForm({} as IForm);
            }
        }   
    }, [processTemplate, curForm.active]);



    // /// function for moving fields between forms
    // const moveFieldToForm = (destFormId: string, origFormId: string, curField: IFormField) => {
    //     setProcessTemplate((prev: IProcess) => {
    //         const next = structuredClone(prev)
    //         let origForm = next.forms.find(form => form.form_id === origFormId)
    //         let destForm = next.forms.find(form => form.form_id === destFormId)
    //         if (!origForm || !destForm) return prev

    //         origForm.form_fields = origForm.form_fields?.filter(field => field.field_id !== curField.field_id)
    //         destForm.form_fields?.push(curField)

    //         if (curForm.form_id === destFormId) {
    //             setCurForm(destForm)
    //         }

    //         return next
    //     })
    // }



    // // function for easily remove a field
    // // it needs to be discriminated between fields with an active flag (already existing in DB)
    // // and fields with avtive = null -> those are newly added and can be thrown away savely
    // const removeField = (fieldToRemove: IFormField) => {
    //     let curFormCopy = structuredClone(curForm)
    //     logger({
    //         element: "ProcessBuilderMainView.removeField",
    //         message: "Removing field: " + fieldToRemove.field_label + " from form: " + curForm.form_name,
    //     })
        
    //     if (fieldToRemove.active === null) {
    //         curFormCopy.form_fields = curFormCopy.form_fields?.filter(f => f.field_id !== fieldToRemove.field_id)
    //     } else {

    //         curFormCopy.form_fields?.forEach(field => {
    //             if (field.field_id === fieldToRemove.field_id){
    //                 field.active = false
    //             }
    //         })
    //     }
    //     updateForm({updatedForm: curFormCopy, switchToNewForm: true, removeForm: false} )
    // }


    // // Updates a form and persists it in the process
    // // if the switchToNewForm option is chosen or it is the current form curForm is updated too
    // const updateForm = ({updatedForm, switchToNewForm, removeForm}: {updatedForm: IForm, switchToNewForm: boolean | null, removeForm: boolean}) => {
    //     let processTemplateCopy = structuredClone(processTemplate);

    //     if (removeForm) {

    //         processTemplateCopy.forms = processTemplate.forms?.filter(f => f.form_id !== updatedForm.form_id) || [];
    //         processTemplateCopy.forms = sortAndReassignForms(processTemplateCopy.forms);
    //     } else {
    //         processTemplateCopy.forms = processTemplate.forms?.map(f => f.form_id === updatedForm.form_id ? updatedForm : f) || [updatedForm];
    //         processTemplateCopy.forms = sortAndReassignForms(processTemplateCopy.forms);
    //     }
    //     setProcessTemplate(processTemplateCopy);

    //     // Ensure curForm reflects the latest updated form
    //     // Update when we explicitly want to switch OR when the updated form is the current one
    //     if (switchToNewForm === true || updatedForm.form_id === curForm.form_id) {
    //         setCurForm(updatedForm);
    //     }
    // }



    // // Update a form from a recursive form field.
    // // This needs to be handles differently, because it is not part of the main form list
    // // and needs only be updated in the recursive form field 
    // const updateFormFromRecursiveField = ({updatedForm}: {updatedForm: IForm}) => {

    //     if (updatedForm.form_id === curForm.form_id) {
    //         setCurForm(updatedForm);
    //     }
    // }



    // Handle drag and drop events
    // On drag release the createFiledRelease will be executed in order to generate a new field
    // further the ConfirmationModal is used in order to gather the missing informations

    const onDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        // check that we have a valid form and over element
        if (!curForm || !over ) {
            console.warn("Drag ended without a valid form or over element.");
            return;
        }

        // console.log("DND CurForm: ", curForm);
        

        // check what type of drag event it is

        if (active.id.toString().startsWith("NewField_")){
            await addNewField({
                active,
                curForm,
                updateForm,
            })
        } else if (active.id.toString().startsWith("RemovedField_")) {
            await reactivateField({
                active,
                updateForm,
                curForm,
                curProcess: processTemplate,
                moveFieldToForm
            })
        } else if (active.id.toString().startsWith("RemovedForm_")) {
            // Reactivate entire form
            const activeData = active.data.current as IForm;
            const formToReactivate = processTemplate.forms.find(f => f.form_id === activeData.form_id);
            if (formToReactivate) {
                const updatedForm = { ...formToReactivate, active: true };
                updateForm({ updatedForm, switchToNewForm: true, removeForm: false });
            }
        }
    }




    return (
        <DndContext 
            onDragEnd={onDragEnd}
        >
            <ProcessEditorContext.Provider 
                value={{
                    curForm: curForm, 
                    updateForm: updateForm,
                    updateRecursiveForm: updateFormFromRecursiveField,
                    curRecursiveForm: null
                }}
            >
                <Grid container spacing={2} sx={{ my: 5 }}>

                    <Grid size={2} >
                        <Paper sx={{p: 2, height: "100%"}} >
                            <SelectionPanel
                                setProcessTemplate={setProcessTemplate}
                                curProcess={processTemplate}
                                curForm={curForm}
                                updateForm={updateForm}
                                isPreview={isPreview}
                                setIsPreview={setIsPreview}
                            />
                        </Paper>
                    </Grid>


                    <Grid size={8}>
                        <Paper sx={{p: 2, height: "100%"}}>
                            {
                                <BaseOutlet 
                                    fallback={
                                        <ProcessEditor 
                                            processTemplate={processTemplate} 
                                            curForm={curForm} 
                                            updateForm={updateForm}
                                            setProcess={setProcessTemplate} 
                                            removeField={removeField}
                                            moveFieldToForm={moveFieldToForm}
                                        />
                                    }
                                />
                            }
                        </Paper>
                    </Grid>


                    <Grid size={2}>
                        <Paper sx={{p: 2, height: "100%"}}>
                            <RemovedElementsView curForm={curForm} curProcess={processTemplate}/>
                        </Paper>
                    </Grid>


                </Grid>
            </ProcessEditorContext.Provider>
        </DndContext>
    );
}