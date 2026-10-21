import type { Text } from "../modals/text";

/** What a page tells the core about its unsaved changes. */
export interface UnsavedChangesReport {
	/** Tells the user what is lost, in the question before leaving. Without it the general text of the core applies. */
	message?: Text;
}

export interface UnsavedChanges {
	/** Reports unsaved changes; the returned function withdraws exactly this report (calling it again does nothing). */
	report(report: UnsavedChangesReport): () => void;
	/** Whether at least one report is active. */
	hasChanges(): boolean;
	/** For the display (`useSyncExternalStore`). */
	subscribe(listener: () => void): () => void;
	/** The active reports in the order of reporting; the same array until the set changes. */
	getSnapshot(): readonly UnsavedChangesReport[];
}
