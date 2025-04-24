import { Alert, Dialog } from "@mui/material"

interface IWarnMessageProps {
    text: string
    openDialog: boolean
    setOpenDialog: React.Dispatch<React.SetStateAction<string | null>>
}
export function WarnMessage(props: IWarnMessageProps) {
    return (
        //  Show missing value dialog.
        <Dialog open={props.openDialog} onClose={() => props.setOpenDialog(null)}>
            <Alert severity="warning" color="warning">
                {props.text}
                {/* <button onClick={() => props.setOpenDialog(false)}>Close</button> */}
            </Alert>
        </Dialog>
    )
}