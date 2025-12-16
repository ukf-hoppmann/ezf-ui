import { Button } from "@mui/material";
import logger, { objectLogger, objectLoggerScreen } from "../../General/Logging/logger";
import { IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { usePostProcessTemplateMutation } from "../../Redux/PatientManager/PatientManagerApi";



interface ISaveTemplateButtonProps {
    templateData: IProcess;
}
export function SaveTemplateButton({ templateData }: ISaveTemplateButtonProps) {

    const [postProcessTemplate] = usePostProcessTemplateMutation()

    const handleSave = () => {
        console.clear()
        objectLogger({
            logObject: templateData,
            element: "SaveTemplateButton",
            action: "Some Tecxt",
            post: true,
            screen: true
        })

        // logger({
        //     element: "SaveTemplateButton",
        //     action: "Saving Process Template",
        //     message: `Saving Process Template: ${templateData.process_name}`
        // })

        postProcessTemplate({processTemplate: [templateData]}).then((response) => {
            objectLoggerScreen({
                logObject: response,
                message: "Comeing from save template button"
            })
        })
    }

    return (
        <Button
            variant="outlined"
            onClick={handleSave}
            fullWidth
            children={"Save Process"}
        />
    );
}