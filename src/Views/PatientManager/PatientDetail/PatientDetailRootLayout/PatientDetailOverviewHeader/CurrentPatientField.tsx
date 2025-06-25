import { TextField } from "@mui/material";
import { useAppSelector } from "../../../../../Redux/ReduxStore";
import { slotPropsChoices, slotPropsBuilder, sxBuilder, sxChoices } from "../../../../../Redux/Styling/SlotProps";


export default function CurrentPatient() {
    const curPatient = useAppSelector(state => state.patientManager.curPatient)
    let patValue = "";
    if (curPatient)
        patValue = curPatient?.first_name + " " + curPatient?.last_name + " (" + curPatient.primary_hospital_id + ")"
    return (
        <TextField
                size="small"
                variant="standard"
                value={patValue}
                disabled
                label="current patient / piz"
                slotProps={slotPropsBuilder([slotPropsChoices.removeUnderline])}
                fullWidth
                sx={sxBuilder([sxChoices.fullWidth])}
            />
    )
}
