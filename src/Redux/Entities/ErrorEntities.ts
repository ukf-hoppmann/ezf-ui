import { AlertColor } from "@mui/material";

export type AlertType = AlertColor

export interface IAlertInfo {
  alertType?: AlertType; // Type of alert (e.g., "error", "warning", "info", "success")
  userMessage: string;
  detailedMessage?: string;
}

export interface IError extends IAlertInfo {
  // Additional properties can be added here if needed
  status?: number; // HTTP status code or other relevant status
}

export interface IAlert extends IAlertInfo {
  // Additional properties can be added here if needed
}
