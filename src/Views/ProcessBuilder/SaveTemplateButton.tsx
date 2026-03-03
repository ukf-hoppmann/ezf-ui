import { Button } from "@mui/material";
import { objectLogger } from "../../General/Logging/logger";
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { setAlertMessage } from "../../Redux/LoggingAndUserinteractions/UserAlertModalSlice";
import { usePostProcessTemplateMutation } from "../../Redux/PatientManager/PatientManagerApi";
import { useAppDispatch } from "../../Redux/ReduxStore";



interface ISaveTemplateButtonProps {
    templateData: IProcess;
}
export function SaveTemplateButton({ templateData }: ISaveTemplateButtonProps) {

    const [postProcessTemplate] = usePostProcessTemplateMutation()
    const dispatch = useAppDispatch()

    const handleSave = () => {
        templateData = setFormAndFieldNames(templateData)
        

        console.log("Saving template", templateData);
        console.log("Form order", templateData.forms.map(form => (form.form_name ?? "") + " " + form.form_position))
        

        // postProcessTemplate({processTemplate: [templateData]})
        // .unwrap()
        // .then((response) => {
        //     if (response) {
        //         objectLogger({
        //             logObject: response,
        //             element: "SaveTemplateButton",
        //             message: "Error when saving process template: \"" + response.userMessage + "\"",
        //             logLevel: "info",
        //             screen: true,
        //         })

        //     let alertObject = structuredClone(response)
        //     alertObject.alertType = 'error'
        //     dispatch(setAlertMessage({ alertObject: alertObject }))
        //     }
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

    const delim = "|$|"
    processTemplate.forms.forEach((form: IForm) => {
        form.form_name = processTemplate.process_name + delim + form.form_label;
        form.form_fields?.forEach((field: IFormField) => {
            field.field_name = processTemplate.process_name + delim + form.form_label + delim + field.field_label;
        });
    });

    return processTemplate;
}