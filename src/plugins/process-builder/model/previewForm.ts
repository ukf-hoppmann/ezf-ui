import { applyBoolPresets, type Form } from "../../process-manager";
import { activeFields } from "./query";
import type { TemplateForm } from "./types";

/**
 * The form of the draft as the form engine shows it in the entry of a process:
 * the active fields in their order, each empty, and the yes/no fields at their
 * preset. It carries no `form_value_id` (nothing is saved) and no entries for
 * subform fields. The draft is not changed.
 */
export function previewForm(form: TemplateForm): Form {
	return applyBoolPresets({
		form_id: form.form_id,
		form_name: form.form_name,
		form_label: form.form_label,
		form_position: form.form_position,
		active: form.active,
		created_at: "",
		form_fields: activeFields(form).map((field) => ({
			field_id: field.field_id,
			field_name: field.field_name,
			field_label: field.field_label,
			field_type: field.field_type,
			field_order: field.field_order,
			field_value: null,
			active: true,
			field_options: field.field_options,
			enum_options: field.enum_options,
			field_regex_restriction: field.field_regex_restriction,
			field_regex_validation: field.field_regex_validation,
			restriction_dateField_min_date: field.restriction_dateField_min_date,
			child_form_id: field.child_form_id,
		})),
	});
}
