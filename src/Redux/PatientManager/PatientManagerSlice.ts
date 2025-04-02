import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PatientCore } from '../Entities/CorePatientEntities';
import { extractPizFromPatientCore } from '../General/Helper/HelperFunctions';
import { RootState } from '../ReduxStore';
import { Process, Form, FormField } from '../Entities/ProcessManagerEntities';

interface PatientManagerState {
    curPatient: PatientCore | null;
    curProcess: Process | null;
    curForm: Form | null;
    isNewProcess: boolean
}

const initialState: PatientManagerState = {
    curPatient: null,
    curProcess: null ,
    curForm: null ,
    isNewProcess: false
};


const patientManagerSlice = createSlice({
    name: 'patientManager',
    initialState,
    reducers: {
        
        setCurPatient(state, action: PayloadAction<PatientCore | null>) {
            state.curProcess = null;
            state.curPatient = action.payload;
        },

        setCurProcess(state, action: PayloadAction<Process|null>) {
            // state.curForm = null;
            state.curProcess = action.payload;
        },

        setCurForm(state, action: PayloadAction<Form | null>) {
            state.curForm = action.payload;
        },

        setFormField(state, action: PayloadAction<FormField>) {
            const newList = state.curForm?.form_fields?.map(obj => 
                obj.field_id == action.payload.field_id ? action.payload : obj
            )
            if (state.curForm != null && newList != null)
                state.curForm.form_fields = newList
        }

    },
});


export const selectCurPiz = (state: RootState) => {
    let returnValue: string | undefined;
    if (state.patientManager.curPatient !== null){
        returnValue = extractPizFromPatientCore(state.patientManager.curPatient)
    }
    return returnValue
}



export const { 
    setCurPatient,
    setCurProcess,
    setCurForm,
    setFormField
} = patientManagerSlice.actions;


export default patientManagerSlice.reducer;