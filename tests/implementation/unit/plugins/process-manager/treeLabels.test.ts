import { describe, expect, it } from "vitest";
import { entryLabel, mainFormLabel } from "../../../../../src/plugins/process-manager/treeLabels";
import type { FieldOption, Form, FormField } from "../../../../../src/plugins/process-manager/types";
import { field, form } from "../../../../helpers/processManagerForms";

const labelOption = (fieldIds: string[], active = true): FieldOption => ({
	id: "o-label",
	option: "child_formvalue_label",
	active,
	value: { active: fieldIds, inactive: [] },
});
const subformField = (options: FieldOption[] = []): FormField => field("sub", "form", { field_label: "Vorerkrankungen", field_options: options });
const entry = (...fields: FormField[]): Form => ({ ...form(...fields), created_at: "2026-10-12 14:03:27.123456", form_value_id: "v-1" });

describe("mainFormLabel", () => {
	it("is the label of the form, else its name, else empty", () => {
		expect(mainFormLabel({ ...form(), form_label: "Aufnahme", form_name: "intake" })).toBe("Aufnahme");
		expect(mainFormLabel({ ...form(), form_label: null, form_name: "intake" })).toBe("intake");
		expect(mainFormLabel({ ...form(), form_label: null, form_name: null })).toBe("");
	});
});

describe("entryLabel", () => {
	it("is „label : date“ without seconds when the field has no label option", () => {
		expect(entryLabel(subformField(), entry())).toBe("Vorerkrankungen : 2026-10-12 14:03");
	});

	it("reads the date also in ISO form", () => {
		expect(entryLabel(subformField(), { ...entry(), created_at: "2026-10-12T14:03:27Z" })).toBe("Vorerkrankungen : 2026-10-12 14:03");
	});

	it("ignores an inactive label option and one without fields", () => {
		const e = entry(field("a", "str", { field_value: "x" }));
		expect(entryLabel(subformField([labelOption(["a"], false)]), e)).toBe("Vorerkrankungen : 2026-10-12 14:03");
		expect(entryLabel(subformField([labelOption([])]), e)).toBe("Vorerkrankungen : 2026-10-12 14:03");
	});

	it("joins the values of the chosen fields in field order with „ - “", () => {
		const e = entry(
			field("b", "str", { field_order: 2, field_value: "Asthma" }),
			field("a", "date", { field_order: 1, field_value: "2020-05-01" }),
			field("c", "str", { field_order: 3, field_value: "nicht gewählt" }),
		);
		expect(entryLabel(subformField([labelOption(["b", "a"])]), e)).toBe("2020-05-01 - Asthma");
	});

	it("shows the text of a chosen option instead of its id, and a value that is no option id as it is", () => {
		const enumOptions = [{ id: "opt-1", option: "Rezidiv", position: 1, active: true }];
		const e = entry(
			field("e", "enum", { field_order: 1, field_value: "opt-1", enum_options: enumOptions }),
			field("t", "enum", { field_order: 2, field_value: "Freitext", enum_options: enumOptions }),
		);
		expect(entryLabel(subformField([labelOption(["e", "t"])]), e)).toBe("Rezidiv - Freitext");
	});

	it("shows yes/no as „Ja“ and „Nein“, and keeps false and 0", () => {
		const e = entry(
			field("y", "bool", { field_order: 1, field_value: true }),
			field("n", "bool", { field_order: 2, field_value: false }),
			field("z", "integer", { field_order: 3, field_value: 0 }),
		);
		expect(entryLabel(subformField([labelOption(["y", "n", "z"])]), e)).toBe("Ja - Nein - 0");
	});

	it("leaves out empty values", () => {
		const e = entry(field("a", "str", { field_order: 1, field_value: null }), field("b", "str", { field_order: 2, field_value: "B" }), field("c", "str", { field_order: 3, field_value: "" }));
		expect(entryLabel(subformField([labelOption(["a", "b", "c"])]), e)).toBe("B");
	});

	it("falls back to „label : date“ when all chosen values are empty", () => {
		const e = entry(field("a", "str", { field_value: null }));
		expect(entryLabel(subformField([labelOption(["a"])]), e)).toBe("Vorerkrankungen : 2026-10-12 14:03");
	});
});
