import type { LogInput } from "../logging/types";
import type { Text } from "../modals/text";

export interface ReportErrorInput extends Pick<LogInput, "element" | "action" | "message" | "error" | "data"> {
	/** What the user reads: an i18n key or a finished text. */
	userMessage: Text;
	/** Without it the default title of the severity applies. */
	title?: Text;
	/** Default `error`. */
	severity?: "error" | "warning";
}

/** Logs an error and shows it to the user; resolves when the user closes the alert. */
export type ReportError = (input: ReportErrorInput) => Promise<void>;

export interface ReportRequestErrorInput extends ReportErrorInput {
	/** Title of the dialog when the backend sent a message; without it the default title of the severity applies. */
	rejectedTitle?: Text;
	/**
	 * How the failure is shown. `modal` (default): a dialog. `banner`: a banner
	 * that closes itself, for a failure while loading data a page shows in
	 * place; nothing is lost, so no dialog is needed.
	 */
	display?: "modal" | "banner";
}

/**
 * Handles the error of a failed request (the caught value): nothing for
 * `unauthorized`, the backend's message as a dialog without a log entry, or
 * `reportError` with `input`. Resolves when the user closes the dialog. With
 * `display: "banner"` it shows banners instead and resolves at once.
 */
export type ReportRequestError = (error: unknown, input: ReportRequestErrorInput) => Promise<void>;

export interface Errors {
	/** `reportError` with a fixed origin; the same origin returns the same function. */
	forOrigin(origin: string): ReportError;
}
