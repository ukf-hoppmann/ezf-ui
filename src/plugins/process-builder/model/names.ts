import type { Template, TemplateField, TemplateForm } from "./types";

/**
 * Forms and fields get names that are paths of labels, joined by the
 * separator: `Process<S>Form<S>…<S>Field`. A subform is named after its
 * field with the suffix `_child_form` and labelled like the field. Names are
 * built anew from the current labels, inactive elements included. The input is
 * not changed.
 */
export function buildNames(template: Template, separator: string): Template {
	const nameForm = (form: TemplateForm, formName: string, label: string): TemplateForm => ({
		...form,
		form_name: formName,
		form_label: label,
		form_fields: form.form_fields.map((field) => nameField(field, formName)),
	});
	const nameField = (field: TemplateField, formName: string): TemplateField => ({
		...field,
		field_name: `${formName}${separator}${field.field_label}`,
		child_forms: field.child_forms.map((child) => nameForm(child, `${formName}${separator}${field.field_label}_child_form`, field.field_label)),
	});

	return { ...template, forms: template.forms.map((form) => nameForm(form, `${template.process_name}${separator}${form.form_label}`, form.form_label)) };
}
