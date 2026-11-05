import { describe, expect, it } from "vitest";
import {
	activeEnumOptions,
	activeFields,
	activeForms,
	allForms,
	elementIds,
	findField,
	findForm,
	formOfField,
	isFormInsideField,
	parentFieldOfForm,
} from "../../../../../../src/plugins/process-builder/model/query";
import { field, form, sample } from "./fixture";

describe("active lists", () => {
	it("filter inactive forms and sort by position", () => {
		const forms = [form("c", "c", 2), form("a", "a", 0), form("x", "x", 1, [], { active: false })];

		expect(activeForms(forms).map((f) => f.form_id)).toEqual(["a", "c"]);
	});

	it("filter inactive fields and sort by field_order", () => {
		const f = form("f", "f", 0, [field("2", "2", 5), field("1", "1", 1), field("3", "3", 3, { active: false })]);

		expect(activeFields(f).map((x) => x.field_id)).toEqual(["1", "2"]);
	});

	it("filter inactive options and sort by position", () => {
		const f = field("e", "e", 0, {
			field_type: "enum",
			enum_options: [
				{ id: "b", option: "b", position: 1, active: true },
				{ id: "a", option: "a", position: 0, active: true },
				{ id: "c", option: "c", position: 2, active: false },
			],
		});

		expect(activeEnumOptions(f).map((o) => o.id)).toEqual(["a", "b"]);
	});

	it("do not change their input", () => {
		const forms = [form("b", "b", 1), form("a", "a", 0)];

		activeForms(forms);

		expect(forms.map((f) => f.form_id)).toEqual(["b", "a"]);
	});
});

describe("finding", () => {
	it("finds forms and fields at any depth", () => {
		const template = sample();

		expect(findForm(template, "D1")?.form_label).toBe("d1");
		expect(findField(template, "y1")?.field_label).toBe("y1");
		expect(findForm(template, "nope")).toBeUndefined();
		expect(findField(template, "nope")).toBeUndefined();
	});

	it("names the form that holds a field", () => {
		expect(formOfField(sample(), "y1")?.form_id).toBe("D1");
		expect(formOfField(sample(), "b1")?.form_id).toBe("B");
	});

	it("names the subform field of a subform, none for a main form", () => {
		expect(parentFieldOfForm(sample(), "D1")?.field_id).toBe("d1");
		expect(parentFieldOfForm(sample(), "A")).toBeUndefined();
	});

	it("lists all forms, nested ones included", () => {
		expect(allForms(sample()).map((f) => f.form_id)).toEqual(["A", "S1", "D1", "B"]);
	});

	it("knows whether a form lies in the subform of a field, at any depth", () => {
		const template = sample();

		expect(isFormInsideField(template, "S1", "s1")).toBe(true);
		expect(isFormInsideField(template, "D1", "s1")).toBe(true);
		expect(isFormInsideField(template, "A", "s1")).toBe(false);
		expect(isFormInsideField(template, "S1", "d1")).toBe(false);
	});
});

describe("elementIds", () => {
	it("holds the ids of all forms and fields, nested and inactive ones included", () => {
		const template = sample();
		template.forms[1]!.active = false;

		expect([...elementIds(template)].sort()).toEqual(["A", "B", "D1", "S1", "a1", "a2", "b1", "d1", "s1", "x1", "y1"]);
	});
});
