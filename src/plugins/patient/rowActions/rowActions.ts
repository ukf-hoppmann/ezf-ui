import type { ViewParameters, ViewTarget } from "../../../core";

/** The slot of the patient table: other plugins contribute actions that show as an icon in each row. */
export const patientRowActionsSlot = "patient.row-actions";

/** Fields of a row action beyond `ActionContribution`. */
export interface PatientRowAction {
	/** Page to open; the current page if missing. */
	target?: ViewTarget;
	/** View parameters of the target page, e.g. `{ edit: "1" }`. */
	view?: ViewParameters;
	/** Run on double click; the first primary action wins. */
	primary?: boolean;
	/** Shown as an icon in the row; without it the action is an item of the menu behind the three dots. */
	inline?: boolean;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isName = (value: unknown): value is Record<string, unknown> => isObject(value) && typeof value.ownerId === "string" && typeof value.name === "string";

/** Whether the fields beyond `ActionContribution` of a contribution have the shape of `PatientRowAction`. */
export function isPatientRowAction(action: object): boolean {
	const { target, view, primary, inline } = action as Record<string, unknown>;
	if (target !== undefined && !(isName(target) && (target.host === undefined || isName(target.host)))) return false;
	if (view !== undefined && !(isObject(view) && Object.values(view).every((value) => typeof value === "string"))) return false;
	return (primary === undefined || typeof primary === "boolean") && (inline === undefined || typeof inline === "boolean");
}
