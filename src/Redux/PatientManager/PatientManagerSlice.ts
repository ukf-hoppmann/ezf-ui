import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { IPatientCore } from '../Entities/CorePatientEntities';
import { extractPizFromPatientCore } from '../../General/Helper/HelperFunctions';
import { RootState } from '../ReduxStore';
import { IForm, IFormField, IProcess } from '../Entities/ProcessManagerEntities';

interface PatientManagerState {
    curPatient: IPatientCore | null;
    curProcess: IProcess | null;
    curForm: IForm | null;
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
        
        setCurPatient(state, action: PayloadAction<IPatientCore>) {
                state.curProcess = null;
                state.curPatient = action.payload;
        },

        setCurProcess(state, action: PayloadAction<{process: IProcess, origin?: string}>) {
            state.curProcess = action.payload.process;
        },

        setCurForm(state, action: PayloadAction<IForm | null>) {
            state.curForm = action.payload;
        },

        setFormField(state, action: PayloadAction<IFormField>) {
            const newList = state.curForm?.form_fields?.map(obj => 
                obj.field_id == action.payload.field_id ? action.payload : obj
            )
            if (state.curForm != null && newList != null)
                state.curForm.form_fields = newList
        }

    },
});


export const getCurPiz = (state: RootState) => {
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