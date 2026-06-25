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

export default UserAlertModalSlice.reducer

/**
 * Hook for managing user alert modal state and actions.
 * @returns Object with functions to open and close the alert modal.
 */
export function useAlertModal() {
    const dispatch = useAppDispatch()

    /**
     * Opens the alert modal with the provided alert information.
     * @param props - Alert configuration including type, user message, and detailed message.
     */
    async function openAlertModal(props: IAlertInfo) {
        const alertObject: IAlertInfo = {
            alertType: props.alertType,
            userMessage: props.userMessage,
            detailedMessage: props.detailedMessage,
            modalHeader: props.modalHeader
        };
        dispatch(setAlertMessage({ alertObject }));
    }

    /**
     * Closes the alert modal.
     */
    async function closeAlertModal() {
        dispatch(closeAlert())
    }

    return {
        openAlertModal,
        closeAlertModal
    }
}