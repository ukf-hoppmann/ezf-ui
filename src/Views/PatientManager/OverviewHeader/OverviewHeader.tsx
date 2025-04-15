import { Grid2, Paper, TextField } from "@mui/material";
import { useAppSelector } from "../../../Redux/General/GetSelectors";
import SearchPatientField from "./SearchPatientField";
import { getCurPiz } from "../../../Redux/PatientManager/PatientManagerSlice";
import { builderChoices, slotPropsBuilder, sxBuilder, sxChoices } from "../../../Redux/Styling/SlotProps";



export default function OverviewHeader() {
    const sxParams = {
        px: 2
    }


    return (
        <Paper 
            elevation={3}
            sx={{
                alignItems: 'center',
                width: '100%',
                p: 1,
            }}
        >
            <Grid2 container>

                <Grid2 size={2} sx={sxParams}>
                    <CurrentPatient />
                </Grid2>


                <Grid2 size={8} />


                <Grid2 size={2} sx={sxParams}>
                        <SearchPatientField />
                </Grid2>


                
            </Grid2>
        </Paper>
    )
}







function CurrentPatient() {
    const curPiz = useAppSelector(getCurPiz) || "No patient selected"
    const curPatient = useAppSelector(state => state.patientManager.curPatient)
    let patValue = "";
    if (curPatient)
        patValue = curPatient?.first_name + " " + curPatient?.last_name + " (" + curPiz + ")"
    return (
        <TextField
                size="small"
                variant="standard"
                value={patValue}
                disabled
                label="current patient / piz"
                slotProps={slotPropsBuilder([builderChoices.removeUnderline])}
                fullWidth
                sx={sxBuilder([sxChoices.fullWidth])}
            />
    )
}
