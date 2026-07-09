import { Stack } from "@mui/material"
import {FormComponent} from "../../PatientManager/DetailView/ProcessManager/FormComponents/FormComponent"
import StepperComponent from "../../PatientManager/DetailView/ProcessManager/FormComponents/StepperComponent"
import { useProcessBuilderContext } from "../ProcessBuilderContext/ProcessBuilderContext"
import useRecursiveFormApi from "../../PatientManager/DetailView/ProcessManager/FieldComponents/RecursiveForms/RecursiveFormApi"


export default function ProcessPreviewMainView() {

    const {processTemplate, curFormTemplate, changeRootForm, persistField} = useProcessBuilderContext()

    const handleFormChange = (formId: string) => {

        alert("Form change in preview, form id: " + formId + " \nProbably needs update for RecursiveFormFields")
        const newForm = processTemplate.forms.find(f => f.form_id === formId)
        if (!newForm) return
        changeRootForm(newForm)
    }

    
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
            <FormComponent
                curForm={curFormTemplate}
                recursiveFormController={useRecursiveFormApi()}
                persistField={persistField}
                updateFieldValue={null}
            />
        </Stack>
    );
}



