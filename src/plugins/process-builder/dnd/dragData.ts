import type { FieldType } from "../../process-manager";
import type { Template } from "../model/types";
import { isOptionOn } from "../model/fieldInfo";
import { findField, findForm, isFormInsideField, isFormWithin } from "../model/query";

/**
 * Whether dragging may turn a main form into a subform field and back
 * (`formToField` / `fieldToForm`; spec TASK-117 and STORY-020, section 2).
 * Switched off ON PURPOSE, not forgotten: the backend does not remove the old
 * main form when a saved form is turned into a subform field. After the save the
 * same `form_id` comes back twice (main form and subform), and the tree
 * (MUI `SimpleTreeView`, which needs unique ids) crashes. Everything that decides
 * or shows a conversion asks this constant, so the code stays compiled and
 * tested. Switch it on only when the backend handles it (collected under EPIC-005);
 * the tests marked `skipIf(!conversionEnabled)` then run again.
 * Restoring a removed main form on a line of the tree is no conversion and stays.
 */
export const conversionEnabled = false;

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
	/** A removed field (or a field of a removed main form) in „Entfernt“: dragged out to restore it elsewhere. */
	| { kind: "removedField"; fieldId: string }
	/** A removed main form in „Entfernt“: dragged to a line of the tree to restore it, or into a list to become a subform field. */
	| { kind: "removedForm"; formId: string }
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
		case "removedForm":
			return isText(data.formId);
		case "removedField":
			return isText(data.fieldId);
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
	if (moved.kind === "removedField" || moved.kind === "removedForm") return canDropRemoved(template, moved, target);
	if (sameList(moved, target)) return true;
	// The building block „Formular“ never goes into a form of the tree: on a line it is a main form, in the list a subform field.
	if (moved.kind === "newForm" && target.kind === "formGap") return true;
	// An active element changes its kind: a subform field on a line becomes a main form, a main form in a list a subform field.
	// Switched off (see `conversionEnabled`): without these two lines the cases fall through to the refusals below.
	if (conversionEnabled && target.kind === "formGap" && (moved.kind === "subform" || moved.kind === "field")) return canBecomeMainForm(template, moved.fieldId);
	if (conversionEnabled && moved.kind === "form" && (target.kind === "fieldList" || target.kind === "field")) return canBecomeSubformField(template, moved.formId, target.formId);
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

/**
 * Where an entry of „Entfernt“ can be dropped (spec STORY-020, section 2). A
 * field: on the row of any active form, in a list, or on a field of a list, but
 * not into its own subform or below it; on a line of the main forms only if it
 * is a subform field with a single entry (it becomes a main form). A main form:
 * on a line of the main forms (restored there), or in a list of an active form
 * that is not part of it (it becomes a subform field); never on the row of a form.
 */
function canDropRemoved(template: Template, moved: Extract<DragData, { kind: "removedField" | "removedForm" }>, target: DragData): boolean {
	if (moved.kind === "removedField") {
		const field = findField(template, moved.fieldId);
		if (!field) return false;
		// A subform field on a line would become a main form: a conversion, switched off (see `conversionEnabled`).
		if (target.kind === "formGap") return conversionEnabled && canBecomeMainForm(template, moved.fieldId);
		const formId = formOfTarget(target);
		if (formId === undefined) return false;
		if (!findForm(template, formId)?.active) return false;
		return !isFormInsideField(template, formId, moved.fieldId);
	}
	if (!template.forms.some((form) => form.form_id === moved.formId)) return false;
	// On a line the form is only restored (no conversion, stays on).
	if (target.kind === "formGap") return true;
	// In a list it would become a subform field: a conversion, switched off (see `conversionEnabled`).
	if (!conversionEnabled || (target.kind !== "fieldList" && target.kind !== "field")) return false;
	return canBecomeSubformField(template, moved.formId, target.formId);
}

/** Whether a subform field can become a main form on a line: it has a subform and holds a single entry. */
function canBecomeMainForm(template: Template, fieldId: string): boolean {
	const field = findField(template, fieldId);
	return field !== undefined && field.field_type === "form" && field.child_forms.length > 0 && isOptionOn(field, "single_child_formvalue");
}

/** Whether a main form can become a subform field in the list of `targetFormId`: the form is active and neither the form itself nor below it. */
function canBecomeSubformField(template: Template, formId: string, targetFormId: string): boolean {
	return findForm(template, targetFormId)?.active === true && !isFormWithin(template, targetFormId, formId);
}

/** Why a drop that would convert the dragged element is not possible: a subform field needs „Nur ein Eintrag“, a main form cannot go into itself or below it. Nothing for any other refusal. */
export type DropBlock = "needsSingleEntry" | "inside";

/**
 * The reason `canDrop` refuses a drop that is meant to convert an active element
 * (spec TASK-117), so that the drag label can tell it; `undefined` when the drop is
 * accepted or refused for another reason.
 */
export function dropBlock(template: Template, moved: DragData, target: DragData): DropBlock | undefined {
	// No conversion, so no reason to tell why one is refused (see `conversionEnabled`).
	if (!conversionEnabled) return undefined;
	if (target.kind === "formGap" && (moved.kind === "subform" || moved.kind === "field")) {
		const field = findField(template, moved.fieldId);
		const subformField = field !== undefined && field.field_type === "form" && field.child_forms.length > 0;
		return subformField && !canBecomeMainForm(template, moved.fieldId) ? "needsSingleEntry" : undefined;
	}
	if (moved.kind === "form" && (target.kind === "fieldList" || target.kind === "field")) {
		return findForm(template, target.formId)?.active === true && isFormWithin(template, target.formId, moved.formId) ? "inside" : undefined;
	}
	return undefined;
}
