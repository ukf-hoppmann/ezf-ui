import { Accordion, AccordionDetails, AccordionSummary, Alert, AlertTitle, Box, Button, Dialog, DialogActions } from "@mui/material";
import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities";
import { getCallback } from "../../../../Redux/LoggingAndUserinteractions/ConfirmationCallbackregistry";
import { respondToConfirmation } from "../../../../Redux/LoggingAndUserinteractions/UserConfirmationModalSlice";
import { useAppDispatch, useAppSelector } from "../../../../Redux/ReduxStore";

/**
 * ConfirmationModal is a reusable modal dialog component that displays a confirmation message to the user.
 * It leverages Redux state to determine its visibility and the content of the confirmation dialog.
 * 
 * The modal presents an alert with a customizable message, alert type, and button texts.
 * Users can confirm or cancel the action, and their response is dispatched to the Redux store.
 * 
 * @component
 * @returns {JSX.Element} The rendered confirmation modal dialog.
 * 
 * @remarks
 * - Uses `useAppDispatch` and `useAppSelector` hooks to interact with the Redux store.
 * - The modal content and behavior are controlled by the `confirmationMessage` slice of the state.
 * - The `confirmationObject` provides customization for alert type, message, and button texts.
 * 
 * @example
 * // This component is typically rendered at the root of your app to handle global confirmations.
 * <ConfirmationModal />
 */

export default function ConfirmationModal() {

    const dispatch = useAppDispatch();
    const isOpen = useAppSelector(state => state.confirmationMessage.isOpen);
    const confirmationObject = useAppSelector(state => state.confirmationMessage.confirmationObject);
    const bodyId = useAppSelector(state => state.confirmationMessage.bodyId);


    // Retrieve the body elements callback if it exists
    // This allows for dynamic rendering of additional content in the modal body
    // If no bodyId is provided, it will return undefined
    let bodyElementsCallback = bodyId ? getCallback(bodyId) : undefined;

    return (
        <Dialog open={isOpen} >
            <Alert severity={confirmationObject?.alertType || "info"} variant='outlined'>
                <AlertTitle>{confirmationObject?.alertType?.toUpperCase() || "Confirmation Required"}</AlertTitle>
                <Box marginY={2} />

                {confirmationObject.userMessage || "Are you sure you want to proceed?"}
                {bodyElementsCallback ? bodyElementsCallback() : null}
                {confirmationObject.detailedMessage ? prepareDetailAccordion(confirmationObject) : null}

                <DialogActions>
                    <Button onClick={() => dispatch(respondToConfirmation(false))}>{confirmationObject?.cancelButtonText || "Cancel"}</Button>
                    <Button onClick={() => dispatch(respondToConfirmation(true))}>{confirmationObject?.confirmationButtonText || "Confirm"}</Button>
                </DialogActions>

            </Alert>
        </Dialog>
    )
}




function prepareDetailAccordion(confirmationObject: IConfirmationModalInfo) {
    if (confirmationObject.detailedMessage) {
        return (
            <Accordion>
                <AccordionSummary>
                    Click for more details
                </AccordionSummary>
                <AccordionDetails>
                    {confirmationObject.detailedMessage}
                </AccordionDetails>
            </Accordion>
        );
    }
    return null;
}