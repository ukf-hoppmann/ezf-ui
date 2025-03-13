import { Grid2 } from "@mui/material";
import { PatientTable } from "./PatientTable/PatientTable";
import SideBar from "./SideBar";




export default function PatientManager() {

    return (
        <Grid2 container >
            <Grid2 size={2}>
                <SideBar />
            </Grid2>
            <Grid2 size={10} sx={{height: '100vh'}}>
                <PatientTable />
            </Grid2>
        </Grid2>
    )
}



