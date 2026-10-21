import type { UnsavedChanges, UnsavedChangesReport } from "./types";

/**
 * Creates an independent register of unsaved changes. The core uses one
 * instance (`unsavedChanges`); tests create their own. It is not bound to
 * React: anything can report, the guard of the navigation reads it.
 */
export function createUnsavedChanges(): UnsavedChanges {
	// Every report gets its own entry, so two equal reports are withdrawn separately.
	let entries: { report: UnsavedChangesReport }[] = [];
	let snapshot: readonly UnsavedChangesReport[] = [];
	const listeners = new Set<() => void>();

	const changed = () => {
		snapshot = entries.map(({ report }) => report);
		listeners.forEach((listener) => listener());
	};

	return {
		report(report) {
			const entry = { report };
			entries = [...entries, entry];
			changed();
			return () => {
				if (!entries.includes(entry)) return;
				entries = entries.filter((other) => other !== entry);
				changed();
			};
		},

		hasChanges: () => entries.length > 0,

		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},

		getSnapshot: () => snapshot,
	};
}
