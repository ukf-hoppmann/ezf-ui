/** A small store for the short note „copied“ of one open dialog (for `useSyncExternalStore`). */
export interface CopyFeedback {
	subscribe(listener: () => void): () => void;
	getSnapshot(): boolean;
	/** Shows the note; shown again, it lasts longer. */
	show(): void;
}

/** The note lasts `durationMs` (default 2000) after the last `show`. */
export function createCopyFeedback(durationMs = 2000): CopyFeedback {
	let shown = false;
	let timer: ReturnType<typeof setTimeout> | undefined;
	const listeners = new Set<() => void>();
	const set = (next: boolean) => {
		if (shown === next) return;
		shown = next;
		for (const listener of [...listeners]) listener();
	};
	return {
		subscribe(listener) {
			listeners.add(listener);
			return () => void listeners.delete(listener);
		},
		getSnapshot: () => shown,
		show() {
			clearTimeout(timer);
			set(true);
			timer = setTimeout(() => set(false), durationMs);
		},
	};
}
