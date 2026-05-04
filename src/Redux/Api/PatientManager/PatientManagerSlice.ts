import { createEntityAdapter, createSlice, EntityState, PayloadAction } from '@reduxjs/toolkit';
import { v4 as uuidv4 } from "uuid";
import { IPatientCore } from '../../Entities/CorePatientEntities';
import { IForm, IFormField, IProcess } from '../../Entities/ProcessManagerEntities';
import { RootState } from '../../ReduxStore';
import { get } from 'selenium-webdriver/http';

interface PatientManagerState {
    curPatient: IPatientCore | null;
    isNewPatient: boolean;
    curProcess: IProcess | null;
    isNewProcess: boolean;
    curForm: IForm | null;
    isFormPersisted: boolean

    // add states for recursive form handling
    childForms: EntityState<IForm, string>,
    childFormsPersistedMap: Record<string, boolean>
    childFormsViewMode: Record<string, 'overlay' | 'inline' > // to manage if a child form is displayed as overlay or inline in the stepper
    // overlayChildFormStack: string[]
}


const childFormsAdapter = createEntityAdapter<IForm, string>({
    selectId: (form) => form.child_form_value_id ?? "", 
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
    childFormsPersistedMap: {},
    childFormsViewMode: {},
    // overlayChildFormStack: []
};


const patientManagerSlice = createSlice({
    name: 'patientManager',
    initialState,
    reducers: {
        
        // when setting a new patient, reset process and form states. If the patient is new, generate a new uuid for it. If not, just set the patient data.
        setCurPatient(state, action: PayloadAction<IPatientCore | null>) {
            state.curProcess = null;
            state.curForm = null
            state.isFormPersisted = true
            state.childForms = childFormsAdapter.getInitialState()
            state.childFormsPersistedMap = {}
            state.childFormsViewMode = {}
            // console.log("Patient updated");
            // console.log(state.curPatient);
            
            
            if (!action.payload) {
                state.curPatient = null
            } else if  (!action.payload.id){
                state.isNewPatient = true
                state.curPatient = {...action.payload, id: uuidv4()}
            } else {
                state.isNewPatient = false;
                state.curPatient = action.payload;
            }
        },

        setCurProcess(state, action: PayloadAction<{process: IProcess, origin?: string}>) {
            // check if process is a new process. If so set a new uuid and change state to mark it a new process
            state.curForm = null
            state.isFormPersisted = true
            state.childForms = childFormsAdapter.getInitialState()
            state.childFormsPersistedMap = {}
            state.childFormsViewMode = {}
            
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
            
            // console.log("Process updated");
            // console.log(state.curProcess);
            
            
        },

        setCurForm(state, action: PayloadAction<IForm | null>) {
            state.childForms = childFormsAdapter.getInitialState()
            state.childFormsPersistedMap = {}
            state.childFormsViewMode = {}
            
            let incomeingForm = structuredClone(action.payload)
            if (incomeingForm && incomeingForm.form_fields && incomeingForm.form_fields.length > 0){
                incomeingForm.form_fields = incomeingForm.form_fields.sort((a, b) => {
                    if (a.field_order === -1 && b.field_order !== -1) return 1;
                    if (a.field_order !== -1 && b.field_order === -1) return -1;
                    return a.field_order - b.field_order;
                })
            }
            state.curForm = incomeingForm;
            state.isFormPersisted = true
            // console.log("Form Updated");
            // console.log(state.curForm);
            
        },

        setIsFormPersisted(state, action: PayloadAction<boolean>){
            state.isFormPersisted = action.payload
        },

        setFormField(state, action: PayloadAction<IFormField>) {
            const newList = state.curForm?.form_fields?.map(obj => 
                obj.field_id == action.payload.field_id ? action.payload : obj
            )
            if (state.curForm != null && newList != null){
                state.curForm.form_fields = newList
                state.isFormPersisted = false
            }
        },


        ///////////////////////////////////////////////////
        //////// Functionality for recursive forms ////////

        // Add a new form
        addRecursiveForm(state, action: PayloadAction<IForm>) {
            const form = action.payload
            if (!form.child_form_value_id) return
            childFormsAdapter.addOne(state.childForms, form)
            state.childFormsPersistedMap[form.child_form_value_id] = true

            // check if parent form is root if so add inline
            // else check if parent view mnode is inline or overlay and set new form to the opposite view mode

            console.log(form);

            const parentIsRoot = state.childForms.ids.filter(id => id === form.parent_form_value_id).length === 0
            if (parentIsRoot){
                state.childFormsViewMode[form.child_form_value_id] = 'inline'
            } else if (state.childFormsViewMode[form.parent_form_value_id ?? ""] === 'overlay'){
                state.childFormsViewMode[form.child_form_value_id] = 'inline'
            } else {
                state.childFormsViewMode[form.child_form_value_id] = 'overlay'
            }

        },

        // update an existing form
        updateRecursiveForm(state, action: PayloadAction<IForm>){
            const form = action.payload
            if (!form.child_form_value_id) return
            childFormsAdapter.updateOne(state.childForms, {id: form.child_form_value_id, changes: form})
            state.childFormsPersistedMap[form.child_form_value_id] = false
        },

        // remove a form
        removeRecursiveForm(state, action: PayloadAction<string>) {
            const formId = action.payload
            childFormsAdapter.removeOne(state.childForms, formId)
            delete state.childFormsPersistedMap[formId]
            delete state.childFormsViewMode[formId]
        },

        // clear all forms
        clearRecursiveForms(state) {
            childFormsAdapter.removeAll(state.childForms)
            state.childFormsPersistedMap = {}
            state.childFormsViewMode = {}
        },

        setChildFormPersisted(state, action: PayloadAction<{ formValueId: string; isPersisted: boolean }>) {
            const { formValueId, isPersisted } = action.payload
            if (!state.childForms.entities[formValueId]) return
            state.childFormsPersistedMap[formValueId] = isPersisted
        },

    },
});

export const { 
    setCurPatient,
    setCurProcess,
    setCurForm,
    setFormField,
    setIsFormPersisted,
    addRecursiveForm,
    updateRecursiveForm,
    removeRecursiveForm,
    clearRecursiveForms,
    setChildFormPersisted,
} = patientManagerSlice.actions;

export default patientManagerSlice.reducer;

export const childFormsSelectors = childFormsAdapter.getSelectors((state: { patientManager: PatientManagerState }) => state.patientManager.childForms)

export const selectChildFormPersistedMap = (
    state: RootState
) => state.patientManager.childFormsPersistedMap

export const selectIsChildFormPersisted = (
    state: RootState,
    formValueId: string
) => state.patientManager.childFormsPersistedMap[formValueId] ?? true


export const selectChildFormsViewMode = (
    state: RootState
) => state.patientManager.childFormsViewMode

export const selectChildFormViewMode = (
    state: RootState,
    formValueId: string
) => state.patientManager.childFormsViewMode[formValueId]