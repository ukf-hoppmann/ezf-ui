import { describe, expect, it } from "vitest";
import { validateForm } from "../../../../../src/plugins/process-manager/form/validateForm";
import { field, form, option } from "../../../../helpers/processManagerForms";

describe("validateForm", () => {
	it("is valid for a form without problems", () => {
		expect(validateForm(form(field("a", "str", { field_value: "x" })))).toEqual({ valid: true, errors: {} });
	});

	it("reports an empty required field", () => {
		const f = form(field("a", "str", { field_options: [option("required_field")] }));
		expect(validateForm(f)).toEqual({ valid: false, errors: { a: "required" } });
	});

	it("counts null, empty text and undefined as empty, but not 0 and false", () => {
		const required = [option("required_field")];
		const f = form(
			field("n", "str", { field_options: required, field_value: null }),
			field("e", "str", { field_options: required, field_value: "" }),
			field("zero", "integer", { field_options: required, field_value: 0 }),
			field("no", "bool", { field_options: required, field_value: false }),
		);
		expect(validateForm(f).errors).toEqual({ n: "required", e: "required" });
	});

	it("ignores an inactive required option", () => {
		const f = form(field("a", "str", { field_options: [option("required_field", false)] }));
		expect(validateForm(f).valid).toBe(true);
	});

	it("reports a value that does not match the regex validation", () => {
		const f = form(field("a", "str", { field_value: "123", field_regex_validation: "^\\d{8}$" }));
		expect(validateForm(f)).toEqual({ valid: false, errors: { a: "regex" } });
	});

	it("accepts a value that matches the regex validation", () => {
		const f = form(field("a", "str", { field_value: "12345678", field_regex_validation: "^\\d{8}$" }));
		expect(validateForm(f).valid).toBe(true);
	});

	it("checks the regex only for a filled value, so an optional empty field stays valid", () => {
		const f = form(field("a", "str", { field_regex_validation: "^\\d{8}$" }));
		expect(validateForm(f).valid).toBe(true);
	});

	it("applies the regex to numbers as text", () => {
		const f = form(field("n", "integer", { field_value: 42, field_regex_validation: "^\\d{3}$" }));
		expect(validateForm(f).errors).toEqual({ n: "regex" });
	});

	it("does not block on a regex that cannot be built", () => {
		const f = form(field("a", "str", { field_value: "x", field_regex_validation: "(" }));
		expect(validateForm(f).valid).toBe(true);
	});

	it("reports a value that is already taken for a unique field", () => {
		const f = form(field("a", "str", { field_value: "A1", field_options: [option("unique_fieldvalue")] }));
		const taken = (x: { field_id: string }) => (x.field_id === "a" ? ["A1", "B2"] : []);
		expect(validateForm(f, taken)).toEqual({ valid: false, errors: { a: "unique" } });
	});

	it("accepts a free value for a unique field, and without taken values", () => {
		const f = form(field("a", "str", { field_value: "C3", field_options: [option("unique_fieldvalue")] }));
		expect(validateForm(f, () => ["A1"]).valid).toBe(true);
		expect(validateForm(f).valid).toBe(true);
	});

	it("ignores the taken values of a field that is not unique", () => {
		const f = form(field("a", "str", { field_value: "A1" }));
		expect(validateForm(f, () => ["A1"]).valid).toBe(true);
	});

	it("gives one reason per field in the order required, regex, unique", () => {
		const f = form(
			field("r", "str", { field_options: [option("required_field"), option("unique_fieldvalue")], field_regex_validation: "^x$" }),
			field("x", "str", { field_value: "y", field_regex_validation: "^x$", field_options: [option("unique_fieldvalue")] }),
		);
		expect(validateForm(f, () => ["y"]).errors).toEqual({ r: "required", x: "regex" });
	});

	it("skips inactive fields and subform fields", () => {
		const required = [option("required_field")];
		const f = form(
			field("off", "str", { active: false, field_options: required }),
			field("sub", "form", { field_options: required }),
		);
		expect(validateForm(f).valid).toBe(true);
	});

	it("reports every invalid field of the form", () => {
		const required = [option("required_field")];
		const f = form(field("a", "str", { field_options: required }), field("b", "date", { field_options: required }));
		expect(validateForm(f).errors).toEqual({ a: "required", b: "required" });
	});
});
