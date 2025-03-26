import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PatientCore } from '../Entities/CorePatientEntities';
import { extractPizFromPatientCore } from '../General/Helper/HelperFunctions';
import { RootState } from '../ReduxStore';
import { Process, Form } from '../Entities/ProcessManagerEntities';

interface PatientManagerState {
    curPatient: PatientCore | null;
    curProcess: Process | null;
    curForm: Form | null;
}

const initialState: PatientManagerState = {
    curPatient: null,
    curProcess: null ,
    curForm: null ,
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
} = patientManagerSlice.actions;


export default patientManagerSlice.reducer;