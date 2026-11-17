import { hasOption } from "../fields/fieldOptions";
import type { FieldError, Form, FormField, FormValidation } from "../types";

/** The values already given to a unique field in other forms; none when nothing is known. */
export type TakenValues = (field: FormField) => readonly unknown[];

const isEmpty = (value: FormField["field_value"]): boolean => value === null || value === undefined || value === "";

/** Whether the value does not match the pattern; a pattern that is no valid regex never fails. */
function violatesPattern(pattern: string, value: string | number | boolean): boolean {
	try {
		return !new RegExp(pattern).test(String(value));
	} catch {
		return false;
	}
}

function errorOf(field: FormField, takenValues: TakenValues | undefined): FieldError | null {
	const empty = isEmpty(field.field_value);
	if (empty && hasOption(field, "required_field")) return "required";
	if (empty) return null;
	if (field.field_regex_validation && violatesPattern(field.field_regex_validation, field.field_value as string | number | boolean)) return "regex";
	if (hasOption(field, "unique_fieldvalue") && takenValues?.(field).includes(field.field_value)) return "unique";
	return null;
}

/**
 * Checks the fields of a form: required, regex validation (only for a filled
 * value) and unique values. Inactive fields and subform fields are skipped.
 * `takenValues` supplies the values already given to a unique field. Each
 * invalid field gets one reason, by `field_id`.
 */
export function validateForm(form: Form, takenValues?: TakenValues): FormValidation {
	const errors: Record<string, FieldError> = {};
	for (const field of form.form_fields ?? []) {
		if (field.active === false || field.field_type === "form") continue;
		const error = errorOf(field, takenValues);
		if (error) errors[field.field_id] = error;
	}
	return { valid: Object.keys(errors).length === 0, errors };
}
