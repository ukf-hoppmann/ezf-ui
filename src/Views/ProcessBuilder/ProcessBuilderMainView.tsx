import { DndContext, DragEndEvent } from "@dnd-kit/core"; // Assuming you are using DnD Kit for drag-and-drop functionality
import { Grid2 } from "@mui/material";
import { useState } from "react";
import { createNewForm, createNewProcess, IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import ElementChooser from "./ElementChooser";
import ProcessPreview from "./ProcessPreview";



export function initProcess(): IProcess {
    // Create a new process template with an empty form
    let process = createNewProcess();
    process.forms = [createNewForm()];
    return process;
}


export default function ProcessBuilderMainView() {


    const [processTemplate, setProcessTemplate] = useState<IProcess>(initProcess()); // Initialize with a new process template
    const [curForm, setCurForm] = useState<IForm | null>(processTemplate.forms?.[0] || null);

    const changeForm = (form: IForm) => {
        let curProcessCopy = { ...processTemplate };

        // Update the current form in the process template
        curProcessCopy.forms = curProcessCopy.forms?.map(f => f.form_id === form.form_id ? form : f) || [form];
        setProcessTemplate(curProcessCopy);
        setCurForm(form);
    }



    const onDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (!curForm || !over) {
            console.warn("Drag ended without a valid form or over element.");
            return;
        }
        console.log("Drag ended:", active, over?.id);

        let curFormCopy = { ...curForm };
        curFormCopy.form_fields?.push(active.data.current as IFormField);

        changeForm(curFormCopy);
    }



    return (
        <DndContext onDragEnd={onDragEnd}>
            <Grid2 container spacing={2} sx={{ my: 5 }}>
                

                <Grid2 size={4} border={'1px red solid'}>
                    <ElementChooser setProcessTemplate={setProcessTemplate} curProcess={processTemplate} curForm={curForm} />
                </Grid2>

                <Grid2 size={8} border={'1px white solid'}>
                    <ProcessPreview processTemplate={processTemplate} curForm={curForm} setCurForm={changeForm} />
                </Grid2>




            </Grid2>
        </DndContext>
    );
}