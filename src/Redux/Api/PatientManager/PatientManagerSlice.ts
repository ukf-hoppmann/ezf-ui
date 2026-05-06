import { createEntityAdapter, createSlice, EntityState, PayloadAction } from '@reduxjs/toolkit';
import { v4 as uuidv4 } from "uuid";
import { IPatientCore } from '../../Entities/CorePatientEntities';
import { IForm, IFormField, IProcess } from '../../Entities/ProcessManagerEntities';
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
        setCurPatient(state, action: PayloadAction<IPatientCore | null>) {
            state.curProcess = null;
            state.curForm = null
            state.isFormPersisted = true
            state.childForms = childFormsAdapter.getInitialState()
            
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

        setCurForm(state, action: PayloadAction<{ form: IForm | null, newForm: boolean}>) {

            state.childForms = childFormsAdapter.getInitialState()
            
            console.log("Helper: ", action.payload.newForm);
            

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
        addRecursiveForm(state, action: PayloadAction<{ form: IForm, isPersisted?: boolean}>) {
            const { form, isPersisted = true } = action.payload
            if (!form.child_form_value_id) return
            const newChildForm: ChildFormEntity = {...form, isPersisted }
            childFormsAdapter.addOne(state.childForms, newChildForm)
        },

        // update an existing form
        updateRecursiveForm(state, action: PayloadAction<IForm>){
            const form = action.payload
            if (!form.child_form_value_id) return

            const newChildForm: ChildFormEntity = {...form, isPersisted: false}

            childFormsAdapter.updateOne(state.childForms, {id: form.child_form_value_id, changes: newChildForm})
            // state.childFormsPersistedMap[form.child_form_value_id] = false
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


export const selectIsChildFormPersisted = (state: RootState,formValueId: string) => state.patientManager.childForms.entities[formValueId]?.isPersisted
