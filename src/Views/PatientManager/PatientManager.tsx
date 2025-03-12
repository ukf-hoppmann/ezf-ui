import { Grid2 } from "@mui/material";
import { PatientTable } from "./PatientTable/PatientTable";





export default function PatientManager() {

    return (
        <Grid2 container >
            <Grid2 size={12} sx={{height: '100vh'}}>
                <PatientTable />
            </Grid2>
        </Grid2>
    )
}

