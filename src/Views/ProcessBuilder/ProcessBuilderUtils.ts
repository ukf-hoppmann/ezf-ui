import { DragEndEvent } from "@dnd-kit/core";
import { IForm, IFormField, IProcess } from "../../Redux/Entities/ProcessManagerEntities";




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








//// find the form in the process template independent where the form is located

export function findFormById(process: IProcess, formId: string): IForm | null {
    const searchForm = (form: IForm): IForm | null => {
        if (form.form_id === formId) {
            return form;
        }

        for (const field of form.form_fields ?? []) {
            if (field.child_form) {
                const found = searchForm(field.child_form);
                if (found) {
                    return found;
                }
            }
        }

        return null;
    };

    for (const form of process.forms ?? []) {
        const found = searchForm(form);
        if (found) {
            return found;
        }
    }

    return null;
}



// update a form in the process template
export function replaceFormById({process, formToReplace}: {process: IProcess, formToReplace: IForm}): IProcess {
    const replaceInForm = (form: IForm): IForm => {
        if (form.form_id === formToReplace.form_id) {
            return formToReplace;
        }

        return {
            ...form,
            form_fields: form.form_fields?.map(field => {
                if (!field.child_form) {
                    return field;
                }

                return {
                    ...field,
                    child_form: replaceInForm(field.child_form)
                };
            })
        };
    };

    return {
        ...process,
        forms: process.forms?.map(form => replaceInForm(form)) ?? []
    };
}




// removes a form from the process template
export function removeFormById({process, formId}: {process: IProcess, formId: string}): IProcess {
    const removeInForm = (form: IForm): IForm | null => {
        // Wenn diese Form gelöscht werden soll → raus damit
        if (form.form_id === formId) {
            return null;
        }

        return {
            ...form,
            form_fields: form.form_fields
                ?.map(field => {
                    if (!field.child_form) {
                        return field;
                    }

                    const updatedChild = removeInForm(field.child_form);

                    return {
                        ...field,
                        // wenn child gelöscht wurde → null setzen
                        child_form: updatedChild
                    };
                })
        };
    };

    return {
        ...process,
        forms: (process.forms ?? [])
            .map(form => removeInForm(form))
            .filter((f): f is IForm => f !== null) // entfernt top-level Forms
    };
}


// export function findFormById(process: IProcess, formId: string): IForm | null {
//     const visited = new WeakSet<object>();

//     function isFormLike(value: unknown): value is IForm {
//     return !!value && typeof value === "object" && "form_id" in value;
// }

//     const search = (value: unknown): IForm | null => {
//         if (!value || typeof value !== "object") {
//             return null;
//         }

//         if (visited.has(value as object)) {
//             return null;
//         }
//         visited.add(value as object);

//         if (isFormLike(value) && value.form_id === formId) {
//             return value;
//         }

//         if (Array.isArray(value)) {
//             for (const item of value) {
//                 const found = search(item);
//                 if (found) {
//                     return found;
//                 }
//             }
//             return null;
//         }

//         for (const nestedValue of Object.values(value)) {
//             const found = search(nestedValue);
//             if (found) {
//                 return found;
//             }
//         }

//         return null;
//     };

//     return search(process);
// }