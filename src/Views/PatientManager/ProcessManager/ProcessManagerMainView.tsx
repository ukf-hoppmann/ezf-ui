import { Grid2 } from "@mui/material";
import ProcessList from "./ProcessList";
import ProcessComponent from "./ProcessComponent";
import { useState } from "react";
import { Process } from "../../../Redux/Entities/ProcessManagerEntities";


export default function ProcessManagerMainView() {

    // const [curProcess, setCurProcess] = useState<Process | null>( null)

    return (

        <Grid2 container spacing={2}>
            <Grid2 size={3}>
                <ProcessList />
            </Grid2>

            <Grid2 size={9}>
                <ProcessComponent />
            </Grid2>
        </Grid2>
    )
}