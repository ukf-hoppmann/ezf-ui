import { describe, expect, it } from "vitest";
import { previewForm } from "../../../../../../src/plugins/process-builder/model/previewForm";
import type { FieldOption } from "../../../../../../src/plugins/process-manager";
import { validateForm } from "../../../../../../src/plugins/process-manager";
import { field, form } from "./fixture";

const option = (kind: FieldOption["option"], active = true): FieldOption => ({ id: kind, option: kind, active });

describe("previewForm", () => {
	it("turns a form of the draft into a form of the form engine: id, label, position, and an empty value per field", () => {
		const result = previewForm(form("f1", "Basis", 2, [field("a", "Alter", 0, { field_type: "integer" })]));

		expect(result).toMatchObject({ form_id: "f1", form_label: "Basis", form_position: 2, active: true });
		expect(result.form_value_id).toBeUndefined();
		expect(result.form_fields).toHaveLength(1);
		expect(result.form_fields![0]).toMatchObject({ field_id: "a", field_label: "Alter", field_type: "integer", field_order: 0, field_value: null, active: true });
	});

	it("leaves out removed fields", () => {
		const result = previewForm(form("f1", "Basis", 0, [field("a", "A", 0), field("b", "B", 1, { active: false })]));

		expect(result.form_fields!.map((entry) => entry.field_id)).toEqual(["a"]);
	});

	it("takes over the settings that the form engine reads", () => {
		const choices = [{ id: "x", option: "Eins", position: 1, active: true }];
		const result = previewForm(
			form("f1", "Basis", 0, [
				field("e", "Wahl", 0, { field_type: "enum", enum_options: choices, field_options: [option("required_field")] }),
				field("d", "Datum", 1, { field_type: "date", restriction_dateField_min_date: "today" }),
				field("s", "Text", 2, { field_regex_restriction: "^a", field_regex_validation: "^abc$" }),
			]),
		);
		const [e, d, s] = result.form_fields!;

		expect(e.enum_options).toEqual(choices);
		expect(e.field_options).toEqual([option("required_field")]);
		expect(d.restriction_dateField_min_date).toBe("today");
		expect(s.field_regex_restriction).toBe("^a");
		expect(s.field_regex_validation).toBe("^abc$");
	});

	it("applies the preset of a yes/no field as the first value", () => {
		const result = previewForm(
			form("f1", "Basis", 0, [field("t", "Ja", 0, { field_type: "bool", field_options: [option("bool_preset_true")] }), field("n", "Nein", 1, { field_type: "bool", field_options: [option("bool_preset_false")] }), field("o", "Offen", 2, { field_type: "bool" })]),
		);

		expect(result.form_fields!.map((entry) => entry.field_value)).toEqual([true, false, null]);
	});

	it("gives a form that the rules of the form engine judge: a required field is empty and invalid", () => {
		const result = previewForm(form("f1", "Basis", 0, [field("a", "A", 0, { field_options: [option("required_field")] })]));

		expect(validateForm(result).errors).toEqual({ a: "required" });
	});

	it("keeps the subform field as a field of type form, without entries", () => {
		const result = previewForm(form("f1", "Basis", 0, [field("s", "Unter", 0, { field_type: "form", child_form_id: "c1" })]));

		expect(result.form_fields![0]).toMatchObject({ field_type: "form", child_form_id: "c1" });
		expect(result.form_fields![0].child_forms ?? []).toEqual([]);
	});

	it("does not change the form of the draft", () => {
		const source = form("f1", "Basis", 0, [field("t", "Ja", 0, { field_type: "bool", field_options: [option("bool_preset_true")] })]);
		const copy = structuredClone(source);

		previewForm(source);

		expect(source).toEqual(copy);
	});
});
