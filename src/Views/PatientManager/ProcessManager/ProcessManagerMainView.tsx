import { Grid2 } from "@mui/material";
import ProcessList from "./ProcessList";
import { useState } from "react";
import ProcessComponent from "./ProcessComponent";


export default function ProcessManagerMainView() {

    const [processId, setProcessId] = useState('');



    return (

        <Grid2 container>
            <Grid2 size={3}>
                <ProcessList setProcessId={setProcessId} />
            </Grid2>

            <Grid2 size={9}>
                <ProcessComponent processId={processId} />
            </Grid2>
        </Grid2>
    )
}