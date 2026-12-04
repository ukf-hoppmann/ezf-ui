import type { Process } from "../types";

/** A copy of the list with the newest process first, by `created_at`. */
export function sortNewestFirst<Entry extends Pick<Process, "created_at">>(processes: readonly Entry[]): Entry[] {
	return [...processes].sort((a, b) => (a.created_at > b.created_at ? -1 : a.created_at < b.created_at ? 1 : 0));
}

/**
 * The processes to show: all of them, or without the inactive ones. A process
 * without the flag counts as active. The chosen process stays even if it is
 * inactive, so the card of the open process does not vanish under the user. The
 * order and the list it got stay as they are.
 */
export function visibleProcesses<Entry extends Pick<Process, "active" | "process_value_id">>(processes: readonly Entry[], showInactive: boolean, chosenId: string | undefined): Entry[] {
	return showInactive ? [...processes] : processes.filter((process) => process.active !== false || process.process_value_id === chosenId);
}

/** How the list of the processes is ordered: by time alone, or in a group per template. */
export type ProcessOrder = "time" | "template";
/** Whether the newest or the oldest process comes first. */
export type ProcessDirection = "newest" | "oldest";

export interface ProcessSort {
	order: ProcessOrder;
	direction: ProcessDirection;
}

/** The order the list starts with: by time, the newest first. */
export const defaultProcessSort: ProcessSort = { order: "time", direction: "newest" };

/** A group of the list: the processes of one template, or all of them (without `templateId`) when ordered by time. */
export interface ProcessGroup<Entry> {
	templateId?: string;
	processes: Entry[];
}

/**
 * The processes in the order of `sort`, as groups. By time there is one group
 * without a template; by template there is a group per template, each in the
 * direction of `sort`, and the groups follow their first process in the same
 * direction. No processes give no group. The list it gets stays unchanged.
 */
export function arrangeProcesses<Entry extends Pick<Process, "created_at" | "process_id">>(processes: readonly Entry[], sort: ProcessSort): ProcessGroup<Entry>[] {
	if (processes.length === 0) return [];
	const sorted = sortNewestFirst(processes);
	if (sort.direction === "oldest") sorted.reverse();
	if (sort.order === "time") return [{ processes: sorted }];
	const groups = new Map<string, Entry[]>();
	for (const process of sorted) {
		const group = groups.get(process.process_id);
		if (group) group.push(process);
		else groups.set(process.process_id, [process]);
	}
	return [...groups].map(([templateId, entries]) => ({ templateId, processes: entries }));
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
