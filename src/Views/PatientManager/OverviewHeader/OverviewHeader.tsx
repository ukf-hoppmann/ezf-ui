import { Grid2, Paper, TextField } from "@mui/material";
import { useAppSelector } from "../../../Redux/General/GetSelectors";
import SearchPatientField from "./SearchPatientField";
import { selectCurPiz } from "../../../Redux/PatientManager/PatientManagerSlice";
import { builderChoices, slotPropsBuilder } from "../../../Redux/Styling/SlotProps";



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
            }}
        >
            <Grid2 container>
                <Grid2 size={2} sx={sxParams}>
                    <CurrentPatient />
                </Grid2>


                <Grid2 size={7} />



                <Grid2 size={3} sx={sxParams}>
                        <SearchPatientField />
                </Grid2>

                
            </Grid2>
        </Paper>
    )
}







function CurrentPatient() {
    const curPiz = useAppSelector(selectCurPiz) || "No patient selected"

    return (
        <TextField
                size="small"
                variant="standard"
                value={curPiz}
                disabled
                label="current patient"
                slotProps={slotPropsBuilder([builderChoices.removeUnderline])}
                // inputProps={{ disableUnderline: true }}
                // slots={{disableUnderlin: true}}
            />
    )
}
