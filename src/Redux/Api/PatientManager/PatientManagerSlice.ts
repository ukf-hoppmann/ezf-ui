import { createEntityAdapter, createSlice, EntityState, PayloadAction } from '@reduxjs/toolkit';
import { v4 as uuidv4 } from "uuid";
import { IPatientCore } from '../../Entities/CorePatientEntities';
import { IFieldExtension, IForm, IFormField, IProcess } from '../../Entities/ProcessManagerEntities';
import { RootState } from '../../ReduxStore';



export interface ChildFormEntity extends IForm {
   isPersisted: boolean
}




interface PatientManagerState {
    curPatient: IPatientCore | null;
    isNewPatient: boolean;
    curProcess: IProcess | null;
    isNewProcess: boolean;
    curForm: IForm | null;
    isFormPersisted: boolean

    // add states for recursive form handling
    childForms: EntityState<ChildFormEntity, string>,
}


const childFormsAdapter = createEntityAdapter<ChildFormEntity, string>({
    selectId: (form) => form.form_value_id ?? "", 
    sortComparer: false
})


const initialState: PatientManagerState = {
    curPatient: null,
    isNewPatient: false,
    curProcess: null ,
    isNewProcess: false,
    curForm: null ,
    isFormPersisted: true,
    childForms: childFormsAdapter.getInitialState(),
};


const patientManagerSlice = createSlice({
    name: 'patientManager',
    initialState,
    reducers: {
        
        // when setting a new patient, reset process and form states. If the patient is new, generate a new uuid for it. If not, just set the patient data.
        setCurPatient(state, action: PayloadAction<{patient: IPatientCore | null, isNew: boolean}>) {
            state.curProcess = null;
            state.curForm = null
            state.isFormPersisted = true
            state.childForms = childFormsAdapter.getInitialState()
            
            if (!action.payload) {
                state.curPatient = null
            } else {
                state.isNewPatient = action.payload.isNew
                state.curPatient = action.payload.patient
            }
        },

        setCurProcess(state, action: PayloadAction<{process: IProcess, origin?: string}>) {
            // check if process is a new process. If so set a new uuid and change state to mark it a new process
            state.curForm = null
            state.isFormPersisted = true
            state.childForms = childFormsAdapter.getInitialState()
            
            // sort forms by form_position
            let incomeingProcess = structuredClone(action.payload.process)
            if (incomeingProcess.forms.length > 0){
                incomeingProcess.forms = incomeingProcess.forms.sort((a, b) => {
                    if (a.form_position === -1 && b.form_position !== -1) return 1;
                    if (a.form_position !== -1 && b.form_position === -1) return -1;
                    return a.form_position - b.form_position;
                })
            }

            if (!incomeingProcess.process_value_id) {
                state.isNewProcess = true
                state.curProcess = {...incomeingProcess, process_value_id: uuidv4()}
            } else {
                state.isNewProcess = false
                state.curProcess = incomeingProcess;
            }
            
        },

        setCurForm(state, action: PayloadAction<{ form: IForm | null, newForm: boolean}>) {

            state.childForms = childFormsAdapter.getInitialState()
            
            let incomeingForm = structuredClone(action.payload.form)
            if (incomeingForm && incomeingForm.form_fields && incomeingForm.form_fields.length > 0){
                incomeingForm.form_fields = incomeingForm.form_fields.sort((a, b) => {
                    if (a.field_order === -1 && b.field_order !== -1) return 1;
                    if (a.field_order !== -1 && b.field_order === -1) return -1;
                    return a.field_order - b.field_order;
                })
            }
            state.curForm = incomeingForm;
            state.isFormPersisted = action.payload.newForm
        },

        setIsFormPersisted(state, action: PayloadAction<boolean>){
            state.isFormPersisted = action.payload
        },

        setFormField(state, action: PayloadAction<{form: IFormField, isFormPersisted: boolean}>) {
            const newList = state.curForm?.form_fields?.map(obj => 
                obj.field_id == action.payload.form.field_id ? action.payload.form : obj
            )
            if (state.curForm != null && newList != null){
                state.curForm.form_fields = newList
                state.isFormPersisted = action.payload.isFormPersisted
            }
        },


        ///////////////////////////////////////////////////
        //////// Functionality for recursive forms ////////

        // Add a new form
        addRecursiveForm(state, action: PayloadAction<{ form: IForm, isPersisted?: boolean}>) {
            const { form, isPersisted = true } = action.payload
            if (!form.form_value_id) return
            const newChildForm: ChildFormEntity = {...form, isPersisted }
            childFormsAdapter.addOne(state.childForms, newChildForm)
        },

        // update an existing form
        updateRecursiveForm(state, action: PayloadAction<{form: IForm, isPersisted: boolean}>){
            const {form, isPersisted} = action.payload
            if (!form.form_value_id) return

            const newChildForm: ChildFormEntity = {...form, isPersisted: isPersisted}

            childFormsAdapter.updateOne(state.childForms, {id: form.form_value_id, changes: newChildForm})
        },

        // remove a form
        removeRecursiveForm(state, action: PayloadAction<string>) {
            const formId = action.payload
            childFormsAdapter.removeOne(state.childForms, formId)
        },

        // clear all forms
        clearRecursiveForms(state) {
            childFormsAdapter.removeAll(state.childForms)
        },

        setChildFormPersisted(state, action: PayloadAction<{ formValueId: string; isPersisted: boolean }>) {
            const { formValueId, isPersisted } = action.payload
            if (!state.childForms.entities[formValueId]) return
            state.childForms.entities[formValueId] = {
                ...state.childForms.entities[formValueId]!,
                isPersisted: isPersisted
            }
        },

        setFieldExtensions(
            state,
            action: PayloadAction<{
                formValueId: string | null;
                fieldId: string;
                fieldExtensions: IFieldExtension;
            }>
        ) {
            const { formValueId, fieldId, fieldExtensions } = action.payload;

            const mergeFieldExtensions = (fields: IFormField[] | undefined) =>
                fields?.map((field) =>
                    field.field_id === fieldId
                        ? { ...field, field_extensions: fieldExtensions }
                        : field
                );

            if (formValueId) {
                const childForm = state.childForms.entities[formValueId];

                if (childForm) {
                    childForm.form_fields = mergeFieldExtensions(childForm.form_fields);
                    return;
                }
            }

            if (!formValueId || state.curForm?.form_value_id === formValueId) {
                if (state.curForm) {
                    state.curForm.form_fields = mergeFieldExtensions(state.curForm.form_fields);
                }
            }
        },








    },
});

export const { 
    setCurPatient,
    setCurProcess,
    setCurForm,
    setFormField,
    setFieldExtensions,
    setIsFormPersisted,
    addRecursiveForm,
    updateRecursiveForm,
    removeRecursiveForm,
    clearRecursiveForms,
    setChildFormPersisted,
} = patientManagerSlice.actions;

export default patientManagerSlice.reducer;

export const childFormsSelectors = childFormsAdapter.getSelectors((state: { patientManager: PatientManagerState }) => state.patientManager.childForms)


export const selectIsChildFormPersisted = (state: RootState,formValueId: string) => state.patientManager.childForms.entities[formValueId]?.isPersisted
