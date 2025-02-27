import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Patient } from '../Entities/ProcessManagerEntities';


interface ProcessManagerState {
    patient: Patient | null;
}

// const initialState: ProcessManagerState = {
//     patient: null,
// };





const processManagerSlice = createSlice({
    name: 'processManager',
    initialState: {
        patient: null as Patient | null,
    },
    reducers: {
        
        setFormValues(state, action: PayloadAction<Patient>) {
            state.patient = action.payload;
        },

    }

});

export const { setFormValues } = processManagerSlice.actions;

export default processManagerSlice.reducer;