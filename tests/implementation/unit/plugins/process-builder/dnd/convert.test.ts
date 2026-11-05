import { describe, expect, it } from "vitest";
import { applyDrop } from "../../../../../../src/plugins/process-builder/dnd/applyDrop";
import { canDrop, conversionEnabled, dropBlock, type DragData } from "../../../../../../src/plugins/process-builder/dnd/dragData";
import { removeField, removeForm, setFieldOption } from "../../../../../../src/plugins/process-builder/model/edit";
import { activeFields, activeForms, findField, findForm } from "../../../../../../src/plugins/process-builder/model/query";
import { restoreTargets } from "../../../../../../src/plugins/process-builder/dnd/restoreTargets";
import { sample } from "../model/fixture";

// Converting active elements by dragging (spec TASK-117): a main form in a list becomes a subform field, a subform field with a single entry on a line becomes a main form.
// The conversion is switched off (`conversionEnabled`); its tests run again when it is switched on, the tests of the switched-off state at the end run only while it is off.
const single = () => setFieldOption(sample(), "s1", "single_child_formvalue", true);
const mainForm = (formId: string): DragData => ({ kind: "form", formId });
const subform: DragData = { kind: "subform", formId: "S1", fieldId: "s1" };
const listField: DragData = { kind: "field", fieldId: "s1", formId: "A" };
const gap = (index: number): DragData => ({ kind: "formGap", index });

describe("a main form dragged into a list", () => {
	it.skipIf(!conversionEnabled)("is accepted at the end of the list and before a field of an active form that is not part of it", () => {
		expect(canDrop(sample(), mainForm("B"), { kind: "fieldList", formId: "A" })).toBe(true);
		expect(canDrop(sample(), mainForm("B"), { kind: "field", fieldId: "a1", formId: "A" })).toBe(true);
		expect(canDrop(sample(), mainForm("B"), { kind: "fieldList", formId: "S1" })).toBe(true);
	});

	it.skipIf(!conversionEnabled)("is not accepted in itself or below itself, and the reason is named", () => {
		const itself: DragData = { kind: "fieldList", formId: "A" };
		const below: DragData = { kind: "field", fieldId: "x1", formId: "S1" };

		expect(canDrop(sample(), mainForm("A"), itself)).toBe(false);
		expect(canDrop(sample(), mainForm("A"), below)).toBe(false);
		expect(dropBlock(sample(), mainForm("A"), itself)).toBe("inside");
		expect(dropBlock(sample(), mainForm("A"), below)).toBe("inside");
		expect(dropBlock(sample(), mainForm("B"), { kind: "fieldList", formId: "A" })).toBeUndefined();
	});

	it("is still sorted among the main forms and not accepted on a row or a line", () => {
		expect(canDrop(sample(), mainForm("A"), mainForm("B"))).toBe(true);
		expect(canDrop(sample(), mainForm("B"), { kind: "formTarget", formId: "A" })).toBe(false);
		expect(canDrop(sample(), mainForm("B"), gap(0))).toBe(false);
	});

	it.skipIf(!conversionEnabled)("becomes a subform field at the end, keeping its ids, and the form of the list stays shown", () => {
		const result = applyDrop(sample(), mainForm("B"), { kind: "fieldList", formId: "A" });

		const created = activeFields(findForm(result.template, "A")!).at(-1)!;
		expect(created.field_type).toBe("form");
		expect(created.child_forms.map((f) => f.form_id)).toEqual(["B"]);
		expect(findField(result.template, "b1")).toBeDefined();
		expect(result.template.forms.map((f) => f.form_id)).toEqual(["A"]);
		expect(result.addedFieldId).toBe(created.field_id);
		expect(result.addedToFormId).toBe("A");
		expect(result.showFormId).toBe("A");
	});

	it.skipIf(!conversionEnabled)("becomes a subform field before the field it is dropped on", () => {
		const result = applyDrop(sample(), mainForm("B"), { kind: "field", fieldId: "a2", formId: "A" });

		expect(activeFields(findForm(result.template, "A")!).map((f) => f.field_label)).toEqual(["a1", "B", "a2", "s1"]);
	});

	it("leaves the template as it is in itself or below itself", () => {
		const template = sample();

		expect(applyDrop(template, mainForm("A"), { kind: "fieldList", formId: "S1" }).template).toBe(template);
	});
});

describe("a subform field dragged onto a line of the main forms", () => {
	it.skipIf(!conversionEnabled)("is accepted from the tree and from the list when it holds a single entry", () => {
		expect(canDrop(single(), subform, gap(0))).toBe(true);
		expect(canDrop(single(), listField, gap(2))).toBe(true);
	});

	it.skipIf(!conversionEnabled)("is not accepted without a single entry, and the reason is named", () => {
		expect(canDrop(sample(), subform, gap(0))).toBe(false);
		expect(canDrop(sample(), listField, gap(0))).toBe(false);
		expect(dropBlock(sample(), subform, gap(0))).toBe("needsSingleEntry");
		expect(dropBlock(sample(), listField, gap(0))).toBe("needsSingleEntry");
		expect(dropBlock(single(), subform, gap(0))).toBeUndefined();
	});

	it("is not accepted for a field that is no subform field, and no reason is named", () => {
		const plain: DragData = { kind: "field", fieldId: "a1", formId: "A" };

		expect(canDrop(sample(), plain, gap(0))).toBe(false);
		expect(dropBlock(sample(), plain, gap(0))).toBeUndefined();
	});

	it("is still moved to the row of a form and sorted in its list", () => {
		expect(canDrop(single(), subform, { kind: "formTarget", formId: "B" })).toBe(true);
		expect(canDrop(single(), listField, { kind: "field", fieldId: "a1", formId: "A" })).toBe(true);
	});

	it.skipIf(!conversionEnabled)("becomes a main form at the line, keeping its ids, and the new form is shown", () => {
		const result = applyDrop(single(), subform, gap(1));

		expect(activeForms(result.template.forms).map((f) => f.form_id)).toEqual(["A", "S1", "B"]);
		expect(findField(result.template, "x1")).toBeDefined();
		expect(findField(result.template, "s1")!.active).toBe(false);
		expect(result.addedFormId).toBe("S1");
	});

	it.skipIf(!conversionEnabled)("becomes a main form the same way from the list", () => {
		const result = applyDrop(single(), listField, gap(0));

		expect(activeForms(result.template.forms).map((f) => f.form_id)).toEqual(["S1", "A", "B"]);
		expect(result.addedFormId).toBe("S1");
	});

	it("leaves the template as it is without a single entry", () => {
		const template = sample();

		expect(applyDrop(template, subform, gap(0)).template).toBe(template);
		expect(applyDrop(template, listField, gap(0)).template).toBe(template);
	});
});

// The conversion is off on purpose (backend: the old main form stays, the same `form_id` comes back twice, the tree crashes). Nothing may convert, from the tree and from „Entfernt“, and nothing else may be lost.
describe.runIf(!conversionEnabled)("while the conversion is switched off", () => {
	const removedMain = () => removeForm(sample(), "B");
	const removedSingle = () => removeField(single(), "s1");

	it("accepts no drop that would turn a main form into a subform field, and names no reason", () => {
		const list: DragData = { kind: "fieldList", formId: "A" };
		const row: DragData = { kind: "field", fieldId: "a1", formId: "A" };

		expect(canDrop(sample(), mainForm("B"), list)).toBe(false);
		expect(canDrop(sample(), mainForm("B"), row)).toBe(false);
		expect(dropBlock(sample(), mainForm("A"), list)).toBeUndefined();
	});

	it("accepts no drop that would turn a subform field into a main form, also with a single entry", () => {
		expect(canDrop(single(), subform, gap(0))).toBe(false);
		expect(canDrop(single(), listField, gap(0))).toBe(false);
		expect(dropBlock(sample(), subform, gap(0))).toBeUndefined();
	});

	it("leaves the template as it is for every conversion drop", () => {
		const template = single();

		expect(applyDrop(template, mainForm("B"), { kind: "fieldList", formId: "A" }).template).toBe(template);
		expect(applyDrop(template, subform, gap(1)).template).toBe(template);
		expect(applyDrop(template, listField, gap(0)).template).toBe(template);
	});

	it("accepts no conversion of an entry of „Entfernt“, and the menu offers none", () => {
		const form = { kind: "removedForm", formId: "B" } as const;
		const field = { kind: "removedField", fieldId: "s1" } as const;

		expect(canDrop(removedMain(), form, { kind: "fieldList", formId: "A" })).toBe(false);
		expect(canDrop(removedMain(), form, { kind: "field", fieldId: "a1", formId: "A" })).toBe(false);
		expect(canDrop(removedSingle(), field, gap(0))).toBe(false);
		expect(applyDrop(removedMain(), form, { kind: "fieldList", formId: "A" }).template.forms.map((f) => f.form_id)).toEqual(["A", "B"]);
		expect(restoreTargets(removedMain(), form).forms).toEqual([]);
		expect(restoreTargets(removedSingle(), field).mainForm).toBeUndefined();
	});

	it("still restores a removed main form on a line of the main forms, and a removed field into a form", () => {
		const restored = applyDrop(removedMain(), { kind: "removedForm", formId: "B" }, gap(0));
		const field = { kind: "removedField", fieldId: "a1" } as const;
		const template = removeField(sample(), "a1");

		expect(activeForms(restored.template.forms).map((f) => f.form_id)).toEqual(["B", "A"]);
		expect(canDrop(template, field, { kind: "formTarget", formId: "B" })).toBe(true);
	});

	it("still moves a subform field to another form and sorts forms and fields", () => {
		expect(canDrop(single(), subform, { kind: "formTarget", formId: "B" })).toBe(true);
		expect(canDrop(sample(), mainForm("A"), mainForm("B"))).toBe(true);
	});
});
