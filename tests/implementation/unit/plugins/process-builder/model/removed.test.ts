import { describe, expect, it } from "vitest";
import { removeField, removeForm, setFieldOption } from "../../../../../../src/plugins/process-builder/model/edit";
import { removedElements } from "../../../../../../src/plugins/process-builder/model/removed";
import { field, form, sample, subformField } from "./fixture";
import type { Template } from "../../../../../../src/plugins/process-builder/model/types";

const ids = (items: { fieldId: string }[]) => items.map((item) => item.fieldId);

describe("removedElements", () => {
	it("lists nothing for a template without removed elements", () => {
		expect(removedElements(sample())).toEqual({ forms: [], fields: [] });
	});

	it("lists a removed main form, in the order of the forms", () => {
		const result = removedElements(removeForm(removeForm(sample(), "B"), "A"));

		expect(result.forms).toEqual([
			{ formId: "A", label: "A" },
			{ formId: "B", label: "B" },
		]);
	});

	it("lists a removed field with the form it came from", () => {
		const result = removedElements(removeField(sample(), "a1"));

		expect(result.fields).toEqual([{ fieldId: "a1", label: "a1", type: "str", formId: "A", formLabel: "A", restorable: true, convertible: false }]);
	});

	it("lists a removed field of a subform too, named after the subform", () => {
		const result = removedElements(removeField(sample(), "x1"));

		expect(result.fields).toMatchObject([{ fieldId: "x1", formId: "S1", formLabel: "s1", restorable: true }]);
	});

	it("lists a removed subform field once, without its subform as a form of its own", () => {
		const result = removedElements(removeField(sample(), "s1"));

		expect(result.forms).toEqual([]);
		expect(ids(result.fields)).toEqual(["s1"]);
	});

	it("does not list the fields inside a removed subform field", () => {
		const result = removedElements(removeField(removeField(sample(), "x1"), "s1"));

		expect(ids(result.fields)).toEqual(["s1"]);
	});

	it("lists the fields of a removed main form, active or not, but not restorable", () => {
		const result = removedElements(removeField(removeForm(sample(), "A"), "a2"));

		expect(result.forms.map((item) => item.formId)).toEqual(["A"]);
		expect(result.fields.map((item) => [item.fieldId, item.formId, item.restorable])).toEqual([
			["a1", "A", false],
			["a2", "A", false],
			["s1", "A", false],
		]);
	});

	it("lists only the direct fields of a removed main form: what hangs below a subform field comes with it", () => {
		const result = removedElements(removeForm(sample(), "A"));

		expect(ids(result.fields)).not.toContain("x1");
		expect(ids(result.fields)).not.toContain("d1");
	});

	it("sorts the fields by form (in the order of the tree) and then by their order", () => {
		let template = removeField(sample(), "b1");
		template = removeField(template, "a2");
		template = removeField(template, "x1");

		expect(ids(removedElements(template).fields)).toEqual(["a2", "x1", "b1"]);
	});

	it("marks a subform field with the option for a single entry as convertible", () => {
		const template = removeField(setFieldOption(sample(), "s1", "single_child_formvalue", true), "s1");

		expect(removedElements(template).fields[0]).toMatchObject({ fieldId: "s1", convertible: true });
	});

	it("does not mark a subform field without the option as convertible", () => {
		expect(removedElements(removeField(sample(), "s1")).fields[0]!.convertible).toBe(false);
	});

	it("does not list the empty remainder of a subform field whose subform became a main form", () => {
		const remainder = field("r", "r", 0, { field_type: "form", active: false, child_forms: [] });
		const template: Template = { process_id: "p", process_name: "P", forms: [form("A", "A", 0, [remainder, subformField("s", "s", 1, "S")])] };

		expect(removedElements(template).fields).toEqual([]);
	});
});
