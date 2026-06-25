import { createSlice, PayloadAction } from "@reduxjs/toolkit"
import { AlertType, IAlertInfo } from "../Entities/ModalEntities"
import { useAppDispatch } from "../ReduxStore"

interface IAlertState<T extends IAlertInfo> {
    isOpen: boolean
    alertObject: T
}

const initialState: IAlertState<IAlertInfo> = {
    isOpen: false,
    alertObject: {} as IAlertInfo,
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

const {
    setAlertMessage,
    closeAlert,
} = UserAlertModalSlice.actions

UserAlertModalSlice.reducer






interface UseAlertModalProps {
	alertType: AlertType,
	userMessage: string,
	detailedMessage: string
}

export function useAlertModal() {
const dispatch = useAppDispatch()


async function showAlertModal(props: UseAlertModalProps) {
    const {alertType, detailedMessage, userMessage} = props
    const alertObject: IAlertInfo = {
        alertType: alertType,
        userMessage: userMessage,
        detailedMessage: detailedMessage,
    };
    dispatch(setAlertMessage({ alertObject }));
}

return {showAlertModal}
}