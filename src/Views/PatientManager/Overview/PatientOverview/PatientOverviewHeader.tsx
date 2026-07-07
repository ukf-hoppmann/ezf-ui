import { PersonAdd } from "@mui/icons-material";
import { Button, Grid, TextField } from "@mui/material";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { setCurPatient } from "../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { newPatientCore } from "../../../../Redux/Entities/CorePatientEntities";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import { SeleniumIds } from "../../../../Tests/Selenium/GeneralHelper/SeleniumIds";
import CurrentPatient from "../../DetailView/DetailViewRootLayout/DetailOverviewHeaderElements/CurrentPatientField";
import SearchPatientField from "../../DetailView/DetailViewRootLayout/DetailOverviewHeaderElements/SearchPatientField";
import { PatientCoreDataView } from "./PatientCoreDataView/PatientCoreDataView";
import { useModals } from "../../../Basics/RootLayout/Modals/ModalProvider";



interface IPatientOverViewHeaderProps {
    setRightSideView: (SideView: ReactNode) => void
}
export function PatientOverviewHeader(props: IPatientOverViewHeaderProps) {
    const sxParams = {px: 2}
    
    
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
    const {openConfirmationDialog} = useModals()



    const handleNewPatientButtonClick = async () => {
        dispatch(setCurPatient({patient: newPatientCore(), isNew: true}))
        setRightSideView(<PatientCoreDataView setView={setRightSideView} />)

        console.log("HI THER$E");
        
    
        const response = await openConfirmationDialog({
            modalHeader: "Patient bearbeiten",
            userMessage: "Bitte Daten prüfen.",
            initialData: {
                firstName: "",
                lastName: "",
            },
            body: ({ data, updateData }) => (
                <>
                    <TextField
                        label="Vorname"
                        value={data.firstName}
                        onChange={(event) =>
                            updateData({ firstName: event.target.value })
                        }
                    />

                    <TextField
                        label="Nachname"
                        value={data.lastName}
                        onChange={(event) =>
                            updateData({ lastName: event.target.value })
                        }
                    />
                </>
            ),
        });

        console.log(response);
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

