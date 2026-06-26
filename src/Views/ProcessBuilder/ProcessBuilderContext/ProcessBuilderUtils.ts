import { DragEndEvent } from "@dnd-kit/core";
import { IForm, IFormField, IProcess } from "../../../Redux/Entities/ProcessManagerEntities";
import { arrayMove } from "@dnd-kit/sortable";




export interface IDragNDropActiveData {
    curField: IFormField,
}


export interface IAddNewField {
    active: DragEndEvent['active']
    curFormTemplate: IForm
    // setCurFormTemplate: (form: IForm) => void
    persistForm: ({updatedForm, setAsCurrentForm}: {updatedForm: IForm, setAsCurrentForm: boolean}) => Promise<void>
}

/**
 * Adds a new field to the current form from a drag-and-drop event.
 * Persists the updated form with the new field appended and re-sorted.
 * @param props - Configuration including drag event data and form template.
 */
export async function addNewField(props: IAddNewField) {

    const {active, curFormTemplate, persistForm} = props
    const activeData = active.data.current as IDragNDropActiveData;
    
    const curFormCopy = { ...curFormTemplate };
    curFormCopy.form_fields?.push(activeData.curField);
    curFormCopy.form_fields = sortAndReassignFields(curFormCopy.form_fields || [])

    await persistForm({updatedForm: curFormCopy, setAsCurrentForm: true});
}







// reactivates a field that is currently inactive in the form, either by setting it to active if it already exists in the form or by moving it from another form if it does not exist in the current form
interface IReactiveField{
    curFormTemplate: IForm
    curProcess: IProcess
    curFormField: IFormField
    persistForm: ({updatedForm, setAsCurrentForm}: {updatedForm: IForm, setAsCurrentForm: boolean}) => Promise<void>
    moveFieldToForm: (newFormId: string, origFormId: string, curField: IFormField) => void
}
export async function reactivateField(props: IReactiveField) {
    const {curFormTemplate, curFormField, persistForm, curProcess, moveFieldToForm} = props

    let curFormCopy: IForm = {...curFormTemplate}

    // check if field already exists in current form if so just set active to true
    // if it does not exist in current form, move it from another form to the current form and set active to true
    const inCurrentForm = curFormTemplate.form_fields?.some(f => f.field_id === curFormField.field_id);
    if (inCurrentForm) {

        // reactivate field
        curFormCopy.form_fields = curFormTemplate.form_fields?.map(f => f.field_id !== curFormField.field_id ? f : {...f, active: true})
        curFormCopy.form_fields = sortAndReassignFields(curFormCopy.form_fields || [])
        await persistForm({updatedForm: curFormCopy, setAsCurrentForm: true});
        return
    } else {
        
        let originForm = findFormContainingFieldById(curProcess, curFormField.field_id)
        if (originForm){
            moveFieldToForm(curFormTemplate.form_id, originForm?.form_id, {...curFormField, active: true})
        }
        return
    }
}

interface IReactiveForm {
    formTemplate: IForm
    persistForm: ({updatedForm, setAsCurrentForm}: {updatedForm: IForm, setAsCurrentForm: boolean}) => Promise<void>
}

export async function reactivateForm(props: IReactiveForm) {
    const {formTemplate, persistForm} = props
    
    // set form to active
    const updatedForm = {...formTemplate, active: true, form_fields: formTemplate.form_fields?.map(field => ({...field, active: true}))}

    // update process template with the reactivated form
    await persistForm({updatedForm, setAsCurrentForm: false});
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







/**
 * Finds a form containing a field with the given field ID.
 * Searches recursively through all forms and nested child forms.
 * @param process The process to search in.
 * @param fieldId The ID of the field to find.
 * @returns The form containing the field, or null if not found.
 */
export function findFormContainingFieldById(process: IProcess, fieldId: string): IForm | null {

    const searchForm = (form: IForm): IForm | null => {
        if (form.form_fields?.some(field => field.field_id === fieldId)) {
            return form;
        }

        for (const field of form.form_fields ?? []) {
            for (const childForm of field.child_forms ?? []) {
                const found = searchForm(childForm);
                if (found) return found;
            }
        }
        return null;
    };

    for (const form of process.forms ?? []) {
        const found = searchForm(form);
        if (found) return found;
    }

    return null;
}





/**
 * Finds a form by its ID within a process, searching all forms and nested child forms.
 * @param process The process to search in.
 * @param formId The ID of the form to find.
 * @returns The form if found, otherwise null.
 */
export function findFormById(process: IProcess, formId: string): IForm | null {
    const searchForm = (form: IForm): IForm | null => {
        if (form.form_id === formId) {
            return form;
        }

        for (const field of form.form_fields ?? []) {
            if (field.child_forms && field.child_forms.length > 0) {
                const found = searchForm(field.child_forms[0]);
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



/**
 * Replaces a form in the process template with an updated version.
 * @param process The process containing the form.
 * @param formToReplace The new form data to use.
 * @returns The updated process.
 */
export function replaceFormById({process, formToReplace}: {process: IProcess, formToReplace: IForm}): IProcess {
    const replaceInForm = (form: IForm): IForm => {
        if (form.form_id === formToReplace.form_id) {
            return formToReplace;
        }

        return {
            ...form,
            form_fields: form.form_fields?.map(field => {
                if (!field.child_forms) {
                    return field;
                }

                return {
                    ...field,
                    child_forms: field.child_forms.map((childForm) => replaceInForm(childForm))
                };
            })
        };
    };

    return {
        ...process,
        forms: process.forms?.map(form => replaceInForm(form)) ?? []
    };
}




/**
 * Removes a form from the process template by ID, including from nested child forms.
 * @param process The process to update.
 * @param formId The ID of the form to remove.
 * @returns The updated process.
 */
export function removeFormById({process, formId}: {process: IProcess, formId: string}): IProcess {
    const removeInForm = (form: IForm): IForm | null => {
        if (form.form_id === formId) {
            return null;
        }

        return {
            ...form,
            form_fields: form.form_fields
                ?.map(field => {
                    if (!field.child_forms) {
                        return field;
                    }

                    const updatedChild = field.child_forms
                        .map(childForm => removeInForm(childForm))
                        .filter((f): f is IForm => f !== null);

                    return {
                        ...field,
                        child_forms: updatedChild
                    };
                })
        };
    };

    return {
        ...process,
        forms: (process.forms ?? [])
            .map(form => removeInForm(form))
            .filter((f): f is IForm => f !== null)
    };
}




/**
 * Attaches a child form to a specific field within a parent form.
 * @param args.process The process to update.
 * @param args.parentFormId The ID of the parent form.
 * @param args.parentFieldId The ID of the field to attach the child form to.
 * @param args.childForm The form to attach as a child.
 * @returns The updated process.
 */
export function attachChildFormToField(args: {
    process: IProcess
    parentFormId: string
    parentFieldId: string
    childForm: IForm
}): IProcess {
    const { process, parentFormId, parentFieldId, childForm } = args

    const parentForm = findFormById(process, parentFormId)
    if (!parentForm) return process

    const updatedParent: IForm = {
        ...parentForm,
        form_fields: (parentForm.form_fields ?? []).map(field =>
        field.field_id !== parentFieldId
        ? field
        : {
            ...field,
            child_forms: [...(field.child_forms ?? []), childForm]
        }
        )
    }

    return replaceFormById({
    process,
    formToReplace: updatedParent
    })
}




/**
 * Finds a field by its ID within a process, searching all forms and nested child forms.
 * @param process The process to search in.
 * @param fieldId The ID of the field to find.
 * @returns The IFormField if found, otherwise null.
 */
export function findFieldById({process, fieldId}: {process: IProcess, fieldId: string}): IFormField | null {
    const searchField = (form: IForm): IFormField | null => {
        for (const field of form.form_fields ?? []) {
            if (field.field_id === fieldId) {
                return field;
            }
            if (field.child_forms) {
                for (const childForm of field.child_forms) {
                    const found = searchField(childForm);
                    if (found) {
                        return found;
                    }
                }
            }
        }
        return null;
    };

    for (const form of process.forms ?? []) {
        const found = searchField(form);
        if (found) {
            return found;
        }
    }
    return null;
}

/**
 * Removes a field by its ID from all forms (including nested child forms) in the process.
 * @param process The process to update.
 * @param fieldId The ID of the field to remove.
 * @returns The updated process.
 */
export function removeFieldById({process, fieldId}: {process: IProcess, fieldId: string}): IProcess {
    const removeField = (form: IForm): IForm => ({
        ...form,
        form_fields: (form.form_fields ?? [])
            .filter(field => field.field_id !== fieldId)
            .map(field => field.child_forms
                ? { ...field, child_forms: field.child_forms.map(childForm => removeField(childForm)) }
                : field
            )
    });

    return {
        ...process,
        forms: (process.forms ?? []).map(form => removeField(form))
    };
}


/**
 * Inactivates a field by its ID within all forms (including nested child forms) in the process.
 * Sets the field's `active` property to false if found.
 * @param process The process to update.
 * @param fieldId The ID of the field to inactivate.
 * @returns The updated process.
 */
export function inactivateFieldById({process, fieldId}: {process: IProcess, fieldId: string}): IProcess {
    const inactivateField = (form: IForm): IForm => ({
        ...form,
        form_fields: (form.form_fields ?? []).map(field => {
            if (field.field_id === fieldId) {
                return { ...field, active: false };
            }
            if (field.child_forms && field.child_forms.length > 0) {
                return { ...field, child_forms: field.child_forms.map(childForm => inactivateField(childForm)) };
            }
            return field;
        })
    });

    return {
        ...process,
        forms: (process.forms ?? []).map(form => inactivateField(form))
    };
}



export async function rearrangeForms({processTemplate, activeId, overId, setProcessTemplate}: {processTemplate: IProcess | null, activeId: string, overId: string, setProcessTemplate: (process: IProcess) => void}) {
    if (!processTemplate) return

    const oldIndex = processTemplate.forms?.findIndex(f => f.form_id === activeId) ?? -1
    const newIndex = processTemplate.forms?.findIndex(f => f.form_id === overId) ?? -1
    let newForms = arrayMove(processTemplate.forms!, oldIndex, newIndex)
    newForms = newForms.map((form, index) => ({...form, form_position: index}))
    
    setProcessTemplate({...processTemplate, forms: newForms })
}