import { Grid2 } from "@mui/material"
import ProcessBuilderHeader from "./ProcessBuilderHeader"
import ElementChooser from "./ElementChooser";
import ProcessPreview from "./ProcessPreview";
import { useState } from "react";
import { IProcess } from "../../Redux/Entities/ProcessManagerEntities";



export default function ProcessBuilderMainView() {


    const [processTemplate, setProcessTemplate] = useState({} as IProcess);

    return (

        <Grid2 container spacing={2}>

            <Grid2 size={12}>
                <ProcessBuilderHeader setProcessTemplate={setProcessTemplate} />
            </Grid2>


            <Grid2 size={8}>
                <ProcessPreview processTemplate={processTemplate} />
            </Grid2>


            <Grid2 size={4}>
                <ElementChooser setProcessTemplate={setProcessTemplate} />
            </Grid2>


        </Grid2>


    );
}