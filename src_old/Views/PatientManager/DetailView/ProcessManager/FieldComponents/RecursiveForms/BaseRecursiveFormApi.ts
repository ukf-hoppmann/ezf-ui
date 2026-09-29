import { v4 as uuidv4 } from "uuid"
import logger from "../../../../../../General/Logging/logger"
import { FieldTypes, IForm, IFormField } from "../../../../../../Redux/Entities/ProcessManagerEntities"
import type { BaseRecursiveFormApi, BaseRecursiveFormApiAdapter } from "./RecursiveFormApiTypes"

export function createBaseRecursiveFormApi(adapter: BaseRecursiveFormApiAdapter): BaseRecursiveFormApi {
    const getParentValueId = (childFormValueId: string) => {
        const childIndex = adapter.recursiveFormIdList.indexOf(childFormValueId)
        if (childIndex > 0) return adapter.recursiveFormIdList[childIndex - 1]
        return null
    }

    const getCurrentFormValueId = () => {
        return adapter.recursiveFormIdList[adapter.recursiveFormIdList.length - 1] ?? null
    }

    const getFormById = (formValueId: string): IForm | null => {
        return adapter.recursiveFormSet[formValueId] ?? null
    }

    const getCurrentForm = (): IForm | null => {
        const formValueId = getCurrentFormValueId()
        if (!formValueId) return null
        return getFormById(formValueId)
    }

    const getCurrentRootForm = (): IForm | null => {
        return adapter.getCurrentRootForm()
    }

    const getParentFieldByFormValueId = (formValueId: string): IFormField | null => {
        const childForm = adapter.recursiveFormSet[formValueId]
        if (!childForm?.form_id) return null

        const parentFormValueId = childForm.parent_form_value_id
        let parentForm: IForm | null = null

        if (parentFormValueId) {
            parentForm = adapter.recursiveFormSet[parentFormValueId] ?? null
        }

        const rootForm = adapter.getCurrentRootForm()
        if (!parentForm && parentFormValueId && rootForm?.form_value_id === parentFormValueId) {
            parentForm = rootForm
        }

        const isParentField = (field: IFormField): boolean => {
            return (
                field.child_form_id === childForm.form_id ||
                field.child_forms?.some((fieldChildForm) =>
                    fieldChildForm.form_value_id === childForm.form_value_id ||
                    fieldChildForm.form_id === childForm.form_id
                ) === true
            )
        }

        if (!parentForm) {
            parentForm =
                adapter.getProcessForms()?.find((form) =>
                    form.form_fields?.some(isParentField)
                ) ?? null
        }

        if (!parentForm) return null

        return parentForm.form_fields?.find(isParentField) ?? null
    }

    const removeFormsFromIndex = (index: number) => {
        const formIdsToRemove = adapter.recursiveFormIdList.slice(index)
        const firstFormIdToRemove = formIdsToRemove[0]
        if (!firstFormIdToRemove) return

        formIdsToRemove.forEach((formId) => {
            adapter.removeFormById({ formValueId: formId, refetch: false })
        })

        const parentFormValueId = getParentValueId(firstFormIdToRemove)
        if (parentFormValueId) adapter.refetchChildForm(parentFormValueId)
        else adapter.refetchRootForm()
    }

    const removeLastForm = () => {
        const lastFormId = adapter.recursiveFormIdList[adapter.recursiveFormIdList.length - 1]
        if (!lastFormId) return
        adapter.removeFormById({ formValueId: lastFormId, refetch: true })
    }

    const replaceCurrentChildForm = ({newForm}: { newForm: IForm}): string | null => {
        const currentId = getCurrentFormValueId()
        if (!currentId) return null

        const originalForm = adapter.recursiveFormSet[currentId]
        if (!originalForm) return null

        const replacementForm: IForm = structuredClone(newForm)
        if (!replacementForm.form_value_id || !replacementForm.parent_form_value_id) return null

        adapter.removeFormById({ formValueId: currentId, refetch: false })
        adapter.addForm(replacementForm, false)

        return replacementForm.form_value_id
    }

    const copyCurrentForm = () => {
        const curForm = getCurrentForm()
        if (!curForm || !curForm.form_value_id) return null

        const copiedForm = structuredClone(curForm)
        copiedForm.form_value_id = uuidv4()

        copiedForm.form_fields = copiedForm.form_fields?.map((field: IFormField) => {
            if (field.field_type === FieldTypes.Form) {
                field.child_forms = []
            }
            return field
        })

        return copiedForm
    }

    const setCurChildFormPersisted = (isPersisted: boolean) => {
        const formValueId = getCurrentFormValueId()
        if (!formValueId) return
        adapter.setChildFormPersistedById({ formValueId, isPersisted })
    }

    const updateFieldValue = (props: Parameters<BaseRecursiveFormApi["updateFieldValue"]>[0]) => {
        const { field, newValue } = props
        const formValueId = getCurrentForm()?.form_value_id

        if (!formValueId) {
            logger({
                logLevel: "error",
                message: "Form value ID is required to update field value in recursive form.",
                element: "RecursiveFormApi - updateFieldValue",
                action: "updateFieldValue",
            })
            return
        }

        const newField = { ...field }

        if (newValue === "" || newValue === null || newValue === undefined) {
            newField.field_value = null
        } else if (field.field_regex_restriction) {
            const isValidInput = field.field_regex_restriction.test(newValue.toString())
            if (!isValidInput) return
            newField.field_value = newValue
        } else {
            newField.field_value = newValue
        }

        const currentForm = adapter.recursiveFormSet[formValueId]
        if (!currentForm) return

        const newForm = {
            ...currentForm,
            form_fields: currentForm.form_fields?.map((formField) =>
                formField.field_id === newField.field_id ? newField : formField
            ),
        }

        adapter.updateChildForm({ updatedForm: newForm, isPersisted: false })
    }

    const persistField = (newField: IFormField, setIsPersisted: boolean) => {
        const formValueId = getCurrentFormValueId()
        if (!formValueId) return

        const currentForm = adapter.recursiveFormSet[formValueId]
        if (!currentForm) return

        const newForm = {
            ...currentForm,
            form_fields: currentForm.form_fields?.map((field) =>
                field.field_id === newField.field_id ? newField : field
            ),
        }

        adapter.updateChildForm({ updatedForm: newForm, isPersisted: !setIsPersisted })
    }

    return {
        getParentFieldByFormValueId,
        getCurrentForm,
        getCurrentRootForm,
        getCurrentFormValueId,
        getFormById,
        updateFieldValue,
        persistField,
        removeLastForm,
        removeFormsFromIndex,
        copyCurrentForm,
        replaceCurrentChildForm,
        setCurChildFormPersisted,
    }
}
