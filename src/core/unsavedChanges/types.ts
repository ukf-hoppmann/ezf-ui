import type { Text } from "../modals/text";

/** Which changes of the address a report holds: only those of the path (default), or those of the query as well. */
export type UnsavedChangesScope = "path" | "query";

/** What a page tells the core about its unsaved changes. */
export interface UnsavedChangesReport {
	/** `"path"` (default) holds a change of the path; `"query"` also a change that only touches the query (another patient, a view parameter, back within the page). */
	scope?: UnsavedChangesScope;
	/** Tells the user what is lost, in the question before leaving. Without it the general text of the core applies. */
	message?: Text;
}

export interface UnsavedChanges {
	/** Reports unsaved changes; the returned function withdraws exactly this report (calling it again does nothing). */
	report(report: UnsavedChangesReport): () => void;
	/** Whether at least one report is active. */
	hasChanges(): boolean;
	/** Whether at least one active report holds changes of the query (`scope: "query"`). */
	holdsQuery(): boolean;
	/**
	 * Runs `action`, and every navigation it starts synchronously is let through by the guard; the reports stay.
	 * The bypass ends with the action, also when it throws.
	 */
	bypassOnce<T>(action: () => T): T;
	/** Whether a `bypassOnce` action is running. */
	isBypassed(): boolean;
	/** For the display (`useSyncExternalStore`). */
	subscribe(listener: () => void): () => void;
	/** The active reports in the order of reporting; the same array until the set changes. */
	getSnapshot(): readonly UnsavedChangesReport[];
}
