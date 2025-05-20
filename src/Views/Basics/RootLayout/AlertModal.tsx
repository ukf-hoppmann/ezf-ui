import { Alert, AlertTitle, Dialog } from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../Redux/GetSelectors"
import { closeAlert } from "../../../Redux/LoggingAndUserinteractions/UserAlertSlice"




export function AlertModal() {
    const warnText = useAppSelector(state => state.warnAndErrorMessage.alertText)
    const isOpen = useAppSelector(state => state.warnAndErrorMessage.isOpen)
    const alertType = useAppSelector(state => state.warnAndErrorMessage.alertType)
    const dispatch = useAppDispatch()


    return (
        <Dialog open={isOpen} onClose={() => dispatch(closeAlert())}>
            <Alert severity={alertType} variant='outlined' >
                <AlertTitle>{alertType.toUpperCase()}</AlertTitle>
                    {warnText}
            </Alert>
        </Dialog>
    )
}
