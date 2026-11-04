import type { EnumOption, FieldOption, Form, FormField } from "../../process-manager";

/**
 * A field of a template, with all its settings. Built from the types of
 * `process-manager`; the value of a field has no place in a template.
 * Removed fields stay in the list with `active: false`.
 */
export interface TemplateField extends Pick<FormField, "field_id" | "field_name" | "field_label" | "field_type" | "field_order" | "restriction_dateField_min_date" | "field_regex_restriction" | "field_regex_validation" | "child_form_id"> {
	active: boolean;
	field_options: FieldOption[];
	enum_options: EnumOption[];
	/** A subform field has exactly one entry here, its subform; any other field has none. */
	child_forms: TemplateForm[];
}

/** A form of a template: a main form, or the subform of a subform field. */
export interface TemplateForm extends Pick<Form, "form_id" | "form_name" | "form_label" | "form_position"> {
	form_name: string;
	form_label: string;
	active: boolean;
	form_fields: TemplateField[];
}

/**
 * A process template with its main forms and all fields, inactive ones
 * included. `created_at` and `changed_at` are not part of it: the backend sets them.
 */
export interface Template {
	process_id: string;
	process_name: string;
	forms: TemplateForm[];
}
