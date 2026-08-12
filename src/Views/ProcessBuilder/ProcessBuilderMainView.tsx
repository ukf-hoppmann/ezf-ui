

import { DndContext, DragEndEvent, MouseSensor, useSensor, useSensors } from "@dnd-kit/core";
import { Grid, Paper } from "@mui/material";
import { useEffect } from "react";
import { v4 as uuidv4 } from 'uuid';
import logger from "../../General/Logging/logger";
import { createNewForm, createNewProcess, IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { BaseOutlet, MultiOutletProvider, useBaseOutlet } from "../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider";
import { ProcessBuilderProvider, useProcessBuilderContext } from "./ProcessBuilderContext/ProcessBuilderContext";
import { addNewField, findFormById, reactivateField, reactivateForm, reorderForms } from "./ProcessBuilderContext/ProcessBuilderUtils";
import ProcessEditor from "./ProcessEditor/ProcessEditorMainView";
import ProcessPreviewMainView from "./ProcessPreview/ProcessPreviewMainView";
import RemovedElementsView from "./RemovedElements/RemovedElementsMainView";
import SelectionPanel from "./SelectionPanel/SelectionPanel";


export type ProcessBuilderDndPrefixes = "NewField" | "RemovedField" | "RemovedForm" | "RearrangeForms" | 'RearrangeFormFields'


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
    const { processTemplate, curFormTemplate, moveFieldToForm, isPreview, setCurFormTemplate, persistForm, setProcessTemplate} = useProcessBuilderContext()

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
            logger({
                logLevel: "warn",
                message: "Drag ended without a valid drop target.",
                screen: true,
                element: "ProcessBuilderMainView",
                action: "onDragEnd",
            })
            return;
        }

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
                    persistForm
                });
                break;

            case "RemovedField":
                if (!curFormTemplate) return;
                await reactivateField({
                    curFormField: active.data.current as IFormField,
                    persistForm,
                    curFormTemplate,
                    curProcess: processTemplate,
                    moveFieldToForm
                });
                break;

            case "RemovedForm":
                await reactivateForm({
                    formTemplate: active.data.current as IForm,
                    processTemplate: processTemplate,
                    setProcessTemplate: setProcessTemplate
                    // persistForm: persistForm,
                });
                break;

            case "RearrangeForms": {
                if (active.id === over.id || !!!processTemplate) return

                const activeFormId = active.id.toString().replace("RearrangeForms_", "")
                const overFormId = over.id.toString().replace("RearrangeForms_", "")
                const fromIndex = processTemplate.forms.findIndex((form) => form.form_id === activeFormId)
                const toIndex = processTemplate.forms.findIndex((form) => form.form_id === overFormId)

                if (fromIndex < 0 || toIndex < 0) return

                const reorderedForms = reorderForms(processTemplate.forms, { fromIndex, toIndex })

                setProcessTemplate({
                    ...processTemplate,
                    forms: reorderedForms
                })

                if (curFormTemplate) {
                    const reorderedCurrentForm = reorderedForms.find(
                        (form) => form.form_id === curFormTemplate.form_id,
                    )

                    if (reorderedCurrentForm) {
                        setCurFormTemplate(reorderedCurrentForm)
                    }
                }
                break;
            }
        }
    }


    //// Set mouse sensors with delay based on the element to drag.
    // set an delay on the drag. This way you can click the switch between from or click and drag
    const sensors = useSensors(useSensor(DynamicMouseSensor))



    return (
        <DndContext 
            onDragEnd={onDragEnd}
            sensors={sensors}
        >
            <Grid container spacing={2} sx={{ my: 5 }}>

                <Grid size={2.5
                } >
                    <Paper sx={{p: 2, height: "100%"}} >
                        <SelectionPanel />
                    </Paper>
                </Grid>


                <Grid size={7}>
                    <Paper sx={{p: 2, height: "100%"}}>
                        {<BaseOutlet 
                            fallback={
                                <ProcessEditor />
                            }
                        />}
                    </Paper>
                </Grid>


                <Grid size={2.5}>
                    <Paper sx={{p: 2, height: "100%"}}>
                        <RemovedElementsView />
                    </Paper>
                </Grid>


            </Grid>
        </DndContext>
    );
}



//// create custom mouseSensor in order to be able to use differentiated delay
export class DynamicMouseSensor extends MouseSensor {
	constructor(props: any) {

        var delay: number
        switch (props.active.split("_")[0] as ProcessBuilderDndPrefixes) {
            case "NewField": 
            case 'RemovedField': 
            case 'RemovedForm': 
                delay = 0
                break

            case 'RearrangeForms':
            case 'RearrangeFormFields':
                delay = 150
                break
        }
        
		super({
			...props,
			options: {
				...props.options,
				activationConstraint: {
					delay,
					tolerance: 5,
				},
			},
		});
	}
}
