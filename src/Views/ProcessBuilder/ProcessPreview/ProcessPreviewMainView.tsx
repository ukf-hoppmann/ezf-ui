import { Stack } from "@mui/material"
import { useRecursiveFormApi } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/FormRecursionField"
import FormFields from "../../PatientManager/DetailView/ProcessManager/FormComponents/FormComponent"
import StepperComponent from "../../PatientManager/DetailView/ProcessManager/FormComponents/StepperComponent"
import { useFormTemplateContext, useProcessTemplateContext } from "../ProcessBuilderContext"


export default function ProcessPreviewMainView() {

    const {processTemplate} = useProcessTemplateContext()
    const {curFormTemplate, changeForm} = useFormTemplateContext()


    const handleFormChange = (formId: string) => {

        alert("Form change in preview, form id: " + formId + " \nProbably needs update for RecursiveFormFields")
        const newForm = processTemplate.forms.find(f => f.form_id === formId)
        if (!newForm) return
        changeForm(newForm)
    }


    // Prepare recursive form list and API for handling nested forms
    const [_, recursiveFormApi] = useRecursiveFormApi()
    

    console.log("CurFormTemplate", curFormTemplate);
    
    return (
        (!processTemplate || !curFormTemplate) ? <></> :
        <Stack spacing={2}>
            <StepperComponent
                curForm={curFormTemplate}
                curProcess={processTemplate}
                handleFormChange={handleFormChange}
                isFormPersisted={true}
                requireActive={false}
                disableNavigation={false}
            />
            <FormFields
                curForm={curFormTemplate}
                recursiveFormApi={recursiveFormApi}
                
            />
        </Stack>
    );
}



