import type { FieldType } from "../../process-manager";
import type { Template } from "../model/types";
import { findField, findForm, isFormInsideField } from "../model/query";

/**
 * What a draggable or droppable element of the builder carries (`data` of
 * `@dnd-kit`): typed, with the real ids of the template, no ids with a prefix.
 */
export type DragData =
	/** A field in the list of its form. */
	| { kind: "field"; fieldId: string; formId: string }
	/** A main form in the tree: sorted among the main forms (its whole branch moves). */
	| { kind: "form"; formId: string }
	/** The subform of a subform field in the tree: dragged to move its field. */
	| { kind: "subform"; formId: string; fieldId: string }
	/** The row of a form in the tree (main form or subform): the target of a field, a subform, or a new field. */
	| { kind: "formTarget"; formId: string }
	/** A choice of an enum field. */
	| { kind: "option"; fieldId: string; optionId: string }
	/** A field type of the palette: a field that does not exist yet. */
	| { kind: "newField"; fieldType: FieldType }
	/** The end of the list of the fields of a form (also the whole list of an empty form). */
	| { kind: "fieldList"; formId: string }
	/** The building block „Formular“: a main form in the tree, a subform field in the list; the zone decides. */
	| { kind: "newForm" }
	/** A line in the tree on the level of the main forms: in front of the active main form with this index (`index` = number of main forms for the end). */
	| { kind: "formGap"; index: number };

const isText = (value: unknown): value is string => typeof value === "string";

/** Whether a value read from `@dnd-kit` (`data.current`, which is untyped there) is drag data of the builder. */
export function isDragData(value: unknown): value is DragData {
	if (typeof value !== "object" || value === null) return false;
	const data = value as Record<string, unknown>;
	switch (data.kind) {
		case "field":
			return isText(data.fieldId) && isText(data.formId);
		case "form":
		case "formTarget":
		case "fieldList":
			return isText(data.formId);
		case "subform":
			return isText(data.formId) && isText(data.fieldId);
		case "option":
			return isText(data.fieldId) && isText(data.optionId);
		case "newField":
			return isText(data.fieldType);
		case "newForm":
			return true;
		case "formGap":
			return typeof data.index === "number";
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

/** The form a target puts a field into: a form of the tree, the end of a list, or the form of a row. */
const formOfTarget = (target: DragData): string | undefined => (target.kind === "formTarget" || target.kind === "fieldList" || target.kind === "field" ? target.formId : undefined);

/**
 * Whether `target` is a place `moved` can be dropped on. Sorting: the elements
 * of its own list, itself included (the list needs it to show the gap). Moving a
 * field or a subform: the row of any active form of the tree except the subform of the field
 * itself and the forms below it. A new field: a row, the end of a list, or an
 * active form. A new form: a line of the tree, a row, or the end of a list. Whether the drop then changes anything is up to `applyDrop`.
 */
export function canDrop(template: Template, moved: DragData, target: DragData): boolean {
	if (sameList(moved, target)) return true;
	// The building block „Formular“ never goes into a form of the tree: on a line it is a main form, in the list a subform field.
	if (moved.kind === "newForm" && target.kind === "formGap") return true;
	if (target.kind === "formGap") return false;
	if (moved.kind === "newForm" && target.kind === "formTarget") return false;
	const formId = formOfTarget(target);
	if (formId === undefined) return false;
	const form = findForm(template, formId);
	if (!form?.active) return false;
	switch (moved.kind) {
		case "newField":
		case "newForm":
			return true;
		case "field":
		case "subform":
			if (target.kind !== "formTarget") return false;
			return findField(template, moved.fieldId) !== undefined && !isFormInsideField(template, formId, moved.fieldId);
		default:
			return false;
	}
}
