import type { FieldOptionType } from "../../process-manager";
import type { TemplateField } from "./types";

/** Whether the option is on for the field: it exists and is active. */
export const isOptionOn = (field: Pick<TemplateField, "field_options">, option: FieldOptionType): boolean =>
	field.field_options.some((candidate) => candidate.option === option && candidate.active);

/** The preset of a bool field: yes, no, or none. */
export function boolPresetOf(field: TemplateField): "yes" | "no" | "none" {
	if (isOptionOn(field, "bool_preset_true")) return "yes";
	if (isOptionOn(field, "bool_preset_false")) return "no";
	return "none";
}

/** The ids of the fields of the subform whose values form the label of an entry; none while the option is off. */
export function chosenLabelFields(field: TemplateField): string[] {
	const option = field.field_options.find((candidate) => candidate.option === "child_formvalue_label" && candidate.active);
	return option?.value?.active ?? [];
}

/** The label of an entry as the settings show it: the labels of the chosen fields in the order of the fields of the subform, joined with ` - `. */
export function childLabelPreview(field: TemplateField): string {
	const chosen = new Set(chosenLabelFields(field));
	const fields = (field.child_forms[0]?.form_fields ?? []).filter((candidate) => candidate.active && chosen.has(candidate.field_id));
	return fields
		.sort((left, right) => left.field_order - right.field_order)
		.map((candidate) => candidate.field_label)
		.join(" - ");
}

export type FieldBadge = "required" | "unique" | "singleEntry";

/** The short infos shown in the row of a field, in a fixed order. A subform field has no unique setting. */
export function fieldBadges(field: Pick<TemplateField, "field_type" | "field_options">): FieldBadge[] {
	const isSubform = field.field_type === "form";
	return [
		isOptionOn(field, "required_field") ? ("required" as const) : undefined,
		!isSubform && isOptionOn(field, "unique_fieldvalue") ? ("unique" as const) : undefined,
		isSubform && isOptionOn(field, "single_child_formvalue") ? ("singleEntry" as const) : undefined,
	].filter((badge): badge is FieldBadge => badge !== undefined);
}
