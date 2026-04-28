import logger from "../../../../../../General/Logging/logger"
import { addRecursiveForm, childFormsSelectors, clearRecursiveForms, removeRecursiveForm, updateRecursiveForm } from "../../../../../../Redux/Api/PatientManager/PatientManagerSlice"
import { IForm } from "../../../../../../Redux/Entities/ProcessManagerEntities"
import { useAppDispatch, useAppSelector } from "../../../../../../Redux/ReduxStore"
import { UpdateFieldValueProps } from "../FlexibleTypeFields"

export type RecursiveFormApi = {
    addForm: (form: IForm) => void
    removeForm: (formId: string) => void
    getCurrentForm: (childFormId: string) => IForm | null
    clearAllForms: () => void
    updateFieldValue: (props: UpdateFieldValueProps) => void
}

export type UseRecursiveFormApiReturnType = [Record<string, IForm>, RecursiveFormApi]



export default function useRecursiveFormApi(): UseRecursiveFormApiReturnType {

// export const useRecursiveFormApi = (): UseRecursiveFormApiReturnType => {

     ////////////////////////////////////////////
    //////// Recursive form field logic ////////
    ////////////////////////////////////////////

    // const recursiveFormList = useAppSelector((state: RootState) => state.patientManager.childFormList)
    // const recursiveFormSet = useAppSelector((state: RootState) => state.patientManager.childFormMap)
    const recursiveFormSet: Record<string, IForm>   = useAppSelector(childFormsSelectors.selectEntities)
    const dispatch = useAppDispatch()

    const setHasKey = (formValueId: string): boolean => {
        return formValueId in recursiveFormSet
        return Boolean(recursiveFormSet[formValueId])
    }


    const addForm = (form: IForm) => {
        // if (!form.child_form_value_id) {return}
        dispatch(addRecursiveForm(form))

        // if (form.child_form_value_id){
        //     dispatch(setRecursiveFormSet({...recursiveFormSet, [form.child_form_value_id]: form}))
        // } 
    }
    
    const removeForm = (formValueId: string) => {
        dispatch(removeRecursiveForm(formValueId))
        // var newSet = structuredClone(recursiveFormSet)
        // delete newSet[formId]
        // dispatch(setRecursiveFormSet(newSet))
    }
    
    const clearAllForms = () => {
        dispatch(clearRecursiveForms())
        // dispatch(setRecursiveFormSet({}))
    }


    // updates the current form in the recursive form list by matching the child_form_value_id of the updated form with the formId in the recursive form list, then replacing it with the updated form
    const updateCurrentForm = (updatedForm: IForm) => {
        // if (!updatedForm.child_form_value_id) {
        //     console.error("Trying to update a form that does not have a child_form_value_id. Form ID: ", updatedForm.form_id)
        //     return
        // }
        // if (!setHasKey(updatedForm.child_form_value_id)) {
        //     console.error("Trying to update a form that is not in the recursive form set. Form ID: ", updatedForm.child_form_value_id)
        //     return
        // }
        // let newSet = structuredClone(recursiveFormSet)
        // newSet[updatedForm.child_form_value_id] = updatedForm
        // dispatch(setRecursiveFormSet(newSet))
        
        dispatch(updateRecursiveForm(updatedForm))
    }


    // this function returns the current form from the recursive form list by matching the child_form_value_id of the form with the formId in the recursive form list, if there is no match it returns null
    const getCurrentForm = (formId: string): IForm | null => {
        if (setHasKey(formId)) {
            return recursiveFormSet[formId]
        } else {
            return null
        }
    }

    // this function updates the field value and persists the change by updateing the current child form in the recursive form list
    const updateFieldValue = (props: UpdateFieldValueProps) => {
        const { field, newValue, formValueId } = props;
        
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
        removeForm,
        // removeLastForm,
        // removeFormsFromIndex,
        getCurrentForm,
        clearAllForms,
        updateFieldValue,
    }

    return [recursiveFormSet, recursiveFormApi]
}


