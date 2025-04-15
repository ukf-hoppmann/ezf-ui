import { Grid2 } from "@mui/material";
import ProcessList from "./ProcessList";
import { useState } from "react";
import FormStepper from "./FormStepper";


export default function ProcessManagerMainView() {

    const [isNewProcess, setIsNewProcess] = useState(false)

    return (
            <Grid2 container spacing={2}>

                <Grid2 size={3}>
                    <ProcessList setIsNewProcess={setIsNewProcess} />
                </Grid2>

                <Grid2 size={6}>
                    <FormStepper isNewProcess={isNewProcess} />
                </Grid2>

            </Grid2>

    )
}
