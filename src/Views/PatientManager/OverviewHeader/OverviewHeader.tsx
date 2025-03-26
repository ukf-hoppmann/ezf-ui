import { Grid2, TextField } from "@mui/material";
import { useAppSelector } from "../../../Redux/General/GetSelectors";
import SearchPatientField from "./SearchPatientField";
import { selectCurPiz } from "../../../Redux/PatientManager/PatientManagerSlice";



export default function OverviewHeader() {

    return (
        <Grid2 container>
            <Grid2 size={2} >
                <CurrentPatient />
            </Grid2>
            <Grid2 size={7}>

            </Grid2>
            <Grid2 size={3}>
                <SearchPatientField />
            </Grid2>
        </Grid2>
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
            />
    )
}
