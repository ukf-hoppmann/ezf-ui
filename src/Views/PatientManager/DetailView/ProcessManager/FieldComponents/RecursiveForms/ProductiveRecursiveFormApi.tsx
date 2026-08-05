import { useTranslation } from "react-i18next"
import { v4 as uuidv4 } from "uuid"
import logger, { objectLogger } from "../../../../../../General/Logging/logger"
import { usePostChildFormValuesMutation } from "../../../../../../Redux/Api/PatientManager/PatientManagerApi"
import { addRecursiveForm, childFormsSelectors, clearRecursiveForms, removeRecursiveForm, setChildFormPersisted, setCurForm, updateRecursiveForm } from "../../../../../../Redux/Api/PatientManager/PatientManagerSlice"
import { IForm, IFormField } from "../../../../../../Redux/Entities/ProcessManagerEntities"
import { useAppDispatch, useAppSelector } from "../../../../../../Redux/ReduxStore"
import { fetchChildFormBuilder, fetchFormBuilder, IFetchFormBuilder } from "../../../../../Basics/FunctionalElements/TemplateLoader"
import { useModals } from "../../../../../Basics/RootLayout/Modals/ModalProvider"
import { validateForm } from "../../Utils/validateEntries"
import { createBaseRecursiveFormApi } from "./BaseRecursiveFormApi"
import type { RecursiveFormApi, RecursiveFormController, UpdateChildFormArgs } from "./RecursiveFormApiTypes"

export default function useRecursiveFormApi(): RecursiveFormController {
    const recursiveFormIdList = useAppSelector(childFormsSelectors.selectIds)
    const recursiveFormSet: Record<string, IForm> = useAppSelector(childFormsSelectors.selectEntities)
    const curProcess = useAppSelector((state) => state.patientManager.curProcess)
    const curRootForm = useAppSelector((state) => state.patientManager.curForm)
    const patManagerState = useAppSelector((state) => state.patientManager)
    const dispatch = useAppDispatch()
    const childForms = useAppSelector(childFormsSelectors.selectEntities)
    const { openAlert } = useModals()
    const curPatient = useAppSelector((state) => state.patientManager.curPatient)
    const [postChildFormValues] = usePostChildFormValuesMutation()
    const { t } = useTranslation()

    const getParentValueId = (childFormValueId: string) => {
        const childIndex = recursiveFormIdList.indexOf(childFormValueId)
        if (childIndex > 0) return recursiveFormIdList[childIndex - 1]
        return null
    }

    const getCurrentFormValueId = () => {
        return recursiveFormIdList[recursiveFormIdList.length - 1] ?? null
    }

    const getCurrentFormForRefetch = (): IForm | null => {
        const formValueId = getCurrentFormValueId()
        if (!formValueId) return null
        return recursiveFormSet[formValueId] ?? null
    }

    const getCurrentRootForm = (): IForm | null => {
        return curRootForm
    }

    const addForm = (form: IForm, isPersisted: boolean = true) => {
        dispatch(addRecursiveForm({ form, isPersisted }))
    }

    const updateChildForm = ({ updatedForm, isPersisted }: UpdateChildFormArgs) => {
        dispatch(updateRecursiveForm({ form: updatedForm, isPersisted }))
    }

    const clearAllForms = () => {
        dispatch(clearRecursiveForms())
    }

    const setChildFormPersistedById = ({formValueId, isPersisted}: {formValueId: string, isPersisted: boolean}) => {
        dispatch(setChildFormPersisted({ formValueId, isPersisted }))
    }

    const isChildPersistedById = (formValueId: string): boolean => {
        return childForms[formValueId]?.isPersisted ?? false
    }

    const isRootPersisted = (): boolean => {
        return patManagerState.isFormPersisted
    }

    const refetchChildForm = (childFormValueId: string | null) => {
        const curForm = childFormValueId
            ? recursiveFormSet[childFormValueId]
            : getCurrentFormForRefetch()

        if (recursiveFormIdList.length === 0 || !curForm) return

        if (
            !curForm.form_id ||
            !curForm.parent_form_value_id ||
            !curForm.form_value_id ||
            !curProcess?.process_value_id
        ) return

        fetchChildFormBuilder({
            pid: curProcess.process_value_id,
            fid: curForm.form_id,
            pfvid: curForm.parent_form_value_id,
            cfvid: curForm.form_value_id,
            template: false,
            includeInactives: false,
        }, dispatch)
        .then((result: IForm[] | undefined) => {
            if (result && result.length > 0) {
                updateChildForm({ updatedForm: result[0], isPersisted: true })
            }
        })
    }

    const refetchRootForm = () => {
        if (!curRootForm?.form_id || !curProcess?.process_value_id) return

        fetchFormBuilder({
            pid: curProcess.process_value_id,
            fid: curRootForm.form_id,
            template: false,
            includeInactives: false,
        }, dispatch)
        .then((result: IForm | undefined) => {
            if (result) {
                dispatch(setCurForm({ form: result, newForm: true }))
            }
        })
    }

    const removeFormById = ({formValueId, refetch = true}: {formValueId: string, refetch?: boolean}) => {
        if (refetch) {
            const parentValueId = getParentValueId(formValueId)
            if (parentValueId) refetchChildForm(parentValueId)
            else refetchRootForm()
        }

        dispatch(removeRecursiveForm(formValueId))
    }

    const fetchNextForm = async (
        nextChildId: string,
        addFormToApi: boolean,
        setSelectedChildFormValueId: (formValueId: string | undefined) => void,
        field: IFormField
    ) => {
        const nextChild = field.child_forms?.find((child) => child.form_value_id === nextChildId)

        if (
            !nextChild?.form_id ||
            !nextChild.parent_form_value_id ||
            !nextChild.form_value_id ||
            !curProcess?.process_value_id
        ) return

        let fetchedForm: IForm | undefined
        await fetchChildFormBuilder({
            pid: curProcess.process_value_id,
            fid: nextChild.form_id,
            pfvid: nextChild.parent_form_value_id,
            cfvid: nextChild.form_value_id,
            template: false,
            includeInactives: false,
        }, dispatch)
        .then((result: IForm[] | undefined) => {
            if (result && result.length > 0) {
                fetchedForm = result[0]
                if (addFormToApi) {
                    setSelectedChildFormValueId(nextChild.form_value_id)
                    addForm(result[0])
                }
            } else {
                logger({
                    action: "FormRecursionField - fetchNextForm",
                    message:
                        "No form returned from fetchChildFormBuilder for the selected child form. IDs - pid: " +
                        curProcess?.process_value_id +
                        ", fid: " +
                        nextChild?.form_id +
                        ", pfvid: " +
                        nextChild?.parent_form_value_id +
                        ", cfvid: " +
                        nextChild?.form_value_id,
                    element: "FormRecursionField",
                    logLevel: "error",
                })
            }
        })

        return fetchedForm ?? undefined
    }

    const fetchEmptyTemplateForm = async (
        formId: string | undefined,
        parentFormValueId: string | null,
        setSelectedChildFormValueId: (formValueId: string | undefined) => void,
    ) => {
        if (!formId) return

        const fetchParams: IFetchFormBuilder = {
            template: true,
            pid: curProcess?.process_id ?? "",
            fid: formId,
            includeInactives: false,
        }

        console.log("HI", fetchParams)

        await fetchFormBuilder(fetchParams, dispatch).then((result) => {
            if (result && parentFormValueId) {
                const newForm: IForm = structuredClone(result)
                newForm.form_value_id = uuidv4()
                newForm.parent_form_value_id = parentFormValueId

                addForm(newForm, false)
                setSelectedChildFormValueId(newForm.form_value_id)
            } else {
                logger({
                    action: "FormRecursionField - fetchEmptyTemplateForm",
                    message:
                        "No form returned from fetchFormBuilder when fetching empty template form for new child form entry. ID: " +
                        formId,
                    element: "FormRecursionField",
                    logLevel: "error",
                })
            }
        })
    }

    const baseApi = createBaseRecursiveFormApi({
        recursiveFormSet,
        recursiveFormIdList,
        getCurrentRootForm,
        getProcessForms: () => curProcess?.forms,
        addForm,
        removeFormById,
        refetchChildForm,
        refetchRootForm,
        updateChildForm,
        setChildFormPersistedById,
    })

    const saveChildForm = async ({childFormValueId}: {childFormValueId: string}): Promise<boolean> => {
        const currentForm = baseApi.getFormById(childFormValueId)
        if (!curProcess || !curPatient || !curProcess.process_id || !currentForm) return false

        const formValidationResult = validateForm(currentForm)
        const userMessage = () => {
            const bulletPoints = [...formValidationResult.errorSet]
                .map((error) => `• ${error}`)
                .join("\n")
            return t("errors.validationErrors.userMessage") + "\n\n" + bulletPoints
        }

        if (!formValidationResult.isValid) {
            openAlert({
                alertType: "error",
                modalHeader: t("errors.validationErrors.modalHeader"),
                userMessage: userMessage(),
            })
            return false
        }

        const postArgs: Parameters<typeof postChildFormValues>[0] = {
            isNew: false,
            processValueId: curProcess.process_value_id ?? null,
            patientId: curPatient.id,
            processId: curProcess.process_id,
            childForm: currentForm,
        }

        console.log("Saving Privat Data: ", postArgs);

        try {
            await postChildFormValues(postArgs)
                .unwrap()
                .then((response) => {
                    if (response) {
                        openAlert({
                            alertType: 'error',
                            modalHeader: t('errors.savingErrors.modalHeader'),
                            userMessage: response.userMessage,
                            detailedMessage: response.detailedMessage

                        })
                    } else {
                        const curFormCopy = structuredClone(currentForm)
                        curFormCopy.form_fields?.forEach((field) => {
                            if (field.field_extensions) {
                                delete field.field_extensions
                            }
                        })
                        baseApi.replaceCurrentChildForm({ newForm: curFormCopy })
                        baseApi.setCurChildFormPersisted(true)
                    }
                })
            return true
        } catch (error) {
            objectLogger({
                logLevel: "error",
                element: "RecursiveFormView - handleSave",
                action: "Saving child form values failed",
                logObject: postArgs,
                message: "An error occurred while saving child form values",
            })
            return false
        }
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
