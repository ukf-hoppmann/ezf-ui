import { AlertColor } from "@mui/material";

export type AlertType = AlertColor | undefined

export interface IAlertInfo {
  alertType?: AlertType; // Type of alert (e.g., "error", "warning", "info", "success")
  modalHeader?: string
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
