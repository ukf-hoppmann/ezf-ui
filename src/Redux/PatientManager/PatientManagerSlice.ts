import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Form, Patient, Process } from '../Entities/ProcessManagerEntities';

interface PatientManagerState {
    // curPiz: string;
    curPatient: Patient | null;
    curProcess: Process | null;
    curForm: Form | null;
}

const initialState: PatientManagerState = {
    curPatient: null,
    curProcess: null,
    curForm: null,
};

const patientManagerSlice = createSlice({
    name: 'patientManager',
    initialState,
    reducers: {

        setCurPatient(state, action: PayloadAction<Patient>) {
            state.curProcess = null;
            state.curPatient = action.payload;
        },

        setCurProcess(state, action: PayloadAction<Process | null>) {
            state.curForm = null;
            state.curProcess = action.payload;
        },

        setCurForm(state, action: PayloadAction<Form | null>) {
            state.curForm = action.payload;
        },

    },
});

export const { 
    setCurPatient,
    setCurProcess,
    setCurForm
} = patientManagerSlice.actions;

export default patientManagerSlice.reducer;