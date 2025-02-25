import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Patient {
    piz: string;
    processes: Process[];
}

export interface Process {
    process_id: string;
    process_name: string;
    forms?: Form[];
}

export interface Form {
    form_id: string;
    form_name: string;
    form_position: number;
    form_fields?: FormField[];
}

export interface FormField {
    field_id: string;
    field_name: string;
    field_type: string;
    field_value: string | number | boolean;
    field_mandatory: boolean;
    field_order: number;
    enumValues?: string[];
}

interface ProcessManagerState {
    patient: Patient | null;
}

const initialState: ProcessManagerState = {
    patient: null,
};

const processManagerSlice = createSlice({
    name: 'processManager',
    initialState,
    reducers: {
        
        setFormValues(state, action: PayloadAction<Patient>) {
            state.patient = action.payload;
        }
    }

});

export const { setFormValues } = processManagerSlice.actions;

export default processManagerSlice.reducer;