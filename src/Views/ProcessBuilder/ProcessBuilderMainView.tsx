

import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { Grid, Paper } from "@mui/material";
import { useEffect, useState } from "react";
import { v4 as uuidv4 } from 'uuid';
import { createNewForm, createNewProcess, IForm, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { BaseOutlet, MultiOutletProvider, useBaseOutlet } from "../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider";
import { ProcessBuilderProvider, useCurFormContext, useProcessTemplateContext } from "./ProcessBuilderContext";
import { addNewField, ProcessEditorContext, reactivateField } from "./ProcessBuilderUtils";
import ProcessEditor from "./ProcessEditor/ProcessEditorMainView";
import ProcessPreviewMainView from "./ProcessPreview/ProcessPreviewMainView";
import RemovedElementsView from "./RemovedElements/RemovedElementsMainView";
import SelectionPanel from "./SelectionPanel/SelectionPanel";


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
    const { setBaseContent, clearBaseContent } = useBaseOutlet()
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
        : clearBaseContent()
    }, [isPreview, processTemplate, curForm])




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
                // reactivate all fields in the form as well
                updatedForm.form_fields = updatedForm.form_fields?.map(field => ({ ...field, active: true })) || [];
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