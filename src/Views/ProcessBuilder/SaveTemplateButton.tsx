import { Button } from "@mui/material";
import { useTranslation } from "react-i18next";
import { usePostProcessTemplateMutation } from "../../Redux/Api/PatientManager/PatientManagerApi";
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { useProcessBuilderContext } from "./ProcessBuilderContext/ProcessBuilderContext";
import { useModals } from "../Basics/RootLayout/Modals/ModalProvider";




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

    const {processTemplate} = useProcessBuilderContext()
    const [postProcessTemplate] = usePostProcessTemplateMutation()
    const {openAlert} = useModals()
    const { t } = useTranslation();

    const handleSave = async () => {

        const templateData = setFormAndFieldNames(processTemplate)
        
        console.log("Process Template to save: ", templateData);

        templateData.forms.forEach((form: IForm) => console.log(form.form_label + " => " + form.form_position))

        // postProcessTemplate({processTemplate: [templateData]})
        // .unwrap()
        // .then((response: any) => {
        //     if (response) {
        //     let alertObject = structuredClone(response)
        //     alertObject.alertType = 'error'
        //     openAlert({ userMessage: alertObject.userMessage, alertType: alertObject.alertType, detailedMessage: alertObject.detailedMessage })
        //     }
        // })
    }

    return (
        <Button
            variant="outlined"
            onClick={handleSave}
            fullWidth
            children={t("common.buttons.save")}
        />
    );
}




/**
 * This function sets the form_name and field_name for each form and field in the process template.
 * The form_name is set to the process_name + form_label, and the field_name is set to process_name + form_label + field_label.
 * This is necessary for the backend to be able to identify the forms and fields correctly when saving the template.
 * @param processTemplate 
 * @returns 
 */
function setFormAndFieldNames(processTemplate: IProcess): IProcess {
    const delim = "|$|";
    let processTemplateCopy = structuredClone(processTemplate)

    const sanitizeLabel = (label: string | null | undefined): string => {
        if (!label || label.trim() === "") {
            return "unnamed";
        }
        return label
    };

    const updateFormNamesRecursively = (form: IForm, parentPath: string[]) => {
        const currentFormPath = [...parentPath, sanitizeLabel(form.form_label)].filter(Boolean);
        form.form_name = [processTemplate.process_name, ...currentFormPath].join(delim);

        form.form_fields?.forEach((field: IFormField) => {
            const currentFieldPath = [...currentFormPath, sanitizeLabel(field.field_label)].filter(Boolean);
            field.field_name = [processTemplate.process_name, ...currentFieldPath].join(delim);

            if (field.child_forms) {
                field.child_forms.forEach((childForm) => {
                    childForm.form_label = `${sanitizeLabel(field.field_label)}_child_form`;
                    updateFormNamesRecursively(childForm, currentFieldPath);
                });
                // field.child_forms.form_label = `${sanitizeLabel(field.field_label)}_child_form`;
                // updateFormNamesRecursively(field.child_forms[0], currentFieldPath);
            }
        });
    };

    processTemplateCopy.forms?.forEach((form: IForm) => {
        updateFormNamesRecursively(form, []);
    });

    return processTemplateCopy;
}
