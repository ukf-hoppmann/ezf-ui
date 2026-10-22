import { formatProcessDate } from "./processes";
import type { Form, FormField } from "./types";

/** The label of a main form in the tree. */
export const mainFormLabel = (form: Form): string => form.form_label ?? form.form_name ?? "";

/** A field value as the label shows it: the text of a chosen option, „Ja“/„Nein“, everything else as text; empty gives nothing. */
function labelValue(field: FormField): string | undefined {
	const value = field.field_value;
	if (value === null || value === undefined || value === "") return undefined;
	if (typeof value === "boolean") return value ? "Ja" : "Nein";
	if (field.field_type === "enum") return field.enum_options?.find((choice) => choice.id === value)?.option ?? String(value);
	return String(value);
}

/**
 * The label of an entry of a subform field, as the backend is to deliver it
 * later: with the active option `child_formvalue_label` the values of the
 * fields it names, by `field_order`, joined with „ - “; otherwise, or when
 * all of them are empty, „<field label> : <created_at without seconds>“.
 * `entry` is the entry with its fields.
 */
export function entryLabel(subformField: FormField, entry: Form): string {
	const fieldIds = subformField.field_options?.find((option) => option.option === "child_formvalue_label" && option.active)?.value?.active ?? [];
	const values = [...(entry.form_fields ?? [])]
		.filter((field) => fieldIds.includes(field.field_id))
		.sort((a, b) => a.field_order - b.field_order)
		.map(labelValue)
		.filter((value): value is string => value !== undefined);
	return values.length > 0 ? values.join(" - ") : `${subformField.field_label} : ${formatProcessDate(entry.created_at)}`;
}
