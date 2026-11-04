/**
 * What a draggable element of the builder carries (`data` of `@dnd-kit`):
 * typed, with the real ids of the template, no ids with a prefix.
 */
export type DragData =
	| { kind: "field"; fieldId: string; formId: string }
	| { kind: "form"; formId: string }
	| { kind: "option"; fieldId: string; optionId: string };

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
