import { describe, expect, it } from "vitest";
import { applyBoolPresets } from "../../../../../src/plugins/process-manager/form/applyBoolPresets";
import type { Form } from "../../../../../src/plugins/process-manager/types";
import { field, form, option } from "../../../../helpers/processManagerForms";

const valueOf = (f: Form, id: string) => f.form_fields?.find((x) => x.field_id === id)?.field_value;

describe("applyBoolPresets", () => {
	it("sets an empty yes/no field to true for bool_preset_true", () => {
		const f = form(field("b", "bool", { field_options: [option("bool_preset_true")] }));
		expect(valueOf(applyBoolPresets(f), "b")).toBe(true);
	});

	it("sets an empty yes/no field to false for bool_preset_false", () => {
		const f = form(field("b", "bool", { field_options: [option("bool_preset_false")] }));
		expect(valueOf(applyBoolPresets(f), "b")).toBe(false);
	});

	it("leaves the field empty when both presets are active or none", () => {
		const both = form(field("b", "bool", { field_options: [option("bool_preset_true"), option("bool_preset_false")] }));
		const none = form(field("b", "bool"));
		expect(valueOf(applyBoolPresets(both), "b")).toBeNull();
		expect(valueOf(applyBoolPresets(none), "b")).toBeNull();
	});

	it("ignores inactive options", () => {
		const f = form(field("b", "bool", { field_options: [option("bool_preset_true", false), option("bool_preset_false")] }));
		expect(valueOf(applyBoolPresets(f), "b")).toBe(false);
	});

	it("keeps a value that is already set, also false", () => {
		const f = form(
			field("t", "bool", { field_value: false, field_options: [option("bool_preset_true")] }),
			field("f", "bool", { field_value: true, field_options: [option("bool_preset_false")] }),
		);
		const result = applyBoolPresets(f);
		expect(valueOf(result, "t")).toBe(false);
		expect(valueOf(result, "f")).toBe(true);
	});

	it("touches only yes/no fields", () => {
		const f = form(field("s", "str", { field_options: [option("bool_preset_true")] }));
		expect(valueOf(applyBoolPresets(f), "s")).toBeNull();
	});

	it("returns a new form and leaves the old one unchanged", () => {
		const f = form(field("b", "bool", { field_options: [option("bool_preset_true")] }));
		f.form_fields?.forEach(Object.freeze);
		Object.freeze(f.form_fields);
		Object.freeze(f);
		const result = applyBoolPresets(f);
		expect(result).not.toBe(f);
		expect(valueOf(f, "b")).toBeNull();
	});
});
