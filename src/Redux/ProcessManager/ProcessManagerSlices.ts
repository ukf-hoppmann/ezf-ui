import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Form, Patient, Process } from '../Entities/ProcessManagerEntities';


const processManagerSlice = createSlice({
    name: 'processManager',
    
    initialState: {
        patient: null as Patient | null,
        process: null as Process | null,
        form: null as Form | null,
    },

    reducers: {
        
        setPatient(state, action: PayloadAction<Patient>) {
            state.patient = action.payload;
        },

    }

    

});

export const { setPatient } = processManagerSlice.actions;

export default processManagerSlice.reducer;