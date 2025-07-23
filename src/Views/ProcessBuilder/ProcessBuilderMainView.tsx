import { Grid2 } from "@mui/material";
import { useState } from "react";
import { createNewForm, createNewProcess, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import ElementChooser from "./ElementChooser";
import ProcessBuilderHeader from "./ProcessBuilderHeader";
import ProcessPreview from "./ProcessPreview";
import { DndContext } from "@dnd-kit/core"; // Assuming you are using DnD Kit for drag-and-drop functionality




export default function ProcessBuilderMainView() {


    const [processTemplate, setProcessTemplate] = useState<IProcess>(createNewProcess()); // Initialize with a new process template
    const [curForm, setCurForm] = useState(processTemplate.forms?.[0] || createNewForm());

    return (
        <DndContext>
            <Grid2 container spacing={2}>

                <Grid2 size={12}>
                    {/* <ProcessBuilderHeader setProcessTemplate={setProcessTemplate} /> */}
                </Grid2>

                <Grid2 size={4} border={'1px red solid'}>
                    <ElementChooser setProcessTemplate={setProcessTemplate} curProcess={processTemplate} />
                </Grid2>

                <Grid2 size={8} border={'1px white solid'}>
                    <ProcessPreview processTemplate={processTemplate} />
                </Grid2>




            </Grid2>
        </DndContext>
    );
}