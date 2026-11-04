import type { Template, TemplateField, TemplateForm } from "./types";

/** The active items numbered 0, 1, 2 … in their order, followed by the inactive ones with their position unchanged. */
function numbered<T extends { active: boolean }>(items: readonly T[], position: (item: T) => number, withPosition: (item: T, position: number) => T): T[] {
	const active = items.filter((item) => item.active).sort((left, right) => position(left) - position(right));
	return [...active.map((item, index) => withPosition(item, index)), ...items.filter((item) => !item.active)];
}

function numberField(field: TemplateField): TemplateField {
	return {
		...field,
		enum_options: numbered(field.enum_options, (option) => option.position, (option, position) => ({ ...option, position })),
		child_forms: numberForms(field.child_forms),
	};
}

function numberForms(forms: readonly TemplateForm[]): TemplateForm[] {
	return numbered(forms, (form) => form.form_position, (form, form_position) => ({
		...form,
		form_position,
		form_fields: numbered(form.form_fields, (field) => field.field_order, (field, field_order) => numberField({ ...field, field_order })),
	}));
}

/**
 * The template as it is sent: the active forms, fields and options numbered
 * consecutively from 0 in their order (no gaps, no -1); inactive ones keep
 * their position. The input is not changed.
 */
export function numberForSave(template: Template): Template {
	return { ...template, forms: numberForms(template.forms) };
}
