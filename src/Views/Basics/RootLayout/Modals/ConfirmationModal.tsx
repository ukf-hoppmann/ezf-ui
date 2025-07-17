import { Alert, AlertTitle, Box, Button, Dialog, DialogActions } from "@mui/material";
import { useAppDispatch, useAppSelector } from "../../../../Redux/ReduxStore";
import { closeConfirmation } from "../../../../Redux/LoggingAndUserinteractions/UserConfirmationModalSlice";

export default function ConfirmationModal() {

    const dispatch = useAppDispatch();
    const isOpen = useAppSelector(state => state.confirmationMessage.isOpen);
    const confirmationObject = useAppSelector(state => state.confirmationMessage.confirmationObject);





    const handleConfirmation = () => {
        // Logic to handle confirmation action
        // This could involve dispatching an action or calling a function
        dispatch(closeConfirmation());
    }


    const handleCancel = () => {
        // Logic to handle cancellation
        // This could involve dispatching an action or simply closing the modal
        dispatch(closeConfirmation());
    }



    return (
        <Dialog open={isOpen} onClose={() => dispatch(closeConfirmation())}>
            <Alert severity={confirmationObject?.alertType || "info"} variant='outlined'>
                <Box marginY={2} />
                <AlertTitle>{confirmationObject?.alertType || "Confirmation Required"}</AlertTitle>
                {confirmationObject?.userMessage || "Are you sure you want to proceed?"}                

                <DialogActions>
                    <Button onClick={handleCancel}>{confirmationObject?.cancelButtonText || "Cancel"}</Button>
                    <Button onClick={handleConfirmation}>{confirmationObject?.confirmationButtonText || "Confirm"}</Button>
                </DialogActions>

                {/* Confirmation content goes here */}
            </Alert>
        </Dialog>
    )
}


