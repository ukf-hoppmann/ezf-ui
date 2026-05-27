import { TextField } from "@mui/material";
import { useAppSelector } from "../../../../../Redux/ReduxStore";
import { slotPropsChoices, slotPropsBuilder } from "../../../../../Redux/Styling/SlotProps";
import { useTranslation } from "react-i18next";


export default function CurrentPatient() {
    const curPatient = useAppSelector(state => state.patientManager.curPatient)
    const { t } = useTranslation();

    let patValue = "";
    if (curPatient)
        patValue = curPatient?.first_name + " " + curPatient?.last_name + " (" + curPatient.primary_hospital_id + ")"
    return (
        <TextField
                size="small"
                variant="standard"
                value={patValue}
                disabled
                label={t("general.smallElements.currentPatient")}
                slotProps={slotPropsBuilder([slotPropsChoices.removeUnderline])}
                fullWidth
            />
    )
}
