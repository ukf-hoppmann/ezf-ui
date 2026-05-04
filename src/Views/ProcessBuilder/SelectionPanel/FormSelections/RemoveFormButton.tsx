import { RemoveCircle } from "@mui/icons-material";
import { Button } from "@mui/material";
import { useProcessBuilderContext } from "../../ProcessBuilderContext";
import { useTranslation } from "react-i18next";




export function RemoveForm() {
    const { t } = useTranslation();
    const {curFormTemplate, updateFormInTemplate, processTemplate, removeForm, navigationStack} = useProcessBuilderContext()

    const handleRemoveButtonClick = () => {
        if (!curFormTemplate) return;

        let formToRemove = structuredClone((processTemplate).forms.filter((form) => form.form_id === curFormTemplate.form_id)[0])
        if (formToRemove.active === null) {
            console.log("Form is not persisted yet, cannot remove.");
            removeForm(formToRemove);
        } else{
            formToRemove.active = false
            formToRemove.form_position = -1
            formToRemove.form_fields = formToRemove.form_fields?.map(field => ({...field, active: false}))
            
            updateFormInTemplate(formToRemove);
        }
    };

    return (
        <Button
            disabled={navigationStack.length > 0}
            variant="outlined"
            onClick={handleRemoveButtonClick}
            fullWidth
            children={t("general.buttons.remove")}
            startIcon={<RemoveCircle />}
        />
    );
}


