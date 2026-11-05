import { newField, newForm } from "../model/createTemplate";
import { fieldToForm, formToField, insertField, insertMainForm, moveField, reorderEnumOption, reorderField, reorderForm, restoreForm } from "../model/edit";
import { activeEnumOptions, activeFields, activeForms, findField, findForm, formOfField, parentFieldOfForm } from "../model/query";
import type { Template } from "../model/types";
import { canDrop, type DragData } from "./dragData";

/** What a drop did: the new template, the new field if one was made, and the form of the tree to highlight for a moment. */
export interface DropResult {
	template: Template;
	addedFieldId?: string;
	/** The form the new field was put into. */
	addedToFormId?: string;
	/** The main form a new form block became, or an entry of „Entfernt“ turned into or came back as. */
	addedFormId?: string;
	/** The form the editor has to show after the drop: the form of the list a removed form was dropped into (the address may still name the removed form, which is now a subform). */
	showFormId?: string;
	flashFormId?: string;
}

/**
 * The template after `moved` was dropped on `target` (spec STORY-018, sections
 * 3 and 4): it takes the place of the target among its list, goes to the end of
 * a form of the tree, or, for a field type of the palette, becomes a new field
 * in front of a row or at the end. The template itself comes back when nothing
 * changes: dropped on itself, on a place `canDrop` does not accept, on an
 * inactive choice, or on the form the field is in already. It only picks the
 * model function; the order and the rules of moving are the model's business.
 */
export function applyDrop(template: Template, moved: DragData, target: DragData): DropResult {
	const unchanged: DropResult = { template };
	if (!canDrop(template, moved, target)) return unchanged;
	if (moved.kind === "removedField" || moved.kind === "removedForm") return applyRemovedDrop(template, moved, target);

	if (target.kind === "formGap" && (moved.kind === "field" || moved.kind === "subform")) return fieldBecomesMainForm(template, moved.fieldId, target.index);
	if (moved.kind === "form" && (target.kind === "fieldList" || target.kind === "field")) return formBecomesField(template, moved.formId, target);

	if (moved.kind === "field" && target.kind === "field") {
		if (moved.fieldId === target.fieldId) return unchanged;
		const form = findForm(template, moved.formId);
		const fields = form ? activeFields(form) : [];
		const at = fields.findIndex((candidate) => candidate.field_id === target.fieldId);
		if (at < 0 || !fields.some((candidate) => candidate.field_id === moved.fieldId)) return unchanged;
		return { template: reorderField(template, moved.fieldId, at) };
	}
	if (moved.kind === "form" && target.kind === "form") {
		if (moved.formId === target.formId) return unchanged;
		const forms = activeForms(template.forms);
		const at = forms.findIndex((candidate) => candidate.form_id === target.formId);
		if (at < 0 || !forms.some((candidate) => candidate.form_id === moved.formId)) return unchanged;
		return { template: reorderForm(template, moved.formId, at) };
	}
	if (moved.kind === "option" && target.kind === "option") {
		if (moved.optionId === target.optionId) return unchanged;
		const field = findField(template, moved.fieldId);
		const options = field ? activeEnumOptions(field) : [];
		const at = options.findIndex((candidate) => candidate.id === target.optionId);
		if (at < 0 || !options.some((candidate) => candidate.id === moved.optionId)) return unchanged;
		return { template: reorderEnumOption(template, moved.fieldId, moved.optionId, at) };
	}
	if ((moved.kind === "field" || moved.kind === "subform") && target.kind === "formTarget") {
		if (formOfField(template, moved.fieldId)?.form_id === target.formId) return unchanged;
		return { template: moveField(template, moved.fieldId, target.formId), flashFormId: target.formId };
	}
	if (moved.kind === "newForm" && target.kind === "formGap") {
		const created = newForm();
		return { template: insertMainForm(template, created, target.index), addedFormId: created.form_id };
	}
	if (moved.kind === "newField" || moved.kind === "newForm") {
		const created = newField(moved.kind === "newForm" ? "form" : moved.fieldType);
		if (target.kind === "field") {
			const form = findForm(template, target.formId);
			const at = form ? activeFields(form).findIndex((candidate) => candidate.field_id === target.fieldId) : -1;
			if (at < 0) return unchanged;
			return { template: insertField(template, target.formId, created, at), addedFieldId: created.field_id, addedToFormId: target.formId };
		}
		if (target.kind === "fieldList" || target.kind === "formTarget") {
			const result: DropResult = { template: insertField(template, target.formId, created), addedFieldId: created.field_id, addedToFormId: target.formId };
			return target.kind === "fieldList" ? result : { ...result, flashFormId: target.formId };
		}
	}
	return unchanged;
}

/** The index of the field a drop lands on among the active fields of its form (none for a drop on the end of a list or on a row). */
function indexOfTargetField(template: Template, target: DragData): number | undefined {
	if (target.kind !== "field") return undefined;
	const form = findForm(template, target.formId);
	const at = form ? activeFields(form).findIndex((candidate) => candidate.field_id === target.fieldId) : -1;
	return at < 0 ? undefined : at;
}

/**
 * A drop of an entry of „Entfernt“ (spec STORY-020, section 2): a field goes
 * into a form (active again, at the end or before the field it is dropped on),
 * or becomes a main form on a line of the tree (a subform field with a single
 * entry); a main form is restored on a line, or becomes a subform field in a
 * list. The result names what to show: the field that is now in a form, or the
 * main form that came back.
 */
function applyRemovedDrop(template: Template, moved: Extract<DragData, { kind: "removedField" | "removedForm" }>, target: DragData): DropResult {
	if (moved.kind === "removedField") {
		if (target.kind === "formGap") {
			const formId = findField(template, moved.fieldId)!.child_forms[0]!.form_id;
			return { template: fieldToForm(template, moved.fieldId, target.index), addedFormId: formId };
		}
		const formId = target.kind === "formTarget" || target.kind === "fieldList" || target.kind === "field" ? target.formId : undefined;
		if (formId === undefined) return { template };
		const result: DropResult = { template: moveField(template, moved.fieldId, formId, indexOfTargetField(template, target)), addedFieldId: moved.fieldId, addedToFormId: formId };
		return target.kind === "formTarget" ? { ...result, flashFormId: formId } : result;
	}
	if (target.kind === "formGap") return { template: reorderForm(restoreForm(template, moved.formId), moved.formId, target.index), addedFormId: moved.formId };
	if (target.kind === "fieldList" || target.kind === "field") return formBecomesField(template, moved.formId, target);
	return { template };
}

/** A subform field with a single entry becomes a main form on a line (also for an active one, spec TASK-117): the new form is named so that it is shown. */
function fieldBecomesMainForm(template: Template, fieldId: string, index: number): DropResult {
	const formId = findField(template, fieldId)!.child_forms[0]!.form_id;
	return { template: fieldToForm(template, fieldId, index), addedFormId: formId };
}

/** A main form becomes a subform field in a list, at the end or before the field it is dropped on; the form of the list stays shown. */
function formBecomesField(template: Template, formId: string, target: Extract<DragData, { kind: "fieldList" | "field" }>): DropResult {
	const result = formToField(template, formId, target.formId, indexOfTargetField(template, target));
	return { template: result, addedFieldId: parentFieldOfForm(result, formId)!.field_id, addedToFormId: target.formId, showFormId: target.formId };
}
