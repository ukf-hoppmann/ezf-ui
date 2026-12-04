/**
 * A process as the backend lists it: a saved process of a patient (with
 * `process_value_id`) or a template (without). The forms of a process come
 * with the skeleton (TASK-066), not with the list.
 */
export interface Process {
	/** The id of the template the process was made from; for a template its own id. */
	process_id: string;
	process_name: string | null;
	/** The id of the saved process; missing for a template. */
	process_value_id?: string;
	/** Whether the process is active; `false` for an inactive one. Missing where the backend does not say (templates) counts as active. */
	active?: boolean;
	/** The position of the current main form, counted from 1. */
	current_step: number;
	changed_at: string;
	created_at: string;
}

export type FieldType = "str" | "integer" | "float" | "date" | "datetime" | "enum" | "bool" | "form";

/** The value of a field; `null` is empty. */
export type FieldValue = string | number | boolean | null;

export type FieldOptionType =
	| "child_formvalue_label"
	| "single_child_formvalue"
	| "unique_fieldvalue"
	| "required_field"
	| "bool_preset_true"
	| "bool_preset_false";

/** An option of a field, e.g. that it is required. Only active options count. */
export interface FieldOption {
	id: string;
	option: FieldOptionType;
	active: boolean;
	/** Values of the option; for `child_formvalue_label` the field ids of the entry whose values form its label. */
	value?: { active: string[]; inactive?: string[] };
}

/** A choice of a field of type `enum`. */
export interface EnumOption {
	id: string;
	option: string;
	position: number;
	active: boolean;
}

export interface FormField {
	field_id: string;
	field_name: string;
	field_label: string;
	field_type: FieldType;
	field_order: number;
	field_value: FieldValue;
	active: boolean | null;
	field_options?: FieldOption[] | null;
	enum_options?: EnumOption[];
	/** Pattern (as text) that every input must match to be taken over; the engine builds the `RegExp`. */
	field_regex_restriction?: string;
	/** Pattern (as text) that a filled value must match to be valid. */
	field_regex_validation?: string;
	/** Latest allowed date of a date field: a date as text or `today`. */
	restriction_dateField_min_date?: string;
	/** For a subform field: the template form of its entries. */
	child_form_id?: string;
	/** For a subform field of a saved form: its entries, with ids but without fields. */
	child_forms?: Form[] | null;
}

export interface Form {
	form_id: string;
	form_name: string | null;
	form_label: string | null;
	form_position: number;
	active: boolean | null;
	created_at: string;
	form_fields?: FormField[];
	/** Missing for a form that is not saved yet. */
	form_value_id?: string;
	parent_form_value_id?: string;
}

/** Why a field is invalid. */
export type FieldError = "required" | "regex" | "unique";

/** The result of the validation of a form: the reason per invalid field, by `field_id`. */
export interface FormValidation {
	valid: boolean;
	errors: Record<string, FieldError>;
}
