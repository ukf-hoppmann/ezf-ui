import { Stack } from "@mui/material"
import { useEffect } from "react"
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities"
import StepperComponent from "../../PatientManager/DetailView/ProcessManager/FormComponents/StepperComponents"
import FormFields from "../../PatientManager/DetailView/ProcessManager/FormComponents/FormFields"



// it is used to navigate between the forms
interface IProcessPreviewMainViewProps {
    processTemplate: IProcess | null
    curForm: IForm | null
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
}


export default function ProcessPreviewMainView({
    curForm,
    processTemplate,
    updateForm,
}: IProcessPreviewMainViewProps) {


    const handleFormChange = (formId: string) => {
        if (!processTemplate) return

        const newForm = processTemplate.forms.find(f => f.form_id === formId)
        if (!newForm) return

        updateForm({updatedForm: newForm, switchToNewForm: true, removeForm: false})
    }

    

    return (
        (!processTemplate || !curForm) ? <></> :
            <Stack spacing={2}>
                <StepperComponent
                    curForm={curForm}
                    curProcess={processTemplate}
                    handleFormChange={handleFormChange}
                    isFormPersisted={true}
                    requireActive={false}
                />
    
                <FormFields
                    curForm={curForm} 
                />
    

            </Stack>
    );
}