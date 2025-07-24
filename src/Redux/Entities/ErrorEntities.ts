import { AlertColor } from "@mui/material";

export type AlertType = AlertColor

export interface IAlertInfo {
  alertType?: AlertType; // Type of alert (e.g., "error", "warning", "info", "success")
  userMessage: string;
  detailedMessage?: string;
}


export interface IConfirmationModalInfo extends IAlertInfo {

  // Optional properties for more detailed information
  confirmationButton?: boolean; // Indicates if a confirmation button is needed
  confirmationButtonText?: string; // Text for the confirmation button
  cancelButtonText?: string; // Text for the cancel button
  // responseFn?: (value: boolean) => void; // Optional callback for confirmation response
}



export interface IError extends IAlertInfo {
  // Additional properties can be added here if needed
  status?: number; // HTTP status code or other relevant status
}

export interface IAlert extends IAlertInfo {
  // Additional properties can be added here if needed
}


export interface IConfirmation extends IConfirmationModalInfo {


}