import { describe, expect, it } from "vitest";
import { applyDrop } from "../../../../../../src/plugins/process-builder/dnd/applyDrop";
import { isDragData, sameList } from "../../../../../../src/plugins/process-builder/dnd/dragData";
import { activeEnumOptions, activeFields, activeForms, findField, findForm } from "../../../../../../src/plugins/process-builder/model/query";
import { field, form, sample } from "../model/fixture";
import type { Template } from "../../../../../../src/plugins/process-builder/model/types";

const option = (id: string, position: number, active = true) => ({ id, option: id, position, active });

function withOptions(): Template {
	return {
		process_id: "p",
		process_name: "P",
		forms: [form("A", "A", 0, [field("e", "e", 0, { field_type: "enum", enum_options: [option("o1", 0), option("o2", 1), option("o3", 2, false), option("o4", 3)] })])],
	};
}

const fieldIds = (template: Template, formId: string) => activeFields(findForm(template, formId)!).map((f) => f.field_id);

describe("isDragData", () => {
	it("recognises the three kinds and nothing else", () => {
		expect(isDragData({ kind: "field", fieldId: "a1", formId: "A" })).toBe(true);
		expect(isDragData({ kind: "form", formId: "A" })).toBe(true);
		expect(isDragData({ kind: "option", fieldId: "e", optionId: "o1" })).toBe(true);
		expect(isDragData({ kind: "field", fieldId: "a1" })).toBe(false);
		expect(isDragData({ kind: "other" })).toBe(false);
		expect(isDragData(undefined)).toBe(false);
		expect(isDragData("field")).toBe(false);
	});
});

describe("applyDrop", () => {
	it("moves a field to the place of the field it is dropped on", () => {
		const result = applyDrop(sample(), { kind: "field", fieldId: "s1", formId: "A" }, { kind: "field", fieldId: "a1", formId: "A" });

		expect(fieldIds(result, "A")).toEqual(["s1", "a1", "a2"]);
	});

	it("moves a field down behind the field it is dropped on", () => {
		const result = applyDrop(sample(), { kind: "field", fieldId: "a1", formId: "A" }, { kind: "field", fieldId: "a2", formId: "A" });

		expect(fieldIds(result, "A")).toEqual(["a2", "a1", "s1"]);
	});

	it("sorts the fields of a subform too", () => {
		const result = applyDrop(sample(), { kind: "field", fieldId: "d1", formId: "S1" }, { kind: "field", fieldId: "x1", formId: "S1" });

		expect(fieldIds(result, "S1")).toEqual(["d1", "x1"]);
	});

	it("leaves the template as it is when a field is dropped on itself", () => {
		const template = sample();

		expect(applyDrop(template, { kind: "field", fieldId: "a1", formId: "A" }, { kind: "field", fieldId: "a1", formId: "A" })).toBe(template);
	});

	it("leaves the template as it is when a field is dropped on a field of another form", () => {
		const template = sample();

		expect(applyDrop(template, { kind: "field", fieldId: "a1", formId: "A" }, { kind: "field", fieldId: "b1", formId: "B" })).toBe(template);
	});

	it("moves a main form to the place of the form it is dropped on", () => {
		const result = applyDrop(sample(), { kind: "form", formId: "B" }, { kind: "form", formId: "A" });

		expect(activeForms(result.forms).map((f) => f.form_id)).toEqual(["B", "A"]);
	});

	it("does not move a form that is not a main form", () => {
		const template = sample();

		expect(applyDrop(template, { kind: "form", formId: "S1" }, { kind: "form", formId: "A" })).toBe(template);
		expect(applyDrop(template, { kind: "form", formId: "A" }, { kind: "form", formId: "S1" })).toBe(template);
	});

	it("moves a choice among the active choices and leaves the inactive one where it is", () => {
		const result = applyDrop(withOptions(), { kind: "option", fieldId: "e", optionId: "o4" }, { kind: "option", fieldId: "e", optionId: "o1" });

		expect(activeEnumOptions(findField(result, "e")!).map((o) => o.id)).toEqual(["o4", "o1", "o2"]);
		expect(findField(result, "e")!.enum_options.find((o) => o.id === "o3")).toMatchObject({ active: false, position: 2 });
	});

	it("does not move a choice onto an inactive choice or onto a choice of another field", () => {
		const template = withOptions();

		expect(applyDrop(template, { kind: "option", fieldId: "e", optionId: "o1" }, { kind: "option", fieldId: "e", optionId: "o3" })).toBe(template);
		expect(applyDrop(template, { kind: "option", fieldId: "e", optionId: "o1" }, { kind: "option", fieldId: "x", optionId: "o2" })).toBe(template);
	});

	it("does nothing when the kinds differ", () => {
		const template = sample();

		expect(applyDrop(template, { kind: "field", fieldId: "a1", formId: "A" }, { kind: "form", formId: "B" })).toBe(template);
	});
});

describe("sameList", () => {
	it("is true only for elements of one list", () => {
		expect(sameList({ kind: "field", fieldId: "a1", formId: "A" }, { kind: "field", fieldId: "a2", formId: "A" })).toBe(true);
		expect(sameList({ kind: "field", fieldId: "a1", formId: "A" }, { kind: "field", fieldId: "b1", formId: "B" })).toBe(false);
		expect(sameList({ kind: "form", formId: "A" }, { kind: "form", formId: "B" })).toBe(true);
		expect(sameList({ kind: "option", fieldId: "e", optionId: "o1" }, { kind: "option", fieldId: "e", optionId: "o2" })).toBe(true);
		expect(sameList({ kind: "option", fieldId: "e", optionId: "o1" }, { kind: "option", fieldId: "f", optionId: "o2" })).toBe(false);
		expect(sameList({ kind: "field", fieldId: "a1", formId: "A" }, { kind: "form", formId: "A" })).toBe(false);
	});
});
