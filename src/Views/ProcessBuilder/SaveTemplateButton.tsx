import { Button } from "@mui/material";
import { usePostProcessTemplateMutation } from "../../Redux/Api/PatientManager/PatientManagerApi";
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { useAppDispatch } from "../../Redux/ReduxStore";
import { useProcessBuilderContext } from "./ProcessBuilderContext";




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

    const {processTemplate, persistCurrentForm, curFormTemplate} = useProcessBuilderContext()
    const [postProcessTemplate] = usePostProcessTemplateMutation()
    const dispatch = useAppDispatch()

    const handleSave = async () => {


        const templateData = setFormAndFieldNames(processTemplate)
        
        console.clear()
        console.log("Saving Template: ", processTemplate);

        // processTemplate.forms.filter(
        //     form => form.form_fields?.filter(
        //         field => {
        //             field.field_type === "form"
        //             console.log("Nested form found: ", field);
        //         }
        //     )
        // )
        
        // console.log(processTemplate.forms.filter(form => form.form_fields?.filter(field => field.field_type === "form")));
        // console.log(curFormTemplate);
        
        

        // const blub = processTemplate.forms?.map(form => form.form_fields?.map(field => field.field_type === 'form' ? field.child_form?.form_id : null))

        // console.log("BLUB", blub);
        
        // function getAllFormIdsWithDepth(forms: IForm[] | undefined, depth = 1): { form_id: string; depth: number }[] {
        //     if (!forms) return [];
        //     let result: { form_id: string; depth: number }[] = [];
        //     for (const form of forms) {
        //         if (form.form_id) {
        //             result.push({ form_id: form.form_id, depth });
        //         }
        //         if (form.form_fields) {
        //             for (const field of form.form_fields) {
        //                 if (field.field_type === "form" && field.child_form) {
        //                     result = result.concat(getAllFormIdsWithDepth([field.child_form], depth + 1));
        //                 }
        //             }
        //         }
        //     }
        //     return result;
        // }

        // const allFormIdsWithDepth = getAllFormIdsWithDepth(processTemplate.forms);
        // console.log("All form_ids with depth:", allFormIdsWithDepth);


        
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




/**
 * This function sets the form_name and field_name for each form and field in the process template.
 * The form_name is set to the process_name + form_label, and the field_name is set to process_name + form_label + field_label.
 * This is necessary for the backend to be able to identify the forms and fields correctly when saving the template.
 * @param processTemplate 
 * @returns 
 */
function setFormAndFieldNames(processTemplate: IProcess): IProcess {
    const delim = "|$|";

    const sanitizeLabel = (label: string | null | undefined): string => {
        return label ?? "";
    };

    const updateFormNamesRecursively = (form: IForm, parentPath: string[]) => {
        const currentFormPath = [...parentPath, sanitizeLabel(form.form_label)].filter(Boolean);
        form.form_name = [processTemplate.process_name, ...currentFormPath].join(delim);

        form.form_fields?.forEach((field: IFormField) => {
            const currentFieldPath = [...currentFormPath, sanitizeLabel(field.field_label)].filter(Boolean);
            field.field_name = [processTemplate.process_name, ...currentFieldPath].join(delim);

            if (field.child_form) {
                updateFormNamesRecursively(field.child_form, currentFieldPath);
            }
        });
    };

    processTemplate.forms?.forEach((form: IForm) => {
        updateFormNamesRecursively(form, []);
    });

    return processTemplate;
}

// function setFormAndFieldNames(processTemplate: IProcess): IProcess {

//     const delim = "|$|"

//     processTemplate.forms.forEach((form: IForm) => {
//         form.form_name = processTemplate.process_name + delim + form.form_label;
//         form.form_fields?.forEach((field: IFormField) => {
//             field.field_name = processTemplate.process_name + delim + form.form_label + delim + field.field_label;
//         });
//     });

//     return processTemplate;
// }