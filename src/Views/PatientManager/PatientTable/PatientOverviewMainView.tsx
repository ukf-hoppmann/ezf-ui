import { Stack } from "@mui/material";
import { PatientTable } from "./PatientTable";
import PatientOverviewHeader from "./PatientOverviewHeader";




export default function PatientOverviewMainView () {








    return (
        <Stack
            spacing={1}
        >

            <PatientOverviewHeader />

            <PatientTable />


        </Stack>
    )


}