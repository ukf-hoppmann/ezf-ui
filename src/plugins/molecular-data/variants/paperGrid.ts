import type { SnvRow, SnvValue } from "../types";

/** The grid of header row and papers: the same tracks, the same padding. */
export const paperPadding = 1.5;
export const slotGap = 2;

/** The value of a field in a row: `[variant, name]`, `[general, name]` or `[specific, patientId, name]`. */
export function valueOf(row: SnvRow, path: readonly string[]): SnvValue | SnvValue[] | undefined {
	const [group, first, second] = path;
	if (group === "variant" && first !== undefined) return row.variant[first];
	if (group === "general" && first !== undefined) return row.general[first];
	if (group === "specific" && first !== undefined && second !== undefined) return row.specific[first]?.[second];
	return undefined;
}
