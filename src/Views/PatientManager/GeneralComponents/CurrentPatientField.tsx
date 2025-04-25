import { TextField } from "@mui/material";
import { useAppSelector } from "../../../Redux/General/GetSelectors";
import { slotPropsChoices, slotPropsBuilder, sxBuilder, sxChoices } from "../../../Redux/Styling/SlotProps";
import { getCurPiz } from "../../../Redux/PatientManager/PatientManagerSlice";


export default function CurrentPatient() {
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
                slotProps={slotPropsBuilder([slotPropsChoices.removeUnderline])}
                fullWidth
                sx={sxBuilder([sxChoices.fullWidth])}
            />
    )
}
