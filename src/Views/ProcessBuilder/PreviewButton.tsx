import { Button } from "@mui/material";
import { useProcessBuilderContext } from "./ProcessBuilderContext/ProcessBuilderContext";
import { useTranslation } from "react-i18next";


    export function PreviewTemplateButton() {

    const {isPreview, setIsPreview} = useProcessBuilderContext()
    const { t } = useTranslation();

    return (
            
        <Button
            variant={isPreview ? "contained" : "outlined"}
            color="primary"
            fullWidth
            children={
                isPreview ? t("common.buttons.edit") : t("common.buttons.preview")
            }
            onClick={() => {
                setIsPreview(!isPreview)
            }}
        />
    )


}
