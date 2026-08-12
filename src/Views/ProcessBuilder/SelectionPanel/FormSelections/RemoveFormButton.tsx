import { RemoveCircle } from "@mui/icons-material";
import { Box, Button } from "@mui/material";
import { useTranslation } from "react-i18next";
import { slotPropsChoices, sxBuilder } from "../../../../Redux/Styling/SlotProps";
import { useProcessBuilderContext } from "../../ProcessBuilderContext/ProcessBuilderContext";
import { reassignFormPositions, removeFormById, replaceFormById, sortFormsByPosition } from "../../ProcessBuilderContext/ProcessBuilderUtils";
import { IForm, IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";




export function RemoveForm() {
    const { t } = useTranslation();
    const {curFormTemplate, processTemplate, navigationStack, setProcessTemplate} = useProcessBuilderContext()

    const handleRemoveButtonClick = () => {
        if (!curFormTemplate) return;

        let processTemplateCopy: IProcess = structuredClone(processTemplate)

        let formToRemove = structuredClone((processTemplate).forms.filter((form) => form.form_id === curFormTemplate.form_id)[0])
        if (formToRemove.active === null) {
            processTemplateCopy = removeFormById({process: processTemplate, formId: formToRemove.form_id})
        } else{
            formToRemove.active = false
            formToRemove.form_position = -1
            formToRemove.form_fields = formToRemove.form_fields?.map(field => ({...field, active: false}))
            processTemplateCopy = replaceFormById({process: processTemplateCopy, formToReplace: formToRemove})
        }

        processTemplateCopy = {
            ... processTemplateCopy,
            forms: reassignFormPositions(sortFormsByPosition(processTemplateCopy.forms)),
        }

        setProcessTemplate(processTemplateCopy)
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
                >{t("common.buttons.remove")}</Box>
            }
            startIcon={<RemoveCircle />}
        />
    );
}


