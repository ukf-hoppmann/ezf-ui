import { Alert, Dialog } from "@mui/material"
import { useState } from "react"






interface IWarnMessageProps {
    text: string
    isOpens: boolean
    setCloseDialoge: React.Dispatch<React.SetStateAction<any | null>>
}
export function WarnMessage(props: IWarnMessageProps) {
    // const [dialogText, setDialogText] = useState<string | null>(props.text)
    return (
        //  Show missing value dialog.
        <Dialog open={props.isOpen} onClose={() => props.setCloseDialoge(null)}>
            <Alert severity="warning" color="warning">
                {props.text}
                {/* <button onClick={() => props.setOpenDialog(false)}>Close</button> */}
            </Alert>
        </Dialog>
    )
}