import { Button } from "@mui/material";
import { objectLogger } from "../../General/Logging/logger";
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { usePostProcessTemplateMutation } from "../../Redux/PatientManager/PatientManagerApi";



interface ISaveTemplateButtonProps {
    templateData: IProcess;
}
export function SaveTemplateButton({ templateData }: ISaveTemplateButtonProps) {

    const [postProcessTemplate] = usePostProcessTemplateMutation()

    const handleSave = () => {
        templateData = setFormAndFieldNames(templateData)
        
        objectLogger({
            logObject: templateData,
            element: "SaveTemplateButton",
            screen: true
        })



        postProcessTemplate({processTemplate: [templateData]}).then((response) => {
            console.log(response.error);
            
            console.log(response);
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





function setFormAndFieldNames(processTemplate: IProcess): IProcess {

    const delim = "|$|"
    processTemplate.forms.forEach((form: IForm) => {
        form.form_name = processTemplate.process_name + delim + form.form_label;
        form.form_fields?.forEach((field: IFormField) => {
            field.field_name = processTemplate.process_name + delim + form.form_label + delim + field.field_label;
        });
    });

    return processTemplate;
}