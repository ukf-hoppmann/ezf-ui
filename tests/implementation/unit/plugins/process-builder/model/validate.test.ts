import { describe, expect, it } from "vitest";
import { removeField, removeForm, renameMainForm, renameTemplate, setFieldLabel } from "../../../../../../src/plugins/process-builder/model/edit";
import { validateTemplate } from "../../../../../../src/plugins/process-builder/model/validate";
import { field, form, sample } from "./fixture";

const SEP = "|$|";

describe("validateTemplate", () => {
	it("finds no problem in a valid template", () => {
		expect(validateTemplate(sample(), SEP)).toEqual([]);
	});

	it("flags an empty name of the template", () => {
		expect(validateTemplate(renameTemplate(sample(), "  "), SEP)).toEqual([{ id: "p", element: "template", reason: "empty" }]);
	});

	it("flags an empty form label and an empty field label by id", () => {
		const template = setFieldLabel(renameMainForm(sample(), "B", ""), "a1", "");

		expect(validateTemplate(template, SEP)).toEqual(
			expect.arrayContaining([
				{ id: "B", element: "form", reason: "empty" },
				{ id: "a1", element: "field", reason: "empty" },
			]),
		);
		expect(validateTemplate(template, SEP)).toHaveLength(2);
	});

	it("flags the separator in the name, in a form label and in a field label", () => {
		const template = setFieldLabel(renameMainForm(renameTemplate(sample(), `P${SEP}`), "A", `x${SEP}y`), "a2", `${SEP}`);

		expect(validateTemplate(template, SEP)).toEqual(
			expect.arrayContaining([
				{ id: "p", element: "template", reason: "separator" },
				{ id: "A", element: "form", reason: "separator" },
				{ id: "a2", element: "field", reason: "separator" },
			]),
		);
	});

	it("flags main forms with the same label, both of them", () => {
		const template = renameMainForm(sample(), "B", "A");

		expect(validateTemplate(template, SEP)).toEqual(
			expect.arrayContaining([
				{ id: "A", element: "form", reason: "duplicate" },
				{ id: "B", element: "form", reason: "duplicate" },
			]),
		);
	});

	it("flags fields of one form with the same label, in a subform too", () => {
		const template = setFieldLabel(setFieldLabel(sample(), "a2", "a1"), "y1", "y1");
		const second = {
			...template,
			forms: template.forms.map((f) => (f.form_id === "B" ? { ...f, form_fields: [field("b1", "same", 0), field("b2", "same", 1)] } : f)),
		};

		const problems = validateTemplate(second, SEP);

		expect(problems).toEqual(
			expect.arrayContaining([
				{ id: "a1", element: "field", reason: "duplicate" },
				{ id: "a2", element: "field", reason: "duplicate" },
				{ id: "b1", element: "field", reason: "duplicate" },
				{ id: "b2", element: "field", reason: "duplicate" },
			]),
		);
		expect(problems).toHaveLength(4);
	});

	it("allows the same label in different forms", () => {
		const template = {
			...sample(),
			forms: [form("A", "A", 0, [field("a", "Name", 0)]), form("B", "B", 1, [field("b", "Name", 0)])],
		};

		expect(validateTemplate(template, SEP)).toEqual([]);
	});

	it("flags a subform field whose label is empty, once", () => {
		const problems = validateTemplate(setFieldLabel(sample(), "s1", ""), SEP);

		expect(problems).toEqual([{ id: "s1", element: "field", reason: "empty" }]);
	});

	it("does not check empty labels or the separator of removed elements", () => {
		const base = setFieldLabel(renameMainForm(sample(), "B", ""), "a1", `x${SEP}`);

		expect(validateTemplate(removeField(removeForm(base, "B"), "a1"), SEP)).toEqual([]);
	});

	it("flags a label that a removed sibling has as well, both of them", () => {
		const template = setFieldLabel(removeField(sample(), "a2"), "a1", "a2");

		expect(validateTemplate(template, SEP)).toEqual([
			{ id: "a1", element: "field", reason: "duplicate" },
			{ id: "a2", element: "field", reason: "duplicate" },
		]);
	});

	it("flags a main form that has the label of a removed main form", () => {
		const template = renameMainForm(removeForm(sample(), "B"), "A", "B");

		expect(validateTemplate(template, SEP)).toEqual(
			expect.arrayContaining([
				{ id: "A", element: "form", reason: "duplicate" },
				{ id: "B", element: "form", reason: "duplicate" },
			]),
		);
	});

	it("checks duplicates inside the subform of a removed subform field", () => {
		const template = setFieldLabel(removeField(sample(), "s1"), "x1", "d1");

		expect(validateTemplate(template, SEP)).toEqual([
			{ id: "x1", element: "field", reason: "duplicate" },
			{ id: "d1", element: "field", reason: "duplicate" },
		]);
	});

	it("names a problem once per element, the first reason (empty before separator before duplicate)", () => {
		const problems = validateTemplate(renameMainForm(sample(), "A", ""), SEP);

		expect(problems.filter((p) => p.id === "A")).toEqual([{ id: "A", element: "form", reason: "empty" }]);
	});
});
