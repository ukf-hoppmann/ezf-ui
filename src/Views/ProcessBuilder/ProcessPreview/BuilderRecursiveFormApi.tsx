import { useState } from "react"
import { v4 as uuidv4 } from "uuid"
import { IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities"
import { createBaseRecursiveFormApi } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/RecursiveForms/BaseRecursiveFormApi"
import type { RecursiveFormApi, RecursiveFormController, UpdateChildFormArgs } from "../../PatientManager/DetailView/ProcessManager/FieldComponents/RecursiveForms/RecursiveFormApiTypes"
import { findFormById } from "../ProcessBuilderContext/ProcessBuilderUtils"
import { useModals } from "../../Basics/RootLayout/Modals/ModalProvider"
import { useTranslation } from "react-i18next"
import type { FormLocation } from "../ProcessBuilderContext/ProcessBuilderContext"

type UseBuilderRecursiveFormApiProps = {
    processTemplate: IProcess
    rootForm: IForm | null
    navigationPath: FormLocation[]
    onNavigationPathChange: (path: FormLocation[]) => void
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

type BuilderPreviewState = {
    previewRootForm: IForm | null
    recursiveFormSet: Record<string, IForm>
    recursiveFormIdList: string[]
}

function findPreparedChildFormByLocation(parentForm: IForm, location: FormLocation): IForm | null {
    if (location.kind !== "child") return null

    const parentField = parentForm.form_fields?.find(
        (field) => field.field_id === location.parentFieldId
    )

    return parentField?.child_forms?.find(
        (childForm) => childForm.form_id === location.formId
    ) ?? parentField?.child_forms?.[0] ?? null
}

function findParentFieldForChild(parentForm: IForm, childForm: IForm): IFormField | null {
    return parentForm.form_fields?.find((field) =>
        field.child_form_id === childForm.form_id ||
        field.child_forms?.some((fieldChildForm) =>
            fieldChildForm.form_value_id === childForm.form_value_id ||
            fieldChildForm.form_id === childForm.form_id
        ) === true
    ) ?? null
}

function createInitialPreviewState(rootForm: IForm | null, navigationPath: FormLocation[]): BuilderPreviewState {
    if (!rootForm) {
        return {
            previewRootForm: null,
            recursiveFormSet: {},
            recursiveFormIdList: [],
        }
    }

    const preparedRootForm = preparePreviewForm(rootForm)
    const nextRecursiveFormSet: Record<string, IForm> = {}
    const nextRecursiveFormIdList: string[] = []
    let parentForm = preparedRootForm

    navigationPath
        .filter((location) => location.kind === "child")
        .some((location) => {
            const childForm = findPreparedChildFormByLocation(parentForm, location)
            if (!childForm?.form_value_id) return true

            nextRecursiveFormSet[childForm.form_value_id] = childForm
            nextRecursiveFormIdList.push(childForm.form_value_id)
            parentForm = childForm
            return false
        })

    return {
        previewRootForm: preparedRootForm,
        recursiveFormSet: nextRecursiveFormSet,
        recursiveFormIdList: nextRecursiveFormIdList,
    }
}

export default function useBuilderRecursiveFormApi(props: UseBuilderRecursiveFormApiProps): RecursiveFormController {
    const { processTemplate, rootForm, navigationPath, onNavigationPathChange } = props
    const [initialPreviewState] = useState<BuilderPreviewState>(() =>
        createInitialPreviewState(rootForm, navigationPath)
    )
    const [previewRootForm] = useState<IForm | null>(initialPreviewState.previewRootForm)
    const [recursiveFormSet, setRecursiveFormSet] = useState<Record<string, IForm>>(initialPreviewState.recursiveFormSet)
    const [recursiveFormIdList, setRecursiveFormIdList] = useState<string[]>(initialPreviewState.recursiveFormIdList)

    const {openAlert} = useModals()
    const {t} = useTranslation()

    const getCurrentRootForm = (): IForm | null => {
        return previewRootForm
    }

    const getCurrentPreviewForm = (): IForm | null => {
        const currentFormValueId = recursiveFormIdList[recursiveFormIdList.length - 1]
        return currentFormValueId
            ? recursiveFormSet[currentFormValueId] ?? null
            : previewRootForm
    }

    const buildNavigationPathFromValueIds = (formValueIds: string[]): FormLocation[] => {
        if (!previewRootForm?.form_id) return []

        const path: FormLocation[] = [{
            kind: "root",
            formId: previewRootForm.form_id,
        }]
        let parentForm = previewRootForm

        for (const formValueId of formValueIds) {
            const childForm = recursiveFormSet[formValueId]
            if (!childForm?.form_id || !parentForm.form_id) break

            const parentField = findParentFieldForChild(parentForm, childForm)
            if (!parentField) break

            path.push({
                kind: "child",
                formId: childForm.form_id,
                parentFormId: parentForm.form_id,
                parentFieldId: parentField.field_id,
            })
            parentForm = childForm
        }

        return path
    }

    const emitNavigationPath = (path: FormLocation[]) => {
        onNavigationPathChange(path)
    }

    const emitOpenedChildNavigationPath = (childForm: IForm, parentField: IFormField | null) => {
        const parentForm = getCurrentPreviewForm()
        if (!parentForm?.form_id || !childForm.form_id || !parentField?.field_id) return

        emitNavigationPath([
            ...buildNavigationPathFromValueIds(recursiveFormIdList),
            {
                kind: "child",
                formId: childForm.form_id,
                parentFormId: parentForm.form_id,
                parentFieldId: parentField.field_id,
            },
        ])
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
        emitNavigationPath(buildNavigationPathFromValueIds([]))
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

    const removeLastForm = () => {
        if (recursiveFormIdList.length === 0) return

        const nextRecursiveFormIdList = recursiveFormIdList.slice(0, -1)
        baseApi.removeLastForm()
        emitNavigationPath(buildNavigationPathFromValueIds(nextRecursiveFormIdList))
    }

    const removeFormsFromIndex = (index: number) => {
        const nextRecursiveFormIdList = recursiveFormIdList.slice(0, index)
        baseApi.removeFormsFromIndex(index)
        emitNavigationPath(buildNavigationPathFromValueIds(nextRecursiveFormIdList))
    }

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
            emitOpenedChildNavigationPath(fetchedForm, field)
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
        emitOpenedChildNavigationPath(
            newForm,
            getCurrentPreviewForm()?.form_fields?.find((field) =>
                field.child_form_id === formId ||
                field.child_forms?.some((childForm) => childForm.form_id === formId) === true
            ) ?? null
        )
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
        removeLastForm,
        removeFormsFromIndex,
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
