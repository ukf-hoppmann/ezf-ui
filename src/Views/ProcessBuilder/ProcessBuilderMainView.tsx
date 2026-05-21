

import { DndContext, DragEndEvent, MouseSensor, useSensor, useSensors } from "@dnd-kit/core";
import { Grid, Paper } from "@mui/material";
import { useEffect } from "react";
import { v4 as uuidv4 } from 'uuid';
import { createNewForm, createNewProcess, IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { BaseOutlet, MultiOutletProvider, useBaseOutlet } from "../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider";
import { ProcessBuilderProvider, useProcessBuilderContext } from "./ProcessBuilderContext/ProcessBuilderContext";
import { addNewField, findFormById, reactivateField, reactivateForm, rearrangeForms } from "./ProcessBuilderContext/ProcessBuilderUtils";
import ProcessEditor from "./ProcessEditor/ProcessEditorMainView";
import ProcessPreviewMainView from "./ProcessPreview/ProcessPreviewMainView";
import RemovedElementsView from "./RemovedElements/RemovedElementsMainView";
import SelectionPanel from "./SelectionPanel/SelectionPanel";
import { arrayMove } from "@dnd-kit/sortable";


export type ProcessBuilderDndPrefixes = "NewField" | "RemovedField" | "RemovedForm" | "RearrangeForms"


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
    const { processTemplate, curFormTemplate, moveFieldToForm, isPreview, setCurFormTemplate, updateFormInTemplate, setProcessTemplate} = useProcessBuilderContext()

    /*
     * check if view is preview or editor and render accordingly
     * if preview render ProcessPreviewMainView
     * if editor render ProcessEditorMainView
     */
    useEffect(()=> {
        isPreview 
        ? setBaseContent(<ProcessPreviewMainView />)
        : clearBaseContent()
    }, [isPreview])




    // when template gets updated check if curFormTemplate is still valid, if not set it to the first active form in the template
    // this is needed due to the fact that the curForm can get deleted or deactivated and we need to switch to a new form in this case
    useEffect(() => {
        const formIsInTemplate = findFormById(processTemplate, curFormTemplate?.form_id ?? "") !== null

        if (processTemplate && (!!!curFormTemplate || !!!formIsInTemplate || curFormTemplate.active === false)) {
            const firstActiveForm = processTemplate.forms.find(form => form.active === true || form.active == null);
            if (firstActiveForm) {
                setCurFormTemplate(firstActiveForm);
            } else {
                setCurFormTemplate(null);
            }
        }   
    }, [processTemplate, curFormTemplate?.active]);



    



    // Handle drag and drop events
    // On drag release the createFiledRelease will be executed in order to generate a new field
    // further the ConfirmationModal is used in order to gather the missing informations
    const onDragEnd = async (event: DragEndEvent) => {
        // check that we have a valid form and over element
        const { active, over } = event;
        if (!over) {
            console.warn("Drag ended without a valid form or over element.");
            return;
        }


        // function rearrangeForms() {
        //     if (!!!over || active.id === over.id || !!!processTemplate) return
    
        //     const oldIndex = processTemplate?.forms?.findIndex(f => f.form_id === active.id) ?? -1
        //     const newIndex = processTemplate?.forms?.findIndex(f => f.form_id === over.id) ?? -1
        //     if (oldIndex < 0 || newIndex < 0) return
        //     let newForms = arrayMove(processTemplate?.forms!, oldIndex, newIndex)
        //     newForms = newForms.map((form, index) => ({...form, form_position: index}))
            
        //     modifyProcessTemplate({...processTemplate, forms: newForms })
        // }



        console.log(active.id.toString());
        

        //// Handle if fields or form are added. Either new  or removed once.
        const rawPrefix = active.id.toString().split("_")[0];
        if (!["NewField", "RemovedField", "RemovedForm", "RearrangeForms"].includes(rawPrefix)) {
            return;
        }


        switch (rawPrefix) {
            case "NewField":
                if (!curFormTemplate) return;
                await addNewField({
                    active,
                    curFormTemplate,
                    setCurFormTemplate
                });
                break;
            case "RemovedField":
                if (!curFormTemplate) return;
                await reactivateField({
                    curFormFiled: active.data.current as IFormField,
                    setCurFormTemplate,
                    curFormTemplate,
                    curProcess: processTemplate,
                    moveFieldToForm
                });
                break;
            case "RemovedForm":
                await reactivateForm({
                    formTemplate: active.data.current as IForm,
                    updateFormInTemplate: updateFormInTemplate
                });
                break;
            case "RearrangeForms":
                if (active.id === over.id || !!!processTemplate) return

                console.log(active.id.toString());
                

                await rearrangeForms({
                    processTemplate: processTemplate,
                    activeId: active.id.toString().replace("RearrangeForms_", ""),
                    overId: over.id.toString().replace("RearrangeForms_", ""),
                    setProcessTemplate: setProcessTemplate
                })
                break;
        }
    }


    // set an delay on the drag. This way you can click the switch between from or click and drag
    const mouseSensor = useSensor(MouseSensor, {
        activationConstraint: {
            delay: 250,
            tolerance: 5
        }
    })
    const sensors = useSensors(mouseSensor)



    return (
        <DndContext 
            onDragEnd={onDragEnd}
            sensors={sensors}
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



