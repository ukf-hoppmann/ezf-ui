import { useEffect, useState } from "react"
import { v4 as uuidv4 } from "uuid"
import { IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities"
import { createBaseRecursiveFormApi } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/RecursiveForms/BaseRecursiveFormApi"
import type { RecursiveFormApi, RecursiveFormController, UpdateChildFormArgs } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/RecursiveForms/RecursiveFormApiTypes"
import { findFormById } from "../ProcessBuilderContext/ProcessBuilderUtils"
import { useModals } from "../../Basics/RootLayout/Modals/ModalProvider"
import { useTranslation } from "react-i18next"

type UseBuilderRecursiveFormApiProps = {
    processTemplate: IProcess
    rootForm: IForm | null
}

function ensureFormValueId(form: IForm): string {
    return form.form_value_id ?? uuidv4()
}

function preparePreviewForm(form: IForm, parentFormValueId: string | null = null): IForm {
    const preparedForm: IForm = structuredClone(form)
    preparedForm.form_value_id = ensureFormValueId(preparedForm)
    preparedForm.parent_form_value_id = parentFormValueId ?? preparedForm.parent_form_value_id

    preparedForm.form_fields = preparedForm.form_fields?.map((field) => ({
        ...field,
        child_forms: field.child_forms?.map((childForm) =>
            preparePreviewForm(childForm, preparedForm.form_value_id ?? null)
        ) ?? field.child_forms,
    }))

    return preparedForm
}

function findPreparedChildForm(field: IFormField, childFormValueId: string): IForm | null {
    return field.child_forms?.find((childForm) => childForm.form_value_id === childFormValueId) ?? null
}

export default function useBuilderRecursiveFormApi(props: UseBuilderRecursiveFormApiProps): RecursiveFormController {
    const { processTemplate, rootForm } = props
    const [previewRootForm, setPreviewRootForm] = useState<IForm | null>(
        rootForm ? preparePreviewForm(rootForm) : null
    )
    const [recursiveFormSet, setRecursiveFormSet] = useState<Record<string, IForm>>({})
    const [recursiveFormIdList, setRecursiveFormIdList] = useState<string[]>([])

    const {openAlert} = useModals()
    const {t} = useTranslation()

    useEffect(() => {
        setPreviewRootForm(rootForm ? preparePreviewForm(rootForm) : null)
        setRecursiveFormSet({})
        setRecursiveFormIdList([])
    }, [rootForm])

    const getCurrentRootForm = (): IForm | null => {
        return previewRootForm
    }

    const addForm = (form: IForm) => {
        if (!form.form_value_id) return

        setRecursiveFormSet((prev) => ({
            ...prev,
            [form.form_value_id!]: form,
        }))

        setRecursiveFormIdList((prev) =>
            prev.includes(form.form_value_id!)
                ? prev
                : [...prev, form.form_value_id!]
        )
    }

    const updateChildForm = ({ updatedForm }: UpdateChildFormArgs) => {
        if (!updatedForm.form_value_id) return

        setRecursiveFormSet((prev) => ({
            ...prev,
            [updatedForm.form_value_id!]: updatedForm,
        }))
    }

    const removeFormById = ({formValueId}: {formValueId: string, refetch?: boolean}) => {
        setRecursiveFormSet((prev) => {
            const next = { ...prev }
            delete next[formValueId]
            return next
        })

        setRecursiveFormIdList((prev) => prev.filter((id) => id !== formValueId))
    }

    const clearAllForms = () => {
        setRecursiveFormSet({})
        setRecursiveFormIdList([])
    }

    const refetchChildForm = () => {}
    const refetchRootForm = () => {}
    const setChildFormPersistedById = () => {}
    const isChildPersistedById = () => true
    const isRootPersisted = () => true

    const baseApi = createBaseRecursiveFormApi({
        recursiveFormSet,
        recursiveFormIdList,
        getCurrentRootForm,
        getProcessForms: () => processTemplate.forms,
        addForm,
        removeFormById,
        refetchChildForm,
        refetchRootForm,
        updateChildForm,
        setChildFormPersistedById,
    })

    const fetchNextForm = async (
        nextChildId: string,
        addFormToApi: boolean,
        setSelectedChildFormValueId: (formValueId: string | undefined) => void,
        field: IFormField
    ) => {
        const nextChild = findPreparedChildForm(field, nextChildId)
        if (!nextChild) return undefined

        const fetchedForm = structuredClone(nextChild)

        if (addFormToApi && fetchedForm.form_value_id) {
            setSelectedChildFormValueId(fetchedForm.form_value_id)
            addForm(fetchedForm)
        }

        return fetchedForm
    }

    const fetchEmptyTemplateForm = async (
        formId: string | undefined,
        parentFormValueId: string | null,
        setSelectedChildFormValueId: (formValueId: string | undefined) => void
    ) => {
        if (!formId || !parentFormValueId) return

        const templateForm = findFormById(processTemplate, formId)
        if (!templateForm) return

        const newForm = preparePreviewForm(templateForm, parentFormValueId)
        newForm.form_value_id = uuidv4()

        addForm(newForm)
        setSelectedChildFormValueId(newForm.form_value_id)
    }

    const saveChildForm = async () => {

        openAlert({
            alertType: 'info',
            modalHeader: t('builder.nonSavingWarning.modalHeader'),
            userMessage: t('builder.nonSavingWarning.userMessage'),
        })

        return true
    }

    const recursiveFormApi: RecursiveFormApi = {
        ...baseApi,
        addForm,
        removeFormById,
        clearAllForms,
        setChildFormPersistedById,
        isChildPersistedById,
        isRootPersisted,
        fetchEmptyTemplateForm,
        fetchNextForm,
        refetchChildForm,
        saveChildForm,
    }

    return {
        recursiveFormSet,
        recursiveFormIdList,
        recursiveFormApi,
    }
}
