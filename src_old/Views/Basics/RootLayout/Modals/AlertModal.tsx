import { ArrowDownwardOutlined } from "@mui/icons-material"
import { Accordion, AccordionDetails, AccordionSummary, Alert, AlertTitle, Box, Dialog } from "@mui/material"
import { useTranslation } from "react-i18next"
import { AlertType } from "./ModalProvider";

/** Alert dialog content and close handler passed by ModalProvider. */
export interface IAlertInfo {
	// isOpen: boolean;

	/** Controls the MUI alert severity and translated alert title. */
	alertType?: AlertType;

	/** Closes the alert dialog when the user dismisses it. */
	closeAlert: () => void;

	/** Optional alert header metadata; the current component title is derived from alertType. */
	modalHeader?: string;

	/** Main message rendered in the alert body. */
	userMessage?: string;

	/** Optional diagnostic details shown in an expandable section. */
	detailedMessage?: string;
}


/** Legacy confirmation metadata kept for older modal flows. */
export interface IConfirmationModalInfo extends IAlertInfo {
  /** Text for the confirmation action button. */
  confirmationButtonText?: string;

  /** Text for the cancel action button. */
  cancelButtonText?: string;
}



/** Error payload shape that can be displayed through the alert modal. */
export interface IError extends IAlertInfo {
  /** HTTP status code or another status value supplied by the failing operation. */
  status?: number;
}





/**
 * Renders a modal MUI Alert with translated severity titles and optional details.
 *
 * @param alertObject - Alert content and close callback supplied by ModalProvider.
 */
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
            open={true} 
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
