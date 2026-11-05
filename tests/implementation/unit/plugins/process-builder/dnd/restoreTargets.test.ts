import { describe, expect, it } from "vitest";
import { conversionEnabled } from "../../../../../../src/plugins/process-builder/dnd/dragData";
import { restoreTargets } from "../../../../../../src/plugins/process-builder/dnd/restoreTargets";
import { removeField, removeForm, setFieldOption } from "../../../../../../src/plugins/process-builder/model/edit";
import { sample } from "../model/fixture";

const formIds = (targets: ReturnType<typeof restoreTargets>) => targets.forms.map((item) => item.formId);

describe("restoreTargets", () => {
	it("offers a removed field every active form in the order of the tree, nested ones with their depth, as a row to drop on", () => {
		const template = removeField(sample(), "a1");

		const targets = restoreTargets(template, { kind: "removedField", fieldId: "a1" });

		expect(targets.forms.map((item) => [item.formId, item.label, item.depth])).toEqual([
			["A", "A", 0],
			["S1", "s1", 1],
			["D1", "d1", 2],
			["B", "B", 0],
		]);
		expect(targets.forms.every((item) => item.target.kind === "formTarget")).toBe(true);
		expect(targets.mainForm).toBeUndefined();
	});

	it("leaves out the subform of a removed subform field and what lies below it, and offers the main form for a single entry", () => {
		const template = removeField(setFieldOption(sample(), "s1", "single_child_formvalue", true), "s1");

		const targets = restoreTargets(template, { kind: "removedField", fieldId: "s1" });

		expect(formIds(targets)).toEqual(["A", "B"]);
		// The main form is offered only while the conversion is switched on (`conversionEnabled`).
		expect(targets.mainForm).toEqual(conversionEnabled ? { kind: "formGap", index: 2 } : undefined);
	});

	it("does not offer the main form for a subform field without a single entry", () => {
		const template = removeField(sample(), "s1");

		expect(restoreTargets(template, { kind: "removedField", fieldId: "s1" }).mainForm).toBeUndefined();
	});

	it("offers a removed main form the lists of every active form, as the end of a list", () => {
		const template = removeForm(sample(), "B");

		const targets = restoreTargets(template, { kind: "removedForm", formId: "B" });

		// Lists are offered only while the conversion is switched on (`conversionEnabled`): a main form in a list becomes a subform field.
		expect(formIds(targets)).toEqual(conversionEnabled ? ["A", "S1", "D1"] : []);
		expect(targets.forms.every((item) => item.target.kind === "fieldList")).toBe(true);
		expect(targets.mainForm).toBeUndefined();
	});

	it("offers the fields of a removed main form only the active forms outside it", () => {
		const template = removeForm(sample(), "A");

		expect(formIds(restoreTargets(template, { kind: "removedField", fieldId: "a1" }))).toEqual(["B"]);
	});

	it("offers nothing for an element that does not exist", () => {
		expect(restoreTargets(sample(), { kind: "removedField", fieldId: "nope" })).toEqual({ forms: [] });
	});
});
