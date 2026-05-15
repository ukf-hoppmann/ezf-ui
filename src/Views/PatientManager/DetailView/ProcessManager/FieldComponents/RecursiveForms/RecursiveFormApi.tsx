import logger from "../../../../../../General/Logging/logger"
import { addRecursiveForm, childFormsSelectors, clearRecursiveForms, removeRecursiveForm, setChildFormPersisted, updateRecursiveForm } from "../../../../../../Redux/Api/PatientManager/PatientManagerSlice"
import { IForm, IFormField } from "../../../../../../Redux/Entities/ProcessManagerEntities"
import { useAppDispatch, useAppSelector } from "../../../../../../Redux/ReduxStore"
import { fetchChildFormBuilder } from "../../../../../Basics/FunctionalElements/TemplateLoader"
import { UpdateFieldValueProps } from "../FlexibleTypeFields"
import { v4 as uuidv4 } from 'uuid'

export type RecursiveFormApi = {
    refetchChildForm: (formId: string | null) => void
    addForm: (form: IForm, isPersisted?: boolean) => void
    removeFormById: (formId: string) => void
    getParentFieldByFormValueId: (formValueId: string) => IFormField | null
    getCurrentForm: () => IForm | null
    getCurrentFormValueId: () => string | null
    getFormById: (childFormValueId: string) => IForm | null
    clearAllForms: () => void
    updateFieldValue: (props: UpdateFieldValueProps) => void
    removeLastForm: () => void
    removeFormsFromIndex: (index: number) => void
    setChildFormPersistedById: ({formValueId, isPersisted}: {formValueId: string, isPersisted: boolean}) => void
    copyCurrentForm: () => IForm | null
    replaceCurrentChildForm: ({newForm}: { newForm: IForm}) => string | null
    setCurChildFormPersisted: (isPersisted: boolean) => void
    isChildPersistedById: (formValueId: string) => boolean
}

export type UseRecursiveFormApiReturnType = {
    recursiveFormSet: Record<string, IForm>,
    recursiveFormIdList: string[],
    recursiveFormApi: RecursiveFormApi,
}



export default function useRecursiveFormApi(): UseRecursiveFormApiReturnType {

    ////////////////////////////////////////////
    //////// Recursive form field logic ////////
    ////////////////////////////////////////////

    // const recursiveFormList = useAppSelector((state: RootState) => state.patientManager.childFormList)
    // const recursiveFormSet = useAppSelector((state: RootState) => state.patientManager.childFormMap)
    const recursiveFormIdList = useAppSelector(childFormsSelectors.selectIds)
    const recursiveFormSet: Record<string, IForm>   = useAppSelector(childFormsSelectors.selectEntities)
    const curProcess = useAppSelector(state => state.patientManager.curProcess)
    const curForm = useAppSelector(state => state.patientManager.curForm)
    const dispatch = useAppDispatch()
    const childForms = useAppSelector(childFormsSelectors.selectEntities)



    /**
     * Retruns the parent field based on the childs form value
     * @param formValueId the form value id of the child form, which is used to find the parent form and field
     * @returns the parent form field of the child form, or null if not found
     * 
     */

    const getParentFieldByFormValueId = (formValueId: string): IFormField | null => {
        const childForm = recursiveFormSet[formValueId]
        if (!childForm?.form_id) return null

        const parentFormValueId = childForm.parent_form_value_id
        let parentForm: IForm | null = null

        // 1) Parent aus childForms (tiefer als 1. Ebene)
        if (parentFormValueId) {
            parentForm = recursiveFormSet[parentFormValueId] ?? null
        }

        // 2) Fallback: aktuelle Root-Form
        if (!parentForm && parentFormValueId && curForm?.form_value_id === parentFormValueId) {
            parentForm = curForm
        }

        // // 3) Fallback: Root-Forms in curProcess
        // if (!parentForm && parentFormValueId && curProcess?.forms?.length) {
        //     parentForm =
        //         curProcess.forms.find(f => f.form_value_id === parentFormValueId) ??
        //         null
        // }

        // Optionaler Spezialfall:
        // Falls parent_form_value_id fehlt, versuche direkte Suche in Root-Forms
        if (!parentForm && curProcess?.forms?.length) {
            parentForm =
                curProcess.forms.find(f =>
                    f.form_fields?.some(field => field.child_form_id === childForm.form_id)
                ) ?? null
        }

        if (!parentForm) return null

        return parentForm.form_fields?.find(field => field.child_form_id === childForm.form_id) ?? null
    }


    // fetches the parent form field by the corresponding child field
    // const getParentFormFieldByChildFieldId = (childFormValueId: string): IFormField | null => {
    //     console.log("ChildFiledId: ", childFormValueId);
    //     console.log("List: ", recursiveFormIdList);
    //     console.log("SET: ", recursiveFormSet);

    //     const parentForm = recursiveFormSet[childFormValueId]
    //     console.log("parentForm ", parentForm);
        

    //     const parentFormField = getParentFieldByFormValueId(childFormValueId)
    //     console.log("parentFormField", parentFormField);
        
        
    //     return parentFormField
    // }


    // // fetches the parent form field by the corresponding child field
    // const getParentFormFieldByChildFieldId = (childFieldId: string) => {

    //     const parentForm = getParentValueId(childFieldId)
    //     if (!parentForm) return null

    //     console.log("PARFOR", getFormById(parentForm));
        
    //     // const paretnFormField = 

    //     // const parentForm = Object.values(recursiveFormSet).find(form => form.form_fields?.some(field => field.field_id === childFieldId))
    //     // if (!parentForm) {
    //     //     logger({
    //     //         logLevel: "error",
    //     //         message: `Parent form not found for child field ID: ${childFieldId}`,
    //     //         element: "RecursiveFormApi - getParentFormFieldByChildFieldId",
    //     //         action: "getParentFormFieldByChildFieldId",
    //     //     })
    //     //     return null
    //     // }
    //     // const parentField = parentForm.form_fields?.find(field => field.field_id === childFieldId) ?? null
    //     return null
    // }



    // helper to get the parent ID
    const getParentValueId = (childFormValueId: string) => {
        const childIndex = recursiveFormIdList.indexOf(childFormValueId)
        if (childIndex > 0)
            return recursiveFormIdList[childIndex -1]
        else
            return null
    }


    // refetch the child form by id, if no id is provided refetch the current child form
    const refetchChildForm = (childFormValueId: string | null) => {

        let curForm: IForm | null
        if (childFormValueId) {
            curForm = recursiveFormSet[childFormValueId]
        } else {
            curForm = getCurrentForm()
        }
        
        if (recursiveFormIdList.length == 0 || !curForm) return

        // check if all necessary ids are available to fetch the next form, if not return
        if (
            !curForm?.form_id
            || !curForm?.parent_form_value_id
            || !curForm?.form_value_id
            || !curProcess?.process_value_id

        ) return

        fetchChildFormBuilder({
            pid: curProcess.process_value_id,
            fid: curForm.form_id,
            pfvid: curForm.parent_form_value_id,
            cfvid: curForm.form_value_id,
            template: false, 
            includeInactives: false
        }, dispatch)
        .then((result: IForm[] | undefined) => {
            if (result && result.length > 0){
                updateChildForm(result[0])
            }
        })
    }



    const addForm = (form: IForm, isPersisted: boolean = true) => {
        dispatch(addRecursiveForm({ form, isPersisted }))
    }
    


    //// Remove forms

    const removeFormsFromIndex = (index: number) => {
        const formIdsToRemove = recursiveFormIdList.slice(index)
        
        // get parent to refetch parent
        const parentFormValueId = getParentValueId(formIdsToRemove[0])
        if (parentFormValueId) refetchChildForm(parentFormValueId)

        // todo if parent is root form, refetch root form from curProcess
        
        formIdsToRemove.forEach((formId) => {
            removeFormById(formId, false)
        })
    }

    const removeLastForm = () => {
        const lastFormId = recursiveFormIdList[recursiveFormIdList.length - 1]
        removeFormById(lastFormId)
    }

    const removeFormById = (formValueId: string, refetch: boolean = true) => {
        // refetch the last form 
        if (refetch) {
            const parentValueId = getParentValueId(formValueId)
            if (parentValueId) refetchChildForm(parentValueId)
        }

        dispatch(removeRecursiveForm(formValueId))
    }
    
    const clearAllForms = () => {
        dispatch(clearRecursiveForms())
    }


    // updates the current form in the recursive form list by matching the child_form_value_id of the updated form with the formId in the recursive form list, then replacing it with the updated form
    const updateChildForm = (updatedForm: IForm) => {
        dispatch(updateRecursiveForm(updatedForm))
    }


    // this function returns the current form from the recursive form list by matching the child_form_value_id of the form with the formId in the recursive form list, if there is no match it returns null
    const getCurrentForm = (): IForm | null => {
        // const formValueId = recursiveFormIdList[recursiveFormIdList.length - 1]
        const formValueId = getCurrentFormValueId()
        return getFormById(formValueId)
    }

    const getFormById = (formValueId: string): IForm | null => {
        if (Boolean(recursiveFormSet[formValueId])) {
            return recursiveFormSet[formValueId]
        } else {
            return null
        }
    }


    const replaceCurrentChildForm = ({newForm}: { newForm: IForm}): string | null => {
        const currentId = getCurrentFormValueId()
        if (!currentId) return null

        const originalForm = recursiveFormSet[currentId]
        if (!originalForm) return null


        const replacementForm: IForm = structuredClone(newForm)

        // check that form has value id
        if (!replacementForm.form_value_id || !replacementForm.parent_form_value_id) return null
        removeFormById(currentId, false)

        // Kopie als "nicht persistiert" einfügen
        addForm(replacementForm, false)

        return replacementForm.form_value_id
    }


    const copyCurrentForm = () => {
        const curForm = getCurrentForm()
        if (!curForm || !curForm.form_value_id) return null
        
        let copiedForm = structuredClone(curForm)
        copiedForm.form_value_id = uuidv4()

        // remove child form values
        copiedForm.form_fields = copiedForm.form_fields?.map((field: IFormField) => {
            if (field.field_type === 'form') {
                field.child_forms = []
            }
            return field
        })

        return copiedForm
    }


    const getCurrentFormValueId = () => {
        return recursiveFormIdList[recursiveFormIdList.length - 1]
    }



    const setCurChildFormPersisted = ( isPersisted: boolean) => {
        const formValueId = recursiveFormIdList[recursiveFormIdList.length - 1]
        setChildFormPersistedById({ formValueId, isPersisted })
    }

    const setChildFormPersistedById = ({formValueId, isPersisted}: {formValueId: string, isPersisted: boolean}) => {
        dispatch(setChildFormPersisted({ formValueId, isPersisted }))
    }


    const isChildPersistedById = (formValueId: string) : boolean => {
        return childForms[formValueId]?.isPersisted ?? false
    }



    // this function updates the field value and persists the change by updateing the current child form in the recursive form list
    const updateFieldValue = (props: UpdateFieldValueProps) => {
        const { field, newValue } = props;
        const formValueId = recursiveFormApi.getCurrentForm()?.form_value_id


        if (!formValueId) {
            logger({
                logLevel: "error",
                message: "Form value ID is required to update field value in recursive form.",
                element: "RecursiveFormApi - updateFieldValue",
                action: "updateFieldValue",
            })
            return
        }

        let newField = { ...field, field_value: newValue }
        let newForm = structuredClone(recursiveFormSet[formValueId])
        if (newForm) {
            newForm.form_fields = newForm.form_fields?.map((f) => f.field_id === newField.field_id ? newField : f)
            updateChildForm(newForm)
        }
    }




    // this api is a collection of fucntions needed to manage the recursive form state and actions, such as:
    // - adding a form to the recursive form list
    // - removing a form from the recursive form list
    // - getting the current form from the recursive form list
    // - clearing the entire recursive form list
    const recursiveFormApi: RecursiveFormApi = {
        refetchChildForm,
        addForm,
        removeFormById,
        removeLastForm,
        removeFormsFromIndex,
        getFormById,
        getCurrentForm,
        getCurrentFormValueId,
        getParentFieldByFormValueId,
        clearAllForms,
        updateFieldValue,
        setChildFormPersistedById,
        setCurChildFormPersisted,
        replaceCurrentChildForm,
        copyCurrentForm,
        isChildPersistedById
    }

    return {
        recursiveFormSet,
        recursiveFormIdList,
        recursiveFormApi
    }
}


