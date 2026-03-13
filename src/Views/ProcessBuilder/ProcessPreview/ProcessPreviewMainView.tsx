import { Stack } from "@mui/material"
import { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities"
import FormFields from "../../PatientManager/DetailView/ProcessManager/FormComponents/FormComponent"
import StepperComponent from "../../PatientManager/DetailView/ProcessManager/FormComponents/StepperComponent"
import { useRecursiveFormApi } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/FormRecursionField"
import { MultiOutletProvider } from "../../Basics/BasicElements/CustomOultetProvider/MultiOutletProvider"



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


    // Prepare recursive form list and API for handling nested forms
    const [recursiveFormList, recursiveFormApi] = useRecursiveFormApi()
    

    console.log("CurForm", curForm);
    
    return (
        (!processTemplate || !curForm) ? <></> :
            <Stack spacing={2}>
                
                <StepperComponent
                    curForm={curForm}
                    curProcess={processTemplate}
                    handleFormChange={handleFormChange}
                    isFormPersisted={true}
                    requireActive={false}
                    disableNavigation={false}
                />
                <FormFields
                    curForm={curForm}
                />
    

            </Stack>
    );
}



