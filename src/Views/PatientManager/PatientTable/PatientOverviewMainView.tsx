import { Grid2, Stack } from "@mui/material";
import { useSelector } from "react-redux";
import { RootState } from "../../../Redux/ReduxStore";
import PatientCoreDataView from "../PatientCoreDataView/PatientCoreDataView";
import PatientOverviewHeader from "./PatientOverviewHeader";
import { PatientTable } from "./PatientTable";




export default function PatientOverviewMainView () {

    const curPatient = useSelector((state: RootState) => state.patientManager.curPatient)






    return (
        <Stack
            spacing={1}
            justifyContent='center'
        >

            <PatientOverviewHeader />

            <Grid2 container spacing={2}>

                <Grid2 size={5}>
                    <PatientTable />
                </Grid2>

                {curPatient ? 
                    <Grid2 size={7}>
                        <PatientCoreDataView />
                    </Grid2>
                    :
                    null
                }

            </Grid2>
        </Stack>
    )


}