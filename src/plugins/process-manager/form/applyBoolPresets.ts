import { hasOption } from "../fields/fieldOptions";
import type { Form } from "../types";

/**
 * Sets the empty yes/no fields of a form to their preset: `bool_preset_true`
 * gives true, `bool_preset_false` gives false. Only exactly one active preset
 * counts, and a value that is already set stays. Returns a new form.
 */
export function applyBoolPresets(form: Form): Form {
	return {
		...form,
		form_fields: form.form_fields?.map((field) => {
			if (field.field_type !== "bool" || field.field_value !== null) return field;
			const presetTrue = hasOption(field, "bool_preset_true");
			const presetFalse = hasOption(field, "bool_preset_false");
			return presetTrue === presetFalse ? field : { ...field, field_value: presetTrue };
		}),
	};
}
