/**
 * What a draggable element of the builder carries (`data` of `@dnd-kit`):
 * typed, with the real ids of the template, no ids with a prefix.
 */
export type DragData = { kind: "field"; fieldId: string; formId: string } | { kind: "form"; formId: string } | { kind: "option"; fieldId: string; optionId: string };

const isText = (value: unknown): value is string => typeof value === "string";

/** Whether a value read from `@dnd-kit` (`data.current`, which is untyped there) is drag data of the builder. */
export function isDragData(value: unknown): value is DragData {
	if (typeof value !== "object" || value === null) return false;
	const data = value as Record<string, unknown>;
	switch (data.kind) {
		case "field":
			return isText(data.fieldId) && isText(data.formId);
		case "form":
			return isText(data.formId);
		case "option":
			return isText(data.fieldId) && isText(data.optionId);
		default:
			return false;
	}
}

/** Whether two elements sit in the same sortable list: an element only takes the place of one of its own list (same kind, same form, or same field). */
export function sameList(left: DragData, right: DragData): boolean {
	if (left.kind === "field" && right.kind === "field") return left.formId === right.formId;
	if (left.kind === "form" && right.kind === "form") return true;
	if (left.kind === "option" && right.kind === "option") return left.fieldId === right.fieldId;
	return false;
}
