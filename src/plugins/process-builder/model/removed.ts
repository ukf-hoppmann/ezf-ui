import type { FieldType } from "../../process-manager";
import { isOptionOn } from "./fieldInfo";
import { activeForms } from "./query";
import type { Template, TemplateField, TemplateForm } from "./types";

/** A removed main form. */
export interface RemovedForm {
	formId: string;
	label: string;
}

/** A removed field, or an active field of a removed main form. */
export interface RemovedField {
	fieldId: string;
	label: string;
	type: FieldType;
	/** The form the field belongs to. */
	formId: string;
	formLabel: string;
	/** Whether „Wiederherstellen“ at its old place works: its form is active. */
	restorable: boolean;
	/** Whether it can become a main form: a subform field that holds a single entry. */
	convertible: boolean;
}

export interface RemovedElements {
	forms: RemovedForm[];
	fields: RemovedField[];
}

const byOrder = (fields: readonly TemplateField[]): TemplateField[] => [...fields].sort((left, right) => left.field_order - right.field_order);

/** The empty remainder of a subform field whose subform became a main form: nothing left to restore. */
const isRemainder = (field: TemplateField): boolean => field.field_type === "form" && field.child_forms.length === 0;

const entryOf = (field: TemplateField, form: TemplateForm, restorable: boolean): RemovedField => ({
	fieldId: field.field_id,
	label: field.field_label,
	type: field.field_type as FieldType,
	formId: form.form_id,
	formLabel: form.form_label,
	restorable,
	convertible: field.field_type === "form" && field.child_forms.length > 0 && isOptionOn(field, "single_child_formvalue"),
});

/**
 * What the area „Entfernt“ shows (spec STORY-020, section 2): the removed main
 * forms, and the fields that are removed or hang on a removed main form. A
 * subform is not listed on its own: it belongs to its field, and what hangs
 * below a removed subform field comes back with it. Of a removed main form
 * only the direct fields are listed. Forms by position, fields by form (in the
 * order of the tree) and then by their order.
 */
export function removedElements(template: Template): RemovedElements {
	const forms: RemovedForm[] = template.forms
		.filter((form) => !form.active)
		.sort((left, right) => left.form_position - right.form_position)
		.map((form) => ({ formId: form.form_id, label: form.form_label }));

	const fields: RemovedField[] = [];
	const visit = (form: TemplateForm): void => {
		for (const field of byOrder(form.form_fields)) {
			if (!field.active) {
				if (!isRemainder(field)) fields.push(entryOf(field, form, true));
				continue;
			}
			for (const child of field.child_forms) if (child.active) visit(child);
		}
	};
	for (const form of activeForms(template.forms)) visit(form);
	for (const form of template.forms.filter((candidate) => !candidate.active).sort((left, right) => left.form_position - right.form_position)) {
		for (const field of byOrder(form.form_fields)) if (!isRemainder(field)) fields.push(entryOf(field, form, false));
	}
	return { forms, fields };
}
