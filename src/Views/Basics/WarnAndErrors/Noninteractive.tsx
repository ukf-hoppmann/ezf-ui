import { Alert, Dialog, Stack } from "@mui/material"






interface IWarnMessageProps {
    text: string | null
    isOpen: boolean
    setOpen: React.Dispatch<React.SetStateAction<any | null>>
}
export function WarnMessage(props: IWarnMessageProps) {
    
    
    return (
        //  Show missing value dialog.
        <Dialog open={props.isOpen} onClose={() => props.setOpen(null)}>
            <Alert severity="warning" color="warning">
                    {props.text}
            </Alert>
        </Dialog>
    )
}