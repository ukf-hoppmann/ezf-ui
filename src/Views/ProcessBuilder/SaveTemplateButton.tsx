import { Button } from "@mui/material";
import logger, { objectLogger, objectLoggerScreen } from "../../General/Logging/logger";
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { usePostProcessTemplateMutation } from "../../Redux/PatientManager/PatientManagerApi";



interface ISaveTemplateButtonProps {
    templateData: IProcess;
}
export function SaveTemplateButton({ templateData }: ISaveTemplateButtonProps) {

    const [postProcessTemplate] = usePostProcessTemplateMutation()

    const handleSave = () => {
        // console.clear()

        templateData = setFormAndFieldNames(templateData)
        
        objectLogger({
            logObject: templateData,
            element: "SaveTemplateButton",
            action: "Some Text",
            post: true,
            screen: true
        })

        postProcessTemplate({processTemplate: [templateData]})
        // .then((response) => {
        //     objectLoggerScreen({
        //         logObject: response,
        //         message: "Comeing from save template button"
        //     })
        // })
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





function setFormAndFieldNames(processTemplate: IProcess): IProcess {

    const delim = "|.|"
    processTemplate.forms.forEach((form: IForm) => {
        form.form_name = processTemplate.process_name + delim + form.form_label;
        form.form_fields?.forEach((field: IFormField) => {
            field.field_name = processTemplate.process_name + delim + form.form_label + delim + field.field_label;
        });
    });

    return processTemplate;
}