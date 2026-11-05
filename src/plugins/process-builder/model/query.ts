import type { Template, TemplateField, TemplateForm } from "./types";

/** The active items sorted by their position; the input is not changed. */
function activeSorted<T extends { active: boolean }>(items: readonly T[], position: (item: T) => number): T[] {
	return items.filter((item) => item.active).sort((left, right) => position(left) - position(right));
}

export const activeForms = (forms: readonly TemplateForm[]): TemplateForm[] => activeSorted(forms, (form) => form.form_position);

export const activeFields = (form: TemplateForm): TemplateField[] => activeSorted(form.form_fields, (field) => field.field_order);

export const activeEnumOptions = (field: TemplateField) => activeSorted(field.enum_options, (option) => option.position);

/** Every form of the template, nested ones included, parents before their subforms. */
export function allForms(template: Template): TemplateForm[] {
	const result: TemplateForm[] = [];
	const visit = (forms: readonly TemplateForm[]) => {
		for (const form of forms) {
			result.push(form);
			for (const field of form.form_fields) visit(field.child_forms);
		}
	};
	visit(template.forms);
	return result;
}

export const findForm = (template: Template, formId: string): TemplateForm | undefined =>
	allForms(template).find((form) => form.form_id === formId);

export const findField = (template: Template, fieldId: string): TemplateField | undefined =>
	allForms(template)
		.flatMap((form) => form.form_fields)
		.find((field) => field.field_id === fieldId);

/** The form that holds the field. */
export const formOfField = (template: Template, fieldId: string): TemplateForm | undefined =>
	allForms(template).find((form) => form.form_fields.some((field) => field.field_id === fieldId));

/** The subform field whose subform is the form; none for a main form. */
export const parentFieldOfForm = (template: Template, formId: string): TemplateField | undefined =>
	allForms(template)
		.flatMap((form) => form.form_fields)
		.find((field) => field.child_forms.some((child) => child.form_id === formId));

const subtree = (form: TemplateForm): TemplateForm[] => [form, ...form.form_fields.flatMap((field) => field.child_forms.flatMap(subtree))];

/** Whether the form is the subform of the field or lies below it, at any depth. */
export const isFormInsideField = (template: Template, formId: string, fieldId: string): boolean =>
	(findField(template, fieldId)?.child_forms ?? []).flatMap(subtree).some((form) => form.form_id === formId);

/** Whether the form is `outerFormId` itself or lies below it, at any depth. */
export function isFormWithin(template: Template, formId: string, outerFormId: string): boolean {
	const outer = findForm(template, outerFormId);
	return outer !== undefined && subtree(outer).some((form) => form.form_id === formId);
}

/** The ids of all forms and fields of the template, nested and inactive ones included. */
export function elementIds(template: Template): Set<string> {
	const forms = allForms(template);
	return new Set([...forms.map((form) => form.form_id), ...forms.flatMap((form) => form.form_fields.map((field) => field.field_id))]);
}
