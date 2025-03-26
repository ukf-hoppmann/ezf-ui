import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Form, Process } from '../Entities/ProcessManagerEntities';



const processManagerSlice = createSlice({
    name: 'processManager',
    
    initialState: {
        curProcess: null as Process | null,
        curForm: null as Form | null,
    },

    reducers: {
        
        setCurProcess(state, action: PayloadAction<Process|null>) {
            state.curForm = null;
            state.curProcess = action.payload;
        },

        setCurForm(state, action: PayloadAction<Form | null>) {
            state.curForm = action.payload;
        },

    }

    

});

export const { 
    setCurProcess,
    setCurForm,
} = processManagerSlice.actions;

export default processManagerSlice.reducer;