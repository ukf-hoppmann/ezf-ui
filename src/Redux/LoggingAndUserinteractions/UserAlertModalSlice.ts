import { createSlice, PayloadAction } from "@reduxjs/toolkit"
import { IAlert, IAlertInfo } from "../Entities/ErrorEntities"

interface IAlertState<T extends IAlertInfo> {
    isOpen: boolean
    alertObject: T
}

const initialState: IAlertState<IAlertInfo> = {
    isOpen: false,
    alertObject: {} as IAlert,
}


const UserAlertModalSlice = createSlice({
    name: 'userAlertModalSlice',
    initialState,
    reducers: {

        setAlertMessage<T extends IAlertInfo>(
            state: IAlertState<T>,
            action: PayloadAction<{ alertObject: T }>
        ) {
            state.alertObject = action.payload.alertObject
            state.isOpen = true
        },

        closeAlert(state) {
            state.isOpen = false
        }
    }
})

export const {
    setAlertMessage,
    closeAlert,
} = UserAlertModalSlice.actions

export default UserAlertModalSlice.reducer