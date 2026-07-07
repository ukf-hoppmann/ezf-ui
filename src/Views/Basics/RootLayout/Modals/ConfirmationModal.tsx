// import { Accordion, AccordionDetails, AccordionSummary, Alert, AlertTitle, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid } from "@mui/material";
// import { IConfirmationModalInfo } from "../../../../Redux/Entities/ModalEntities";
// // import { getCallback } from "../../../../Redux/LoggingAndUserinteractions/ModalRegistry";
// import { getConfirmationBodyElement, IBodyElement } from "../../../../Redux/LoggingAndUserinteractions/ModalRegistry";
// import { IConfirmationResponse, respondToConfirmation } from "../../../../Redux/LoggingAndUserinteractions/UserConfirmationModalSlice";
// import { useAppDispatch, useAppSelector } from "../../../../Redux/ReduxStore";
// import { useTranslation } from "react-i18next";

// /**
//  * ConfirmationModal is a reusable modal dialog component that displays a confirmation message to the user.
//  * It leverages Redux state to determine its visibility and the content of the confirmation dialog.
//  * 
//  * The modal presents an alert with a customizable message, alert type, and button texts.
//  * Users can confirm or cancel the action, and their response is dispatched to the Redux store.
//  * 
//  * @component
//  * @returns {JSX.Element} The rendered confirmation modal dialog.
//  * 
//  * @remarks
//  * - Uses `useAppDispatch` and `useAppSelector` hooks to interact with the Redux store.
//  * - The modal content and behavior are controlled by the `confirmationMessage` slice of the state.
//  * - The `confirmationObject` provides customization for alert type, message, and button texts.
//  * 
//  * @example
//  * // This component is typically rendered at the root of your app to handle global confirmations.
//  * <ConfirmationModal />
//  */





// export function ConfirmationModal() {

//     const dispatch = useAppDispatch();
//     const isOpen = useAppSelector(state => state.confirmationMessage.isOpen);
//     const confirmationObject = useAppSelector(state => state.confirmationMessage.confirmationObject);
//     const bodyId = useAppSelector(state => state.confirmationMessage.bodyId);
//     const {t} = useTranslation()


//     // Retrieve the body elements callback if it exists
//     // This allows for dynamic rendering of additional content in the modal body
//     // If no bodyId is provided, it will return undefined
//     const bodyElement = bodyId ? getConfirmationBodyElement(bodyId) : undefined;


//     // Removed unused generic parameter T to fix compile error
//     const onClickEventHandler = (buttenEvent: boolean) => {
//         let responseValue = {} as IConfirmationResponse
//         if (buttenEvent) {
//             responseValue.buttonSelection = true
//             responseValue.data = bodyElement?.elementValue
//         } else {
//             responseValue.buttonSelection = false
//         }
//         dispatch(respondToConfirmation(responseValue))
//     }


//     let alertTitle: string
//     switch (confirmationObject.alertType) {
//         case 'error':
//             alertTitle = t('errors.general.modalTypes.error')
//             break
//         case 'warning':
//             alertTitle = t('errors.general.modalTypes.warning')
//             break
//         case 'info':
//             alertTitle = t('errors.general.modalTypes.info')
//             break
//         case 'success':
//             alertTitle = t('errors.general.modalTypes.success')
//             break
//         default:
//             alertTitle = "Alert"
//     }



    


//     /// Check if the an alert type is given if so use the alert UI else use a genreic UI
//     if (confirmationObject.alertType) {
//         return (
//         <Dialog open={isOpen} >
//             <Alert severity={confirmationObject?.alertType || "info"} variant='outlined' >
//                 <AlertTitle>{alertTitle.toUpperCase() || t('errors.general.confirmationRequirement')}</AlertTitle>
                
//                 <Box sx={{marginY: 1}} />
                
//                 <PrepareModalBody 
//                     bodyElement={bodyElement}
//                     confirmationObject={confirmationObject}
//                     onClickEventHandler={onClickEventHandler}
//                 />

//             </Alert>
//         </Dialog>
//         )

//     } else {
//         return (
//             <Dialog open={isOpen} >
//                 <Box >
//                     <DialogTitle>{confirmationObject.modalHeader ?? t('errors.general.confirmationRequirement')}</DialogTitle>

//                     <DialogContent>
//                         <Box sx={{marginY: 1}} />
//                         <PrepareModalBody 
//                             bodyElement={bodyElement}
//                             confirmationObject={confirmationObject}
//                             onClickEventHandler={onClickEventHandler}
//                         />
//                     </DialogContent>
//                 </Box>
//             </Dialog>
//         )
//     }
// }



// interface IPrepareModalBody {
//     confirmationObject: IConfirmationModalInfo
//     bodyElement: IBodyElement<unknown> | undefined
//     onClickEventHandler: (butttonEvent: boolean) => void
// }

// function PrepareModalBody(props: IPrepareModalBody) {

//     const {confirmationObject, bodyElement, onClickEventHandler} = props
//     const {t} = useTranslation()


//     return (
//         <>
//             {/* Show if a user message is given else show default message */}
//             {confirmationObject.userMessage}
            
//             <Box sx={{marginY: 1}} />
            
//             {/* // if an confirmation body is given show it  */}
//             {bodyElement ? bodyElement.jsxElement : null}
//             {/* {bodyElementsCallback ? bodyElementsCallback() : null} */}

//             {/* If a detailed message is given show it in an accordeon */}
//             {confirmationObject.detailedMessage ? prepareDetailAccordion(confirmationObject) : null}

//             <DialogActions sx={{justifyContent: 'left'}}>
//                     <Grid container sx={{width: "100%"}} >
//                         <Grid size={'auto'}>
//                             <Button onClick={() => onClickEventHandler(false)}>
//                                 {confirmationObject?.cancelButtonText || t('errors.general.cancel')}
//                             </Button>

//                         </Grid>
                        
//                         <Grid size={'grow'} />

//                         <Grid size={'auto'}>
//                             <Button onClick={() => onClickEventHandler(true)}>{
//                                 confirmationObject?.confirmationButtonText || t('errors.general.confirm')
//                             }</Button>
//                         </Grid>

//                     </Grid>
//             </DialogActions>
//         </>
//     )
// }






// function prepareDetailAccordion(confirmationObject: IConfirmationModalInfo) {
//     if (confirmationObject.detailedMessage) {
//         return (
//             <Accordion>
//                 <AccordionSummary>
//                     Click for more details
//                 </AccordionSummary>
//                 <AccordionDetails>
//                     {confirmationObject.detailedMessage}
//                 </AccordionDetails>
//             </Accordion>
//         );
//     }
//     return null;
// }