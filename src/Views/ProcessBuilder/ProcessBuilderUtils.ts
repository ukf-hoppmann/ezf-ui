import { DragEndEvent } from "@dnd-kit/core";
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
import { createContext, useContext } from "react";





interface ProcessEditorContextValue {
    curForm: IForm
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    curRecursiveForm: IForm | null
    updateRecursiveForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
}


export const ProcessEditorContext = createContext<ProcessEditorContextValue | null>(null)

export function useProcessEditorContext() {
    const context = useContext(ProcessEditorContext)

    if (!context) {
        throw new Error("useProcessEditorContext must be used within ProcessEditor")
    }

    return context
}








export interface IDragNDropActiveData {
    curField: IFormField,
}


export interface IAddNewField {
    curForm: IForm
    active: DragEndEvent['active']
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
}

// this method adds a new field to the current form based on the drag-and-drop event data
export async function addNewField(props: IAddNewField) {

    const {curForm, active, updateForm} = props
    const activeData = active.data.current as IDragNDropActiveData;
    
    const curFormCopy = { ...curForm };
    curFormCopy.form_fields?.push(activeData.curField);
    curFormCopy.form_fields = sortAndReassignFields(curFormCopy.form_fields || [])
    updateForm({updatedForm: curFormCopy, switchToNewForm: false, removeForm: false});
}







// reactivates a field that is currently inactive in the form, either by setting it to active if it already exists in the form or by moving it from another form if it does not exist in the current form
interface IReactiveField{
    curForm: IForm
    curProcess: IProcess
    active: DragEndEvent['active']
    updateForm: (args: {updatedForm: IForm, switchToNewForm: boolean, removeForm: boolean}) => void
    moveFieldToForm: (newFormId: string, origFormId: string, curField: IFormField) => void
}
export async function reactivateField(props: IReactiveField) {
    const {curForm, active, updateForm, curProcess, moveFieldToForm} = props

    const activeData = active.data.current as IFormField

    let curFormCopy: IForm = {...curForm}


    // check if field already exists in current form if so just set active to true
    // if it does not exist in current form, move it from another form to the current form and set active to true
    const inForm = curForm.form_fields?.some(f => f.field_id === activeData.field_id);
    if (inForm) {

        // reactivate field
        curFormCopy.form_fields = curForm.form_fields?.map(f => f.field_id !== activeData.field_id ? f : {...f, active: true})
        curFormCopy.form_fields = sortAndReassignFields(curFormCopy.form_fields || [])
        updateForm({updatedForm: curFormCopy, switchToNewForm: false, removeForm: false})
        return
    } else {
        
        let otherForm = curProcess.forms?.find(form => form.form_fields?.includes(activeData))
        if (otherForm){
            moveFieldToForm(curForm.form_id, otherForm?.form_id, {...activeData, active: true})
        }
        return
    }
}





// sorts the forms based on their form_position, with inactive forms being assigned a position of -1 and placed at the end of the list
export function sortAndReassignForms(forms: IForm[]): IForm[] {
    return forms.sort((a, b) => {
        if (a.form_position === -1 && b.form_position !== -1) return 1;
        if (a.form_position !== -1 && b.form_position === -1) return -1;
        return a.form_position - b.form_position;
    }).map((form, index) => ({
        ...form,
        form_position: form.active === false ? -1 : index
    }));
}




// Reassigns the order of the form fields based on their current order in the array, with inactive fields being assigned an order of -1
 export function sortAndReassignFields(fields: IFormField[]): IFormField[] {
    return fields.sort((a, b) => {
        if (a.field_order === -1 && b.field_order !== -1) return 1;
        if (a.field_order !== -1 && b.field_order === -1) return -1;
        return a.field_order - b.field_order;
    })
    .map((field, index) => ({
        ...field,
        field_order: field.active === false ? -1 : index
    }));

}
