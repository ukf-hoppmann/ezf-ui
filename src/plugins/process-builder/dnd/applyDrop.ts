import { reorderEnumOption, reorderField, reorderForm } from "../model/edit";
import { activeEnumOptions, activeFields, activeForms, findField, findForm } from "../model/query";
import type { Template } from "../model/types";
import type { DragData } from "./dragData";

/**
 * The template after `moved` was dropped on `target` in a sortable list: the
 * element takes the place of the target among the active elements of the same
 * list. The template itself comes back when nothing changes: dropped on itself,
 * on an element of another list, on an inactive choice, on another kind, or a
 * subform (only main forms are sorted here). It only picks the model function;
 * the order is the model's business.
 */
export function applyDrop(template: Template, moved: DragData, target: DragData): Template {
	if (moved.kind === "field" && target.kind === "field") {
		if (moved.formId !== target.formId || moved.fieldId === target.fieldId) return template;
		const form = findForm(template, moved.formId);
		if (!form) return template;
		const fields = activeFields(form);
		const at = fields.findIndex((candidate) => candidate.field_id === target.fieldId);
		if (at < 0 || !fields.some((candidate) => candidate.field_id === moved.fieldId)) return template;
		return reorderField(template, moved.fieldId, at);
	}
	if (moved.kind === "form" && target.kind === "form") {
		if (moved.formId === target.formId) return template;
		const forms = activeForms(template.forms);
		const at = forms.findIndex((candidate) => candidate.form_id === target.formId);
		if (at < 0 || !forms.some((candidate) => candidate.form_id === moved.formId)) return template;
		return reorderForm(template, moved.formId, at);
	}
	if (moved.kind === "option" && target.kind === "option") {
		if (moved.fieldId !== target.fieldId || moved.optionId === target.optionId) return template;
		const field = findField(template, moved.fieldId);
		if (!field) return template;
		const options = activeEnumOptions(field);
		const at = options.findIndex((candidate) => candidate.id === target.optionId);
		if (at < 0 || !options.some((candidate) => candidate.id === moved.optionId)) return template;
		return reorderEnumOption(template, moved.fieldId, moved.optionId, at);
	}
	return template;
}
