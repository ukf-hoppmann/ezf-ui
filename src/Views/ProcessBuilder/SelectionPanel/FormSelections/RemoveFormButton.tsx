import { RemoveCircle } from "@mui/icons-material";
import { Box, Button } from "@mui/material";
import { useTranslation } from "react-i18next";
import { slotPropsChoices, sxBuilder } from "../../../../Redux/Styling/SlotProps";
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext";




export function RemoveForm() {
    const { t } = useTranslation();
    const {curFormTemplate, persistForm, processTemplate, removeForm, navigationStack} = useProcessBuilderContext()

    const handleRemoveButtonClick = () => {
        if (!curFormTemplate) return;

        let formToRemove = structuredClone((processTemplate).forms.filter((form) => form.form_id === curFormTemplate.form_id)[0])
        if (formToRemove.active === null) {
            removeForm(formToRemove);
        } else{
            formToRemove.active = false
            formToRemove.form_position = -1
            formToRemove.form_fields = formToRemove.form_fields?.map(field => ({...field, active: false}))
            persistForm({updatedForm: formToRemove, setAsCurrentForm: true})
        }
    };


    return (
        <Button
            disabled={navigationStack.length > 0}
            variant="outlined"
            onClick={handleRemoveButtonClick}
            fullWidth
            children={
                <Box
                    sx={sxBuilder([slotPropsChoices.getHiddenOverflow])}
                >{t("general.buttons.remove")}</Box>
            }
            startIcon={<RemoveCircle />}
        />
    );
}


