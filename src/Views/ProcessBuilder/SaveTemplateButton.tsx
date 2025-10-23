import { Button } from "@mui/material";
import logger, { objectLogger } from "../../General/Logging/logger";
import { IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { usePostProcessTemplateMutation } from "../../Redux/PatientManager/PatientManagerApi";



interface ISaveTemplateButtonProps {
    templateData: IProcess;
}
export function SaveTemplateButton({ templateData }: ISaveTemplateButtonProps) {

    const [postProcessTemplate] = usePostProcessTemplateMutation()

    const handleSave = () => {
        objectLogger({
            logObject: templateData,
            element: "SaveTemplateButton",
            action: "Saving Process Template",
            // post: false
        })

        logger({
            element: "SaveTemplateButton",
            action: "Saving Process Template",
            message: `Saving Process Template: ${templateData.process_name}`
        })

        // postProcessTemplate({processTemplate: [templateData]})
    }

    return (
        <Button
            variant="outlined"
            onClick={handleSave}
            fullWidth
            children={"Save Process Template"}
        />
    );
}