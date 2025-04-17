import { Grid2 } from "@mui/material";
import FormStepper from "./FormStepper";
import ProcessList from "./ProcessList";


export default function ProcessManagerMainView() {


    return (
            <Grid2 container spacing={2}>

                <Grid2 size={3}>
                    <ProcessList />
                </Grid2>

                <Grid2 size={6}>
                    <FormStepper />
                </Grid2>

            </Grid2>

    )
}
