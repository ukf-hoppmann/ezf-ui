import type { ReactNode } from "react";
import type { Text } from "./text";

export type ModalSeverity = "error" | "warning" | "info" | "success";

export type ModalWidth = "xs" | "sm" | "md" | "lg" | "xl";

/** One line of the technical details of an alert, e.g. time or error id. */
export interface DetailRow {
	label: Text;
	value: string;
}

/** Fields shared by all dialogs. */
interface ModalRequest {
	/** Without it: the default title of the severity, or "Confirmation required". */
	title?: Text;
	/** Message for the user; line breaks are kept. */
	message?: Text;
	/** Default `sm`. */
	maxWidth?: ModalWidth;
}

export interface AlertRequest extends ModalRequest {
	/** Default `info`. */
	severity?: ModalSeverity;
	/** Technical details, collapsed. */
	details?: DetailRow[];
}

export type ModalHeight = "auto" | "full";
export type ModalActionVariant = "text" | "outlined" | "contained";
export type ModalActionSide = "start" | "end";

/** One button of a confirmation. `T`: the data of the content (`undefined` for `confirm`). */
export interface ModalAction<T = unknown> {
	/** Unique in the list; appears in the result (`action`) and in the test id. */
	id: string;
	label: Text;
	/** Default `text`. */
	variant?: ModalActionVariant;
	/** Default `end`. */
	side?: ModalActionSide;
	/** Whether the button closes the dialog. Default `true`. */
	closes?: boolean;
	/** Result when it closes. Default `false`. */
	confirmed?: boolean;
	/** Runs first, with the current data; may return a promise. */
	onClick?: (data: T) => void | Promise<void>;
}

export interface ConfirmRequest extends ModalRequest {
	confirmText?: Text;
	cancelText?: Text;
	/** Replaces the buttons "Cancel" and "Confirm" completely; at least one must close. */
	actions?: ModalAction<undefined>[];
	/** Default `auto`; `full`: full window height, the content fills the space and scrolls itself. */
	height?: ModalHeight;
}

export interface ConfirmBodyProps<T> {
	data: T;
	/** Replaces the data. */
	setData(data: T): void;
	/** Merges a partial object into the data. */
	updateData(patch: Partial<T>): void;
}

export interface ConfirmWithBodyRequest<T> extends Omit<ConfirmRequest, "actions"> {
	actions?: ModalAction<T>[];
	initialData: T;
	body: (props: ConfirmBodyProps<T>) => ReactNode;
}

export interface ConfirmWithBodyResult<T> {
	confirmed: boolean;
	/** Last state of the content, also when cancelled. */
	data: T;
	/** Id of the button that closed; without `actions` "confirm" or "cancel"; missing when the content threw. */
	action?: string;
}

/** The dialog that is shown now, and how to answer it. */
export type PendingModal =
	| { id: number; kind: "alert"; request: AlertRequest; close(): void }
	| {
			id: number;
			kind: "confirm";
			request: ConfirmRequest;
			answer(confirmed: boolean): void;
	  }
	| {
			id: number;
			kind: "confirmWithBody";
			request: ConfirmWithBodyRequest<unknown>;
			answer(confirmed: boolean, data: unknown, action?: string): void;
	  };

export interface Modals {
	/** Resolves when the user closes the alert. */
	alert(request: AlertRequest): Promise<void>;
	/** Resolves `true` only when the user confirms. */
	confirm(request: ConfirmRequest): Promise<boolean>;
	confirmWithBody<T>(request: ConfirmWithBodyRequest<T>): Promise<ConfirmWithBodyResult<T>>;
	/** For the display (`useSyncExternalStore`). */
	subscribe(listener: () => void): () => void;
	/** The front dialog of the queue; the same object until the queue changes. */
	getSnapshot(): PendingModal | undefined;
}
