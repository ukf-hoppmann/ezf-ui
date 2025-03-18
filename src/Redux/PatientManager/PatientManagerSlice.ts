import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface PatientManagerState {
    curPiz: string;
}

const initialState: PatientManagerState = {
    curPiz: '',
};

const patientManagerSlice = createSlice({
    name: 'patientManager',
    initialState,
    reducers: {
        setCurPiz(state, action: PayloadAction<string>) {
            state.curPiz = action.payload;
        },
    },
});

export const { setCurPiz } = patientManagerSlice.actions;

export default patientManagerSlice.reducer;