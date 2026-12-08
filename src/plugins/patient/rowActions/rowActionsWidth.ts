import type { SlotAction } from "../../../core";
import type { PatientRowAction } from "./rowActions";

/** Width of one small icon button of the action column: an icon of 18 px plus 5 px padding on each side. */
export const rowActionButtonWidth = 28;

/** The number of buttons in a row: the inline actions and, if any action is left, the three dots. */
export function rowButtonCount(actions: readonly SlotAction<PatientRowAction>[]): number {
	const inline = actions.filter(({ action }) => action.inline === true).length;
	return inline + (inline < actions.length ? 1 : 0);
}
