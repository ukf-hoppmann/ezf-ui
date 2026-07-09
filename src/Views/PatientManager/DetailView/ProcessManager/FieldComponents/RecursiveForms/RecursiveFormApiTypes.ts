import type { IForm, IFormField } from "../../../../../../Redux/Entities/ProcessManagerEntities"
import type { UpdateFieldValueProps } from "../FlexibleTypeFields"

export type SetSelectedChildFormValueId = (formValueId: string | undefined) => void

export type FetchNextForm = (
    nextChildId: string,
    addFormToApi: boolean,
    setSelectedChildFormValueId: SetSelectedChildFormValueId,
    field: IFormField
) => Promise<IForm | undefined>

export type FetchEmptyTemplateForm = (
    formId: string | undefined,
    parentFormValueId: string | null,
    setSelectedChildFormValueId: SetSelectedChildFormValueId
) => Promise<void>

export type UpdateChildFormArgs = {
    updatedForm: IForm
    isPersisted: boolean
}

export type BaseRecursiveFormApi = {
    getParentFieldByFormValueId: (formValueId: string) => IFormField | null
    getCurrentForm: () => IForm | null
    getCurrentRootForm: () => IForm | null
    getCurrentFormValueId: () => string | null
    getFormById: (childFormValueId: string) => IForm | null
    updateFieldValue: (props: UpdateFieldValueProps) => void
    persistField: (newField: IFormField, setIsPersisted: boolean) => void
    removeLastForm: () => void
    removeFormsFromIndex: (index: number) => void
    copyCurrentForm: () => IForm | null
    replaceCurrentChildForm: ({newForm}: { newForm: IForm}) => string | null
    setCurChildFormPersisted: (isPersisted: boolean) => void
}

export type ProductiveRecursiveFormApi = {
    fetchNextForm: FetchNextForm
    fetchEmptyTemplateForm: FetchEmptyTemplateForm
    refetchChildForm: (formId: string | null) => void
    addForm: (form: IForm, isPersisted?: boolean) => void
    removeFormById: ({formValueId, refetch}: {formValueId: string, refetch?: boolean}) => void
    clearAllForms: () => void
    setChildFormPersistedById: ({formValueId, isPersisted}: {formValueId: string, isPersisted: boolean}) => void
    isChildPersistedById: (formValueId: string) => boolean
    isRootPersisted: () => boolean
    saveChildForm: ({childFormValueId}: {childFormValueId: string}) => Promise<boolean>
}

export type RecursiveFormApi = BaseRecursiveFormApi & ProductiveRecursiveFormApi

export type RecursiveFormController = {
    recursiveFormSet: Record<string, IForm>
    recursiveFormIdList: string[]
    recursiveFormApi: RecursiveFormApi
}

export type BaseRecursiveFormApiAdapter = {
    recursiveFormSet: Record<string, IForm>
    recursiveFormIdList: string[]
    getCurrentRootForm: () => IForm | null
    getProcessForms: () => IForm[] | null | undefined
    addForm: (form: IForm, isPersisted?: boolean) => void
    removeFormById: ({formValueId, refetch}: {formValueId: string, refetch?: boolean}) => void
    refetchChildForm: (formId: string | null) => void
    refetchRootForm: () => void
    updateChildForm: (args: UpdateChildFormArgs) => void
    setChildFormPersistedById: ({formValueId, isPersisted}: {formValueId: string, isPersisted: boolean}) => void
}
