import { Alert, Dialog } from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../Redux/GetSelectors"
import { closeAlert } from "../../../Redux/WarningsAndErrors/WarnAndErrorSlices"




export function WarnMessage() {
    const warnText = useAppSelector(state => state.warnAndErrorMessage.alertText)
    const isOpen = useAppSelector(state => state.warnAndErrorMessage.isOpen)
    const alertType = useAppSelector(state => state.warnAndErrorMessage.alertType)
    const dispatch = useAppDispatch()


    return (
        <Dialog open={isOpen} onClose={() => dispatch(closeAlert())}>
            <Alert severity={alertType} variant="outlined">
                    {warnText}
            </Alert>
        </Dialog>
    )
}
