import { useState } from "react";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import ProcessTemplateLoader from "../../../Basics/FunctionalElements/TemplateLoader";
import { Grid2 } from "@mui/material";




export default function() {

    const [template,  setTemplate] = useState<IProcess>()

    return (
        <Grid2 container spacing={1}>
            <Grid2 >
                <ProcessTemplateLoader 
                    setProcessTemplate={setTemplate}
                    fullTemplate={true}
                />
            </Grid2>

        </Grid2>
        
    )

}