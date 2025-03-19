import { Stack, TextField } from "@mui/material";
import { useAppSelector } from "../../../Redux/General/GetSelectors";
import SearchPatientField from "./SearchPatientField";



export default function OverviewHeader() {

    return (
        <Stack
            direction='row'
            spacing={2}
        >
            <CurrentPatient />
            <SearchPatientField />
        </Stack>
    )
}







function CurrentPatient() {
    const curPiz = useAppSelector((state) => state.patientManager.curPiz)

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
