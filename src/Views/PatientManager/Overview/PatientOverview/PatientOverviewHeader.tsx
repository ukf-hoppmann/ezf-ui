import { PersonAdd } from "@mui/icons-material";
import { Button, Grid2 } from "@mui/material";
import { ReactNode } from "react";
import { setCurPatient } from "../../../../Redux/PatientManager/PatientManagerSlice";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import CurrentPatient from "../../DetailView/DetailViewRootLayout/DetailOverviewHeaderElements/CurrentPatientField";
import PatientCoreDataView from "./PatientCoreDataView/PatientCoreDataView";
import { IPatientCore, newPatientCore } from "../../../../Redux/Entities/CorePatientEntities";



interface IPatientOverViewHeaderProps {
    setRightSideView: (SideView: ReactNode) => void
}
export default function PatientOverviewHeader(props: IPatientOverViewHeaderProps) {
    return (
        <Grid2 container spacing={1} >
            <Grid2 >
                <NewPatientButton setRightSideView={props.setRightSideView}/>
            </Grid2>

            <Grid2 size={2}>
                <CurrentPatient />
            </Grid2>

        </Grid2>
)
}





interface INewPatientProps {
    setRightSideView: (SideView: ReactNode) => void
}

function NewPatientButton(props: INewPatientProps) {
    
    const dispatch = useAppDispatch()
    
    const handleNewPatientButtonClick = () => {
        dispatch(setCurPatient(newPatientCore()))
        props.setRightSideView(<PatientCoreDataView setView={props.setRightSideView} />)
    }

    

    return (
        <Button 
            variant="outlined"
            startIcon={<PersonAdd />}
            sx={{m: 1}}
            onClick={handleNewPatientButtonClick}
            children={'New Patient'}
        />
    )
}

