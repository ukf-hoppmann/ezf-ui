import { ArrowDownwardOutlined } from "@mui/icons-material"
import { Accordion, AccordionDetails, AccordionSummary, Alert, AlertTitle, Box, Dialog } from "@mui/material"
import { useAppDispatch, useAppSelector } from "../../../../Redux/ReduxStore"
import { closeAlert } from "../../../../Redux/LoggingAndUserinteractions/UserAlertModalSlice"
import { useTranslation } from "react-i18next"




export default function AlertModal() {
    const isOpen = useAppSelector(state => state.warnAndErrorMessage.isOpen)
    const alertObject = useAppSelector(state => state.warnAndErrorMessage.alertObject)
    const dispatch = useAppDispatch()
    const {t} = useTranslation()

    let alertTitle: string
    switch (alertObject.alertType) {
        case 'error':
            alertTitle = t('modalChoices.general.modalTypes.error')
            break
        case 'warning':
            alertTitle = t('modalChoices.general.modalTypes.warning')
            break
        case 'info':
            alertTitle = t('modalChoices.general.modalTypes.info')
            break
        case 'success':
            alertTitle = t('modalChoices.general.modalTypes.success')
            break
        default:
            alertTitle = "Alert"
    }


    return (
        <Dialog 
            open={isOpen} 
            onClose={() => dispatch(closeAlert())}
        >
            <Alert 
                severity={alertObject?.alertType} 
                variant='outlined' 
                sx={{whiteSpace: 'pre-line'}}
            >
                    <AlertTitle>{alertTitle.toUpperCase()}</AlertTitle>
                    {alertObject?.userMessage ? alertObject.userMessage : "No message provided."}

                    <Box sx={{marginY: 2}} />

                    {alertObject?.detailedMessage ? 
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
                        : null
                    }
            </Alert>
        </Dialog>
    )
}