import { Stack } from "@mui/material"
import {FormComponent} from "../../PatientManager/DetailView/ProcessManager/FormComponents/FormComponent"
import StepperComponent from "../../PatientManager/DetailView/ProcessManager/FormComponents/StepperComponent"
import { useProcessBuilderContext } from "../ProcessBuilderContext/ProcessBuilderContext"
import { RecursiveFormView } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/RecursiveForms/RecursiveFormChildView"
import useBuilderRecursiveFormApi from "./BuilderRecursiveFormApi"


export default function ProcessPreviewMainView() {

    const {processTemplate, curFormTemplate, changeRootForm} = useProcessBuilderContext()
    const recursiveFormController = useBuilderRecursiveFormApi({
        processTemplate,
        rootForm: curFormTemplate,
    })
    const {recursiveFormApi, recursiveFormIdList} = recursiveFormController
    const lastRecursiveFormId = recursiveFormIdList[recursiveFormIdList.length - 1]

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
            {
                lastRecursiveFormId
                    ? <RecursiveFormView
                        childFormValueId={lastRecursiveFormId}
                        recursiveFormController={recursiveFormController}
                    />
                    : <FormComponent
                        curForm={recursiveFormApi.getCurrentRootForm()}
                        recursiveFormController={recursiveFormController}
                        persistField={recursiveFormApi.persistField}
                        updateFieldValue={null}
                    />
            }
        </Stack>
    );
}


