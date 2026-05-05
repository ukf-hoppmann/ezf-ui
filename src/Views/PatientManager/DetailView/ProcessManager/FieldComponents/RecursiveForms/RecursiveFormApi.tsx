import { useEffect, useRef } from "react"
import logger from "../../../../../../General/Logging/logger"
import { addRecursiveForm, childFormsSelectors, clearRecursiveForms, removeRecursiveForm, setChildFormPersisted, updateRecursiveForm } from "../../../../../../Redux/Api/PatientManager/PatientManagerSlice"
import { IForm } from "../../../../../../Redux/Entities/ProcessManagerEntities"
import { useAppDispatch, useAppSelector } from "../../../../../../Redux/ReduxStore"
import { UpdateFieldValueProps } from "../FlexibleTypeFields"

export type RecursiveFormApi = {
    addForm: (form: IForm, isPersisted?: boolean) => void
    removeFormById: (formId: string) => void
    getCurrentForm: () => IForm | null
    getFormById: (childFormValueId: string) => IForm | null
    clearAllForms: () => void
    updateFieldValue: (props: UpdateFieldValueProps) => void
    removeLastForm: () => void
    removeFormsFromIndex: (index: number) => void
    setChildFormPersistedById: (formValueId: string, isPersisted: boolean) => void
    setCurChildFormPersisted: (isPersisted: boolean) => void
    isChildPersistedById: (formValueId: string) => boolean
}

// export type UseRecursiveFormApiReturnType = [Record<string, IForm>, RecursiveFormApi]

export type UseRecursiveFormApiReturnType = {
    recursiveFormSet: Record<string, IForm>,
    recursiveFormIdList: string[],
    recursiveFormApi: RecursiveFormApi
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
    const dispatch = useAppDispatch()
    const childForms = useAppSelector(childFormsSelectors.selectEntities)
    const shouldRefetchCurChild = useRef(false)


    // refetch the current child after moving back 
    // useEffect(() => {
    //     if (!shouldRefetchCurChild) return
    //     shouldRefetchCurChild.current = false

    //     const curForm = getCurrentForm()
    //     console.log("HALLO DU: ", curForm);




    // }, [recursiveFormIdList])




    const refetchChildForm = (curForm: IForm | null) => {


        if (recursiveFormIdList.length == 0) return
        if (!curForm) {
            curForm = getCurrentForm()
            if (!curForm) return
        }
        curForm ?? console.error("Current form not found for refetching in recursive form api")
    

        // check if all necessary ids are available to fetch the next form, if not return
        if (
            !curForm?.form_id
            || !curForm?.parent_form_value_id
            || !curForm?.child_form_value_id
            || !curProcess?.process_value_id

        ) return

        console.log("HIER: ", curForm.child_form_value_id);
        
    }



    const addForm = (form: IForm, isPersisted: boolean = true) => {
        dispatch(addRecursiveForm({ form, isPersisted }))
    }
    


    //// Remove forms

    const removeFormsFromIndex = (index: number) => {
        const formIdsToRemove = recursiveFormIdList.slice(index)
        formIdsToRemove.forEach((formId) => {
            removeFormById(formId)
        })
    }

    const removeLastForm = () => {
        const lastFormId = recursiveFormIdList[recursiveFormIdList.length - 1]
        removeFormById(lastFormId)
    }

    const removeFormById = (formValueId: string) => {
        dispatch(removeRecursiveForm(formValueId))
        refetchChildForm(null)
    }
    
    const clearAllForms = () => {
        dispatch(clearRecursiveForms())
    }


    // updates the current form in the recursive form list by matching the child_form_value_id of the updated form with the formId in the recursive form list, then replacing it with the updated form
    const updateCurrentForm = (updatedForm: IForm) => {
        dispatch(updateRecursiveForm(updatedForm))
    }


    // this function returns the current form from the recursive form list by matching the child_form_value_id of the form with the formId in the recursive form list, if there is no match it returns null
    const getCurrentForm = (): IForm | null => {
        const formValueId = recursiveFormIdList[recursiveFormIdList.length - 1]
        return getFormById(formValueId)
    }

    const getFormById = (formValueId: string): IForm | null => {
        if (Boolean(recursiveFormSet[formValueId])) {
            return recursiveFormSet[formValueId]
        } else {
            return null
        }
    }


    const setCurChildFormPersisted = ( isPersisted: boolean) => {
        const formValueId = recursiveFormIdList[recursiveFormIdList.length - 1]
        setChildFormPersistedById(formValueId, isPersisted)
    }

    const setChildFormPersistedById = (formValueId: string, isPersisted: boolean) => {
        dispatch(setChildFormPersisted({ formValueId, isPersisted }))
    }


    const isChildPersistedById = (formValueId: string) : boolean => {
        return childForms[formValueId]?.isPersisted ?? false
    }



    // this function updates the field value and persists the change by updateing the current child form in the recursive form list
    const updateFieldValue = (props: UpdateFieldValueProps) => {
        const { field, newValue } = props;
        const formValueId = recursiveFormApi.getCurrentForm()?.child_form_value_id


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
            updateCurrentForm(newForm)
        }
    }




    // this api is a collection of fucntions needed to manage the recursive form state and actions, such as:
    // - adding a form to the recursive form list
    // - removing a form from the recursive form list
    // - getting the current form from the recursive form list
    // - clearing the entire recursive form list
    const recursiveFormApi: RecursiveFormApi = {
        addForm,
        removeFormById,
        removeLastForm,
        removeFormsFromIndex,
        getFormById,
        getCurrentForm,
        clearAllForms,
        updateFieldValue,
        setChildFormPersistedById,
        setCurChildFormPersisted,
        isChildPersistedById
    }

    return {
        recursiveFormSet,
        recursiveFormIdList,
        recursiveFormApi
    }
}


