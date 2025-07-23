import { DndContext } from "@dnd-kit/core"; // Assuming you are using DnD Kit for drag-and-drop functionality
import { Grid2 } from "@mui/material";
import { useEffect, useState } from "react";
import { createNewForm, createNewProcess, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import ElementChooser from "./ElementChooser";
import ProcessPreview from "./ProcessPreview";




export default function ProcessBuilderMainView() {


    const [processTemplate, setProcessTemplate] = useState<IProcess>(createNewProcess()); // Initialize with a new process template
    const [curForm, setCurForm] = useState(processTemplate.forms?.[0] || createNewForm());


    useEffect(() => {
        console.log("Current process updated:", processTemplate);
        processTemplate.forms?.forEach(form => {console.log(`Form position: ${form.form_position}`);
        })
    }, [processTemplate]);


    return (
        <DndContext>
            <Grid2 container spacing={2} sx={{ my: 5 }}>
                

                <Grid2 size={4} border={'1px red solid'}>
                    <ElementChooser setProcessTemplate={setProcessTemplate} curProcess={processTemplate} curForm={curForm} />
                </Grid2>

                <Grid2 size={8} border={'1px white solid'}>
                    <ProcessPreview processTemplate={processTemplate} curForm={curForm} setCurForm={setCurForm} />
                </Grid2>




            </Grid2>
        </DndContext>
    );
}