import { ArrowDownwardOutlined } from "@mui/icons-material"
import { Accordion, AccordionDetails, AccordionSummary, Alert, AlertTitle, Box, Dialog } from "@mui/material"
import { useTranslation } from "react-i18next"


import { AlertColor } from "@mui/material"

export type AlertType = AlertColor | undefined

export interface IAlertInfo {
	isOpen: boolean;
	alertType?: AlertType; // Type of alert (e.g., "error", "warning", "info", "success")
	closeAlert: () => void;
	modalHeader?: string;
	userMessage?: string;
	detailedMessage?: string;
}


export interface IConfirmationModalInfo extends IAlertInfo {
  // Optional properties for more detailed information
  confirmationButtonText?: string; // Text for the confirmation button
  cancelButtonText?: string; // Text for the cancel button
}



export interface IError extends IAlertInfo {
  // Additional properties can be added here if needed
  status?: number; // HTTP status code or other relevant status
}





export function AlertModal(alertObject: IAlertInfo) {
    const {t} = useTranslation()

    let alertTitle: string
    switch (alertObject.alertType) {
        case 'error':
            alertTitle = t('errors.general.modalTypes.error')
            break
        case 'warning':
            alertTitle = t('errors.general.modalTypes.warning')
            break
        case 'info':
            alertTitle = t('errors.general.modalTypes.info')
            break
        case 'success':
            alertTitle = t('errors.general.modalTypes.success')
            break
        default:
            alertTitle = "Alert"
    }


    return (
        <Dialog 
            open={alertObject.isOpen} 
            onClose={() => alertObject.closeAlert()}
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