import { DndContext, DragEndEvent, DragStartEvent } from "@dnd-kit/core"; // Assuming you are using DnD Kit for drag-and-drop functionality
import { Grid2 } from "@mui/material";
import { useEffect, useState } from "react";
import { createNewForm, createNewProcess, IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import ElementChooser from "./ElementChooser/ElementChooser";
import ProcessPreview from "./ProcessPreview/ProcessPreview";



export function initProcess(): IProcess {
    // Create a new process template with an empty form
    let process = createNewProcess();
    process.forms = [createNewForm()];
    process.forms.forEach((form, idx) => {
        form.form_position = idx;
    });
    return process;
}


export default function ProcessBuilderMainView() {


    const [processTemplate, setProcessTemplate] = useState<IProcess>(initProcess());
    const [curForm, setCurForm] = useState<IForm>(processTemplate.forms[0]);



    useEffect(() => {
        if (processTemplate && !!!curForm) {
            setCurForm(processTemplate.forms[0]);
        }
    }, [processTemplate]);

    // Change the current form and update the process template prior to setting it
    const changeForm = (newForm: IForm) => {
        let curProcessCopy = { ...processTemplate };
        curProcessCopy.forms = curProcessCopy.forms?.map(f => f.form_id === newForm.form_id ? newForm : f) || [newForm];
        setProcessTemplate(curProcessCopy);
        setCurForm(newForm);
    }


    // const onDragStart = (event: DragStartEvent) => {
    //     event.
    // }

    // Handle drag and drop events
    // This function will be called when a drag ends
    const onDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (!curForm || !over || active.id !== "newField") {
            console.warn("Drag ended without a valid form or over element.");
            return;
        }
        console.log("Drag ended:", active.id, "over:", over.id, "active data:", active.data);
        
        let curFormCopy: IForm = { ...curForm };
        // const fieldExists = curFormCopy.form_fields?.find(field => field.field_id === active.id)
        // if (fieldExists){
            
        // } else {
        //     curFormCopy.form_fields?.push(active.data.current as IFormField)
        // }

        console.log("Found field:", curFormCopy.form_fields?.find(field => field.field_id === active.id));
        // if (active.id === "string-field") {
            curFormCopy.form_fields?.push(active.data.current as IFormField);
        // }

        changeForm(curFormCopy);
    }


    return (
        <DndContext 
            onDragEnd={onDragEnd}
        >
            <Grid2 container spacing={2} sx={{ my: 5 }}>
                

                <Grid2 size={4} border={'1px red solid'}>
                    <ElementChooser setProcessTemplate={setProcessTemplate} curProcess={processTemplate} curForm={curForm} setCurForm={setCurForm} />
                </Grid2>

                <Grid2 size={8} border={'1px blue solid'}>
                    <ProcessPreview processTemplate={processTemplate} curForm={curForm} changeForm={changeForm} />
                </Grid2>




            </Grid2>
        </DndContext>
    );
}