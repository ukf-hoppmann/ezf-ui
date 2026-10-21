import { useEffect } from "react";
import { unsavedChanges } from "./unsavedChanges";
import type { UnsavedChangesReport } from "./types";

/**
 * A page or plugin tells the core that it holds unsaved changes while `dirty`
 * is true. A change of path (tab, sidebar entry, address) and a reload then
 * ask the user first. The report is withdrawn when `dirty` turns false and
 * when the page goes away. Changes within the page (the query) stay the
 * business of the page.
 */
export function useUnsavedChanges(dirty: boolean, { message }: UnsavedChangesReport = {}): void {
	// The text may be built anew on every render; only its content counts.
	const messageKey = message === undefined ? undefined : JSON.stringify(message);
	useEffect(() => {
		if (!dirty) return;
		return unsavedChanges.report(messageKey === undefined ? {} : { message: JSON.parse(messageKey) });
	}, [dirty, messageKey]);
}
