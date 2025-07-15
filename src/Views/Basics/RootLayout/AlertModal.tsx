import { ArrowDownwardOutlined } from "@mui/icons-material"
import { Accordion, AccordionDetails, AccordionSummary, Alert, AlertTitle, Box, Dialog } from "@mui/material"
import { closeAlert } from "../../../Redux/LoggingAndUserinteractions/UserAlertSlice"
import { useAppDispatch, useAppSelector } from "../../../Redux/ReduxStore"




export function AlertModal() {
    const isOpen = useAppSelector(state => state.warnAndErrorMessage.isOpen)
    const alertObject = useAppSelector(state => state.warnAndErrorMessage.alertObject)
    const dispatch = useAppDispatch()

// 
    console.log("Alert Object: ", alertObject.alertType, alertObject.userMessage, alertObject.detailedMessage);
    


    return (
        <Dialog open={isOpen} onClose={() => dispatch(closeAlert())}>
            <Alert severity={alertObject?.alertType} variant='outlined' >
                    <AlertTitle>{alertObject?.alertType?.toUpperCase()}</AlertTitle>
                        {alertObject?.userMessage ? alertObject.userMessage : "No message provided."}

                    <Box marginY={2} />

                    <Accordion>
                        <AccordionSummary
                            expandIcon= {<ArrowDownwardOutlined fontSize="small" />}
                        >
                            Click for more details
                        </AccordionSummary>
                        <AccordionDetails>
                            {alertObject?.detailedMessage ? alertObject.detailedMessage : "No detailed message provided."}
                        </AccordionDetails>
                    </Accordion>
            </Alert>
        </Dialog>
    )
}
