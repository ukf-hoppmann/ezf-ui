import { AlertColor } from "@mui/material"
import { createSlice, PayloadAction } from "@reduxjs/toolkit"

interface IAlertState {
    isOpen: boolean
    alertText: string
    alertType: AlertColor
}

const initialState: IAlertState = {
    isOpen: false,
    alertText: '',
    alertType: 'info',
}


const warnAnderrorMessageSlice = createSlice({
    name: 'warnAndErrorMessage',
    initialState,
    reducers: {

        setAlertMessage(state, action: PayloadAction<{alertText: string, alertType: AlertColor}>) {
            state.alertText = action.payload.alertText
            state.alertType = action.payload.alertType
            state.isOpen = true
        },

        closeAlert(state) {
            state.isOpen = false
            state.alertText = ''
        }
    }
})

export const {
    setAlertMessage,
    closeAlert,
} = warnAnderrorMessageSlice.actions

export default warnAnderrorMessageSlice.reducer