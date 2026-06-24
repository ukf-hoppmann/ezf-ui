import { PersonAdd } from "@mui/icons-material";
import { Button, Grid } from "@mui/material";
import { ReactNode } from "react";
import { newPatientCore } from "../../../../Redux/Entities/CorePatientEntities";
import { setCurPatient } from "../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import CurrentPatient from "../../DetailView/DetailViewRootLayout/DetailOverviewHeaderElements/CurrentPatientField";
import {PatientCoreDataView} from "./PatientCoreDataView/PatientCoreDataView";
import SearchPatientField from "../../DetailView/DetailViewRootLayout/DetailOverviewHeaderElements/SearchPatientField";
import { useTranslation } from "react-i18next";
import { SeleniumIds } from "../../../../Tests/Selenium/GeneralHelper/SeleniumIds";



interface IPatientOverViewHeaderProps {
    setRightSideView: (SideView: ReactNode) => void
}
export function PatientOverviewHeader(props: IPatientOverViewHeaderProps) {
        const sxParams = {
        px: 2
    }
    return (
        <Grid container spacing={1} >
            <Grid >
                <NewPatientButton setRightSideView={props.setRightSideView}/>
            </Grid>

            <Grid size={2} >
                <CurrentPatient />
            </Grid>

            <Grid size='grow' />

            <Grid size={2} sx={sxParams}>
                <SearchPatientField />
            </Grid>

        </Grid>
)
}





interface INewPatientProps {
    setRightSideView: (SideView: ReactNode) => void
}

function NewPatientButton({setRightSideView}: INewPatientProps) {
    
    const dispatch = useAppDispatch()
    const {t} = useTranslation()

    const handleNewPatientButtonClick = () => {
        dispatch(setCurPatient({patient: newPatientCore(), isNew: true}))
        setRightSideView(<PatientCoreDataView setView={setRightSideView} />)
    }

    

    return (
        <Button
            data-seleniumtestid={SeleniumIds.patientOverview.createNewPatientButton}
            variant="outlined"
            startIcon={<PersonAdd />}
            sx={{m: 1}}
            onClick={handleNewPatientButtonClick}
            children={t("overviewView.patientOverview.patientOverviewHeader.newPatientButton.label")}
        />
    )
}

