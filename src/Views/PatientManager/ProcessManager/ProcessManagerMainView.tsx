import { Grid2 } from "@mui/material";
import ProcessList from "./ProcessList";
import ProcessComponent from "./ProcessComponent";


export default function ProcessManagerMainView() {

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
