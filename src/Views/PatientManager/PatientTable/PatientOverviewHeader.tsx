import { PersonAdd } from "@mui/icons-material";
import { Button, Grid2, Paper } from "@mui/material";
import { ReactNode } from "react";
import CurrentPatient from "../GeneralComponents/CurrentPatientField";
import PatientCoreDataView from "../PatientCoreDataView/PatientCoreDataView";




interface IPatientOverViewHeaderProps {
    setRightSideView: (SideView: ReactNode) => void
}
export default function PatientOverviewHeader(props: IPatientOverViewHeaderProps) {



    return (
        <Paper 
            aria-label="Patient Overview Header" 
            elevation={1}
            sx={{
                alignItems: 'center',
                py: 0.5,
            }}
        >
            <Grid2 container spacing={1}>
                <Grid2 >
                    <NewPatientButton setRightSideView={props.setRightSideView}/>
                </Grid2>

                <Grid2 size={2}>
                    <CurrentPatient />
                </Grid2>

            </Grid2>
        </Paper>
    )
}





interface INewPatientProps {
    setRightSideView: (SideView: ReactNode) => void
}

function NewPatientButton(props: INewPatientProps) {
    return (
        <Button 
            variant="outlined"
            startIcon={<PersonAdd />}
            sx={{m: 1}}
            onClick={() => props.setRightSideView(<PatientCoreDataView setView={props.setRightSideView} isNewPatient={true} />)}
        >
            New Patient
        </Button>
    )
}


