import { Grid2 } from "@mui/material";
import FormStepper from "./FormStepper";
import ProcessList from "./ProcessList";


export default function ProcessManagerMainView() {


    return (
            <Grid2 container spacing={2} aria-label="Process Manager Main View" >

                <Grid2 size={3} aria-label="Process List" >
                    <ProcessList />
                </Grid2>

                <Grid2 size={6} aria-label="Process Forms" >
                    <FormStepper />
                </Grid2>

            </Grid2>

    )
}
