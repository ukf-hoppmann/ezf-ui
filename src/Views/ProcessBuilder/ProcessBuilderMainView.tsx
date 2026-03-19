

import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { Grid, Paper } from "@mui/material";
import { useEffect } from "react";
import { v4 as uuidv4 } from 'uuid';
import { createNewForm, createNewProcess, IForm, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { BaseOutlet, MultiOutletProvider, useBaseOutlet } from "../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider";
import { addNewField, reactivateField } from "./ProcessBuilderUtils";
import ProcessEditor from "./ProcessEditor/ProcessEditorMainView";
import ProcessPreviewMainView from "./ProcessPreview/ProcessPreviewMainView";
import RemovedElementsView from "./RemovedElements/RemovedElementsMainView";
import SelectionPanel from "./SelectionPanel/SelectionPanel";
import { ProcessBuilderProvider, useProcessBuilderContext } from "./ProcessBuilderContext";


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


    const { setBaseContent, clearBaseContent } = useBaseOutlet()
    const { processTemplate, curFormTemplate, setCurFormTemplate, moveFieldToForm, isPreview } = useProcessBuilderContext()

    // const { processTemplate } = useProcessTemplateContext()
    // const { curFormTemplate, setCurFormTemplate } = useFormTemplateContext()
    // const { moveFieldToForm } = useFieldTemplateContext()
    // const {isPreview} = usePreviewContext()

    /*
     * check if view is preview or editor and render accordingly
     * if preview render ProcessPreviewMainView
     * if editor render ProcessEditorMainView
     */
    useEffect(()=> {
        isPreview 
        ? setBaseContent(
            <ProcessPreviewMainView />
        )
        : clearBaseContent()
    }, [isPreview, processTemplate, curFormTemplate])




    // if template gets updated, check if there is no curForm or if curForm does not exist in template if so set new curForm
    // this is needed due to the fact that the curForm can get deleted or deactivated and we need to switch to a new form in this case
    useEffect(() => {
        const formIsInTemplate = processTemplate.forms.some(form => form.form_id === curFormTemplate?.form_id)
        if (processTemplate && (!!!curFormTemplate || !!!formIsInTemplate || curFormTemplate.active === false)) {
            const firstActiveForm = processTemplate.forms.find(form => form.active === true || form.active == null);
            if (firstActiveForm) {
                setCurFormTemplate(firstActiveForm);
            } else {
                setCurFormTemplate({} as IForm);
            }
        }   
    }, [processTemplate, curFormTemplate?.active]);


    // Handle drag and drop events
    // On drag release the createFiledRelease will be executed in order to generate a new field
    // further the ConfirmationModal is used in order to gather the missing informations

    const onDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        // check that we have a valid form and over element
        if (!curFormTemplate || !over ) {
            console.warn("Drag ended without a valid form or over element.");
            return;
        }


        // check what type of drag event it is

        if (active.id.toString().startsWith("NewField_")){
            await addNewField({
                active,
                curFormTemplate,
                setCurFormTemplate
            })
        } else if (active.id.toString().startsWith("RemovedField_")) {
            await reactivateField({
                active,
                setCurFormTemplate,
                curFormTemplate,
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
                setCurFormTemplate(updatedForm);
            }
        }
    }




    return (
        <DndContext 
            onDragEnd={onDragEnd}
        >
            <Grid container spacing={2} sx={{ my: 5 }}>

                <Grid size={2} >
                    <Paper sx={{p: 2, height: "100%"}} >
                        <SelectionPanel />
                    </Paper>
                </Grid>


                <Grid size={8}>
                    <Paper sx={{p: 2, height: "100%"}}>
                        {<BaseOutlet 
                            fallback={
                                <ProcessEditor />
                            }
                        />}
                    </Paper>
                </Grid>


                <Grid size={2}>
                    <Paper sx={{p: 2, height: "100%"}}>
                        <RemovedElementsView />
                    </Paper>
                </Grid>


            </Grid>
        </DndContext>
    );
}