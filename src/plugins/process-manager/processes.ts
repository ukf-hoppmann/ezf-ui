import type { Process } from "./types";

/** A copy of the list with the newest process first, by `created_at`. */
export function sortNewestFirst<Entry extends Pick<Process, "created_at">>(processes: readonly Entry[]): Entry[] {
	return [...processes].sort((a, b) => (a.created_at > b.created_at ? -1 : a.created_at < b.created_at ? 1 : 0));
}

const dateTime = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/;

/**
 * Date and time of a process without seconds, e.g. „2026-10-12 14:03“, as the
 * backend wrote it (no conversion of the time zone). A text in another form is
 * shown as it is.
 */
export function formatProcessDate(value: string): string {
	const match = dateTime.exec(value);
	return match ? `${match[1]} ${match[2]}` : value;
}
