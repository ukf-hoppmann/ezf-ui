import type { FieldValue, Form, FormField } from "../types";

const isEmpty = (value: FieldValue | undefined): value is null | undefined | "" => value === null || value === undefined || value === "";

/** Whether `value` (numbers as text) meets the pattern; a pattern that is no valid regex blocks nothing. */
function meetsPattern(pattern: string, value: string | number | boolean): boolean {
	try {
		return new RegExp(pattern).test(String(value));
	} catch {
		return true;
	}
}

/**
 * The default conversion of an input into a form: returns a new form in which
 * `field` has the value, and leaves `form` unchanged. An empty input becomes
 * `null`. An input that violates the regex restriction of the field is not
 * taken over; the same form is returned then, as for an unknown field.
 */
export function replaceFieldValue(form: Form, field: FormField, value: FieldValue | undefined): Form {
	const current = form.form_fields?.find((candidate) => candidate.field_id === field.field_id);
	if (!current) return form;

	const next: FieldValue = isEmpty(value) ? null : value;
	if (next !== null && current.field_regex_restriction && !meetsPattern(current.field_regex_restriction, next)) return form;

	return {
		...form,
		form_fields: form.form_fields?.map((candidate) => (candidate.field_id === current.field_id ? { ...candidate, field_value: next } : candidate)),
	};
}
