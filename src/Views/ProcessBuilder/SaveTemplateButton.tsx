import { Button } from "@mui/material";
import { usePostProcessTemplateMutation } from "../../Redux/Api/PatientManager/PatientManagerApi";
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { useAppDispatch } from "../../Redux/ReduxStore";
import { useProcessTemplateContext } from "./ProcessBuilderContext";




/**
 * The SaveTemplateButton is a component that allows the user to save the current process template.
 * It takes the current process template as a prop and sends it to the backend to be saved as a new template.
 * It also handles the response from the backend and shows an alert message if there was an error.
 * 
 * @component
 * @param {IProcess} templateData - The current process template to be saved.
 * @returns {JSX.Element} The rendered SaveTemplateButton component.
 */
export function SaveTemplateButton() {

    const { processTemplate } = useProcessTemplateContext()
    const [postProcessTemplate] = usePostProcessTemplateMutation()
    const dispatch = useAppDispatch()

    const handleSave = () => {
        const templateData = setFormAndFieldNames(processTemplate)
        
        console.log("Saving Template: ", processTemplate);
        
        // postProcessTemplate({processTemplate: [templateData]})
        // .unwrap()
        // .then((response: any) => {
        //     if (response) {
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