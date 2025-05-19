import { createSlice, PayloadAction } from "@reduxjs/toolkit"


interface IWarnState{
    isOpen: boolean
    warnText: string
}

interface IWarnAndErrorMessageState{
    warnState: IWarnState
}

const initialState: IWarnAndErrorMessageState = {
   warnState: {} as IWarnState
}


const warnAnderrorMessageSlice = createSlice({
    name: 'warnAndErrorMessage',
    initialState,
    reducers: {

        setWarnMessage(state, action: PayloadAction<string>) {
            state.warnState.warnText = action.payload
            state.warnState.isOpen = true
        },

        setWarnIsOpen(state, action: PayloadAction<boolean>) {
            state.warnState.isOpen = action.payload
            state.warnState.warnText = ''
        }
    }
})

export const {
    setWarnMessage,
    setWarnIsOpen,
} = warnAnderrorMessageSlice.actions

export default warnAnderrorMessageSlice.reducer