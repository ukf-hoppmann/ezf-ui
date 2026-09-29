import { Stack } from "@mui/material"
import { useMemo } from "react"
import {FormComponent} from "../../PatientManager/DetailView/ProcessManager/FormComponents/FormComponent"
import StepperComponent from "../../PatientManager/DetailView/ProcessManager/FormComponents/StepperComponent"
import { useProcessBuilderContext } from "../ProcessBuilderContext/ProcessBuilderContext"
import type { FormLocation } from "../ProcessBuilderContext/ProcessBuilderContext"
import { RecursiveFormView } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/RecursiveForms/RecursiveFormChildView"
import useBuilderRecursiveFormApi from "./BuilderRecursiveFormApi"
import type { IForm, IProcess } from "../../../Redux/Entities/ProcessManagerEntities"


export default function ProcessPreviewMainView() {

    const {
        processTemplate,
        curFormTemplate,
        currentFormLocation,
        navigationStack,
        changeRootForm,
        setFormNavigationPath,
    } = useProcessBuilderContext()
    const navigationPath = useMemo(
        () => [
            ...navigationStack.map((entry) => entry.location),
            ...(currentFormLocation ? [currentFormLocation] : []),
        ],
        [navigationStack, currentFormLocation]
    )
    const rootLocation = navigationPath.find((location) => location.kind === "root")
    const previewRootForm = rootLocation
        ? processTemplate.forms.find((form) => form.form_id === rootLocation.formId) ?? curFormTemplate
        : curFormTemplate

    if (!curFormTemplate || !previewRootForm) return <></>

    return (
        <ProcessPreviewContent
            key={previewRootForm.form_id}
            processTemplate={processTemplate}
            previewRootForm={previewRootForm}
            navigationPath={navigationPath}
            onNavigationPathChange={setFormNavigationPath}
            changeRootForm={changeRootForm}
        />
    )
}

type ProcessPreviewContentProps = {
    processTemplate: IProcess
    previewRootForm: IForm
    navigationPath: FormLocation[]
    onNavigationPathChange: (path: FormLocation[]) => void
    changeRootForm: (nextForm: IForm) => void
}

function ProcessPreviewContent(props: ProcessPreviewContentProps) {
    const {
        processTemplate,
        previewRootForm,
        navigationPath,
        onNavigationPathChange,
        changeRootForm,
    } = props
    const recursiveFormController = useBuilderRecursiveFormApi({
        processTemplate,
        rootForm: previewRootForm,
        navigationPath,
        onNavigationPathChange,
    })
    const {recursiveFormApi, recursiveFormIdList} = recursiveFormController
    const lastRecursiveFormId = recursiveFormIdList[recursiveFormIdList.length - 1]

    const handleFormChange = (formId: string) => {

        const newForm = processTemplate.forms.find(f => f.form_id === formId)
        if (!newForm) return
        changeRootForm(newForm)
    }

    
    return (
        <Stack spacing={2}>
            <StepperComponent
                curForm={previewRootForm}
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
