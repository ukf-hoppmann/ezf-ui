import { Alert, Dialog } from "@mui/material"
import { useSelector } from "react-redux"
import { RootState } from "../../../Redux/ReduxStore"
import { useAppDispatch } from "../../../Redux/GetSelectors"
import { setWarnIsOpen } from "../../../Redux/WarningsAndErrors/WarnAndErrorSlices"






// interface IWarnMessageProps {
//     text: string | null
//     isOpen: boolean
//     setOpen: React.Dispatch<React.SetStateAction<any | null>>
// }
// export function WarnMessage(props: IWarnMessageProps) {
    
    
//     return (
//         //  Show missing value dialog.
//         <Dialog open={props.isOpen} onClose={() => props.setOpen(null)}>
//             <Alert severity="warning" color="warning">
//                     {props.text}
//             </Alert>
//         </Dialog>
//     )
// }

export function WarnMessageRoot() {
    const warnText = useSelector((state: RootState) => state.warnAndErrorMessage.warnState.warnText)
    const isOpen = useSelector((state: RootState) => state.warnAndErrorMessage.warnState.isOpen)
    const dispatch = useAppDispatch()


    return (
        <Dialog open={isOpen} onClose={() => dispatch(setWarnIsOpen(false))}>
            <Alert severity="warning" color="warning">
                    {warnText}
            </Alert>
        </Dialog>
    )
}