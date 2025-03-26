import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Form, Process } from '../Entities/ProcessManagerEntities';
import { useAppDispatch } from '../General/GetSelectors';



const processManagerSlice = createSlice({
    name: 'processManager',
    
    initialState: {
        process: null as Process | null,
        form: null as Form | null,
    },

    reducers: {
        
        // setProcess(state, action: PayloadAction<Process|null>) {
        //     state.form = null;
        //     state.process = action.payload;
        // },

        // setForm(state, action: PayloadAction<Form | null>) {
        //     state.form = action.payload;
        // },

    }

    

});

export const { } = processManagerSlice.actions;

export default processManagerSlice.reducer;