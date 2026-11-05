import { describe, expect, it } from "vitest";
import { applyDrop } from "../../../../../../src/plugins/process-builder/dnd/applyDrop";
import { canDrop, conversionEnabled, isDragData, sameList } from "../../../../../../src/plugins/process-builder/dnd/dragData";
import { removeField, removeForm, setFieldOption } from "../../../../../../src/plugins/process-builder/model/edit";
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
		const result = applyDrop(sample(), { kind: "field", fieldId: "s1", formId: "A" }, { kind: "field", fieldId: "a1", formId: "A" }).template;

		expect(fieldIds(result, "A")).toEqual(["s1", "a1", "a2"]);
	});

	it("moves a field down behind the field it is dropped on", () => {
		const result = applyDrop(sample(), { kind: "field", fieldId: "a1", formId: "A" }, { kind: "field", fieldId: "a2", formId: "A" }).template;

		expect(fieldIds(result, "A")).toEqual(["a2", "a1", "s1"]);
	});

	it("sorts the fields of a subform too", () => {
		const result = applyDrop(sample(), { kind: "field", fieldId: "d1", formId: "S1" }, { kind: "field", fieldId: "x1", formId: "S1" }).template;

		expect(fieldIds(result, "S1")).toEqual(["d1", "x1"]);
	});

	it("leaves the template as it is when a field is dropped on itself", () => {
		const template = sample();

		expect(applyDrop(template, { kind: "field", fieldId: "a1", formId: "A" }, { kind: "field", fieldId: "a1", formId: "A" }).template).toBe(template);
	});

	it("leaves the template as it is when a field is dropped on a field of another form", () => {
		const template = sample();

		expect(applyDrop(template, { kind: "field", fieldId: "a1", formId: "A" }, { kind: "field", fieldId: "b1", formId: "B" }).template).toBe(template);
	});

	it("moves a main form to the place of the form it is dropped on", () => {
		const result = applyDrop(sample(), { kind: "form", formId: "B" }, { kind: "form", formId: "A" }).template;

		expect(activeForms(result.forms).map((f) => f.form_id)).toEqual(["B", "A"]);
	});

	it("does not move a form that is not a main form", () => {
		const template = sample();

		expect(applyDrop(template, { kind: "form", formId: "S1" }, { kind: "form", formId: "A" }).template).toBe(template);
		expect(applyDrop(template, { kind: "form", formId: "A" }, { kind: "form", formId: "S1" }).template).toBe(template);
	});

	it("moves a choice among the active choices and leaves the inactive one where it is", () => {
		const result = applyDrop(withOptions(), { kind: "option", fieldId: "e", optionId: "o4" }, { kind: "option", fieldId: "e", optionId: "o1" }).template;

		expect(activeEnumOptions(findField(result, "e")!).map((o) => o.id)).toEqual(["o4", "o1", "o2"]);
		expect(findField(result, "e")!.enum_options.find((o) => o.id === "o3")).toMatchObject({ active: false, position: 2 });
	});

	it("does not move a choice onto an inactive choice or onto a choice of another field", () => {
		const template = withOptions();

		expect(applyDrop(template, { kind: "option", fieldId: "e", optionId: "o1" }, { kind: "option", fieldId: "e", optionId: "o3" }).template).toBe(template);
		expect(applyDrop(template, { kind: "option", fieldId: "e", optionId: "o1" }, { kind: "option", fieldId: "x", optionId: "o2" }).template).toBe(template);
	});

	it("does nothing when the kinds do not fit", () => {
		const template = sample();

		expect(applyDrop(template, { kind: "field", fieldId: "a1", formId: "A" }, { kind: "option", fieldId: "e", optionId: "o1" }).template).toBe(template);
		expect(applyDrop(template, { kind: "form", formId: "A" }, { kind: "field", fieldId: "a1", formId: "A" }).template).toBe(template);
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

describe("isDragData (further kinds)", () => {
	it("recognises subform, new field and the end of the list", () => {
		expect(isDragData({ kind: "subform", formId: "S1", fieldId: "s1" })).toBe(true);
		expect(isDragData({ kind: "subform", formId: "S1" })).toBe(false);
		expect(isDragData({ kind: "newField", fieldType: "enum" })).toBe(true);
		expect(isDragData({ kind: "newField" })).toBe(false);
		expect(isDragData({ kind: "fieldList", formId: "A" })).toBe(true);
		expect(isDragData({ kind: "fieldList" })).toBe(false);
	});
});

const fieldA1 = { kind: "field", fieldId: "a1", formId: "A" } as const;
const fieldS1 = { kind: "field", fieldId: "s1", formId: "A" } as const;
const formB = { kind: "form", formId: "B" } as const;
const targetA = { kind: "formTarget", formId: "A" } as const;
const targetB = { kind: "formTarget", formId: "B" } as const;
const targetS1 = { kind: "formTarget", formId: "S1" } as const;
const targetD1 = { kind: "formTarget", formId: "D1" } as const;
const subS1 = { kind: "subform", formId: "S1", fieldId: "s1" } as const;
const subD1 = { kind: "subform", formId: "D1", fieldId: "d1" } as const;

describe("canDrop", () => {
	const template = sample();

	it("accepts the elements of the list a field or choice is sorted in, itself included", () => {
		expect(canDrop(template, fieldA1, { kind: "field", fieldId: "a2", formId: "A" })).toBe(true);
		expect(canDrop(template, fieldA1, fieldA1)).toBe(true);
		expect(canDrop(template, fieldA1, { kind: "field", fieldId: "b1", formId: "B" })).toBe(false);
		expect(canDrop(template, { kind: "form", formId: "A" }, formB)).toBe(true);
		expect(canDrop(template, { kind: "form", formId: "A" }, targetB)).toBe(false);
	});

	it("accepts any active form of the tree as a target for a field", () => {
		expect(canDrop(template, fieldA1, targetB)).toBe(true);
		expect(canDrop(template, fieldA1, targetS1)).toBe(true);
	});

	it("does not accept a form a subform field would be moved into: its own subform or one below it", () => {
		expect(canDrop(template, fieldS1, targetS1)).toBe(false);
		expect(canDrop(template, fieldS1, targetD1)).toBe(false);
		expect(canDrop(template, subS1, targetS1)).toBe(false);
		expect(canDrop(template, subS1, targetD1)).toBe(false);
		expect(canDrop(template, subS1, targetB)).toBe(true);
		expect(canDrop(template, subD1, targetA)).toBe(true);
	});

	it("does not accept an inactive form or an unknown one as a target", () => {
		const removed = { ...template, forms: template.forms.map((f) => (f.form_id === "B" ? { ...f, active: false } : f)) };

		expect(canDrop(removed, fieldA1, targetB)).toBe(false);
		expect(canDrop(template, fieldA1, { kind: "formTarget", formId: "nope" })).toBe(false);
	});

	it("accepts a new field on a row of the list, on the end of the list, and on a form of the tree", () => {
		const palette = { kind: "newField", fieldType: "str" } as const;

		expect(canDrop(template, palette, { kind: "field", fieldId: "a1", formId: "A" })).toBe(true);
		expect(canDrop(template, palette, { kind: "fieldList", formId: "A" })).toBe(true);
		expect(canDrop(template, palette, targetB)).toBe(true);
		expect(canDrop(template, palette, targetS1)).toBe(true);
		expect(canDrop(template, palette, { kind: "option", fieldId: "e", optionId: "o1" })).toBe(false);
	});
});

describe("applyDrop, moving a field into a form of the tree", () => {
	it("moves a field to the end of a main form and names the target", () => {
		const result = applyDrop(sample(), fieldA1, targetB);

		expect(fieldIds(result.template, "A")).toEqual(["a2", "s1"]);
		expect(fieldIds(result.template, "B")).toEqual(["b1", "a1"]);
		expect(result.flashFormId).toBe("B");
	});

	it("moves a field into a subform", () => {
		const result = applyDrop(sample(), fieldA1, targetS1);

		expect(fieldIds(result.template, "S1")).toEqual(["x1", "d1", "a1"]);
	});

	it("takes the subform of a subform field along", () => {
		const result = applyDrop(sample(), fieldS1, targetB);

		expect(fieldIds(result.template, "B")).toEqual(["b1", "s1"]);
		expect(findField(result.template, "s1")!.child_forms.map((c) => c.form_id)).toEqual(["S1"]);
	});

	it("moves the subform field of a node, with its subform, onto another form", () => {
		const result = applyDrop(sample(), subD1, targetB);

		expect(fieldIds(result.template, "B")).toEqual(["b1", "d1"]);
		expect(fieldIds(result.template, "S1")).toEqual(["x1"]);
		expect(findField(result.template, "d1")!.child_forms[0]!.form_fields.map((f) => f.field_id)).toEqual(["y1"]);
	});

	it("leaves the template as it is for its own subform, for a form below it, and for the form it is in", () => {
		const template = sample();

		expect(applyDrop(template, fieldS1, targetS1).template).toBe(template);
		expect(applyDrop(template, fieldS1, targetS1).addedToFormId).toBeUndefined();
		expect(applyDrop(template, fieldS1, targetD1).template).toBe(template);
		expect(applyDrop(template, subS1, targetD1).template).toBe(template);
		expect(applyDrop(template, fieldA1, targetA).template).toBe(template);
		expect(applyDrop(template, fieldA1, targetA).flashFormId).toBeUndefined();
	});

	it("keeps the fields of the target when the label is the same; the model finds the clash on saving", () => {
		const template: Template = { process_id: "p", process_name: "P", forms: [form("A", "A", 0, [field("a1", "Name", 0)]), form("B", "B", 1, [field("b1", "Name", 0)])] };

		const result = applyDrop(template, { kind: "field", fieldId: "a1", formId: "A" }, targetB);

		expect(fieldIds(result.template, "B")).toEqual(["b1", "a1"]);
	});
});

describe("applyDrop, a new field from the palette", () => {
	const palette = { kind: "newField", fieldType: "enum" } as const;

	it("is put in front of the row it is dropped on", () => {
		const result = applyDrop(sample(), palette, { kind: "field", fieldId: "a2", formId: "A" });

		const ids = fieldIds(result.template, "A");
		expect(ids).toHaveLength(4);
		expect(ids[1]).toBe(result.addedFieldId);
		expect(result.addedToFormId).toBe("A");
		expect(ids.filter((id) => id !== result.addedFieldId)).toEqual(["a1", "a2", "s1"]);
		expect(findField(result.template, result.addedFieldId!)).toMatchObject({ field_type: "enum", active: true });
	});

	it("goes to the end on the end of the list", () => {
		const result = applyDrop(sample(), palette, { kind: "fieldList", formId: "A" });

		expect(fieldIds(result.template, "A").at(-1)).toBe(result.addedFieldId);
		expect(result.addedToFormId).toBe("A");
	});

	it("goes to the end of a form in the tree, and that form is named for the highlight", () => {
		const result = applyDrop(sample(), palette, targetB);

		expect(fieldIds(result.template, "B")).toEqual(["b1", result.addedFieldId]);
		expect(result.addedToFormId).toBe("B");
		expect(result.flashFormId).toBe("B");
	});

	it("comes with an empty subform for the type form, like „+ Feld“", () => {
		const result = applyDrop(sample(), { kind: "newField", fieldType: "form" }, { kind: "fieldList", formId: "B" });

		expect(findField(result.template, result.addedFieldId!)!.child_forms).toHaveLength(1);
	});

	it("fills an empty form", () => {
		const template: Template = { process_id: "p", process_name: "P", forms: [form("A", "A", 0, [])] };

		const result = applyDrop(template, palette, { kind: "fieldList", formId: "A" });

		expect(fieldIds(result.template, "A")).toEqual([result.addedFieldId]);
	});

	it("does nothing on a choice or an inactive form", () => {
		const template = sample();
		const removed = { ...template, forms: template.forms.map((f) => (f.form_id === "B" ? { ...f, active: false } : f)) };

		expect(applyDrop(template, palette, { kind: "option", fieldId: "e", optionId: "o1" }).template).toBe(template);
		expect(applyDrop(removed, palette, targetB).template).toBe(removed);
	});
});

describe("a new form from the building blocks", () => {
	const block = { kind: "newForm" } as const;
	const gap = (index: number) => ({ kind: "formGap", index }) as const;
	const mainIds = (template: Template) => activeForms(template.forms).map((f) => f.form_id);

	it("is recognised as drag data, the gap needs an index", () => {
		expect(isDragData({ kind: "newForm" })).toBe(true);
		expect(isDragData({ kind: "formGap", index: 1 })).toBe(true);
		expect(isDragData({ kind: "formGap" })).toBe(false);
		expect(isDragData({ kind: "formGap", index: "1" })).toBe(false);
	});

	it("is accepted on a line between the main forms and on the list, never on the row of a form", () => {
		const template = sample();

		expect(canDrop(template, block, gap(0))).toBe(true);
		expect(canDrop(template, block, gap(2))).toBe(true);
		expect(canDrop(template, block, { kind: "field", fieldId: "a1", formId: "A" })).toBe(true);
		expect(canDrop(template, block, { kind: "fieldList", formId: "B" })).toBe(true);
		expect(canDrop(template, block, targetB)).toBe(false);
		expect(canDrop(template, block, targetS1)).toBe(false);
		expect(canDrop(template, block, { kind: "form", formId: "A" })).toBe(false);
		expect(canDrop(template, block, { kind: "option", fieldId: "e", optionId: "o1" })).toBe(false);
	});

	it("does not accept the list of an inactive form", () => {
		expect(canDrop(removeForm(sample(), "B"), block, { kind: "fieldList", formId: "B" })).toBe(false);
	});

	it("accepts a line only for the new form, not for fields or field types", () => {
		const template = sample();

		expect(canDrop(template, fieldA1, gap(1))).toBe(false);
		expect(canDrop(template, subS1, gap(1))).toBe(false);
		expect(canDrop(template, { kind: "newField", fieldType: "str" }, gap(1))).toBe(false);
		expect(canDrop(template, { kind: "form", formId: "A" }, gap(1))).toBe(false);
	});

	it("becomes a main form at the line and names it", () => {
		const result = applyDrop(sample(), block, gap(1));

		expect(mainIds(result.template)).toEqual(["A", result.addedFormId, "B"]);
		expect(findForm(result.template, result.addedFormId!)!.form_fields).toEqual([]);
	});

	it("becomes the first or the last main form at the outer lines", () => {
		const first = applyDrop(sample(), block, gap(0));
		const last = applyDrop(sample(), block, gap(2));

		expect(mainIds(first.template)).toEqual([first.addedFormId, "A", "B"]);
		expect(mainIds(last.template)).toEqual(["A", "B", last.addedFormId]);
	});

	it("becomes a subform field in front of the row it is dropped on", () => {
		const result = applyDrop(sample(), block, { kind: "field", fieldId: "a2", formId: "A" });

		expect(fieldIds(result.template, "A")).toEqual(["a1", result.addedFieldId, "a2", "s1"]);
		const added = findField(result.template, result.addedFieldId!)!;
		expect(added.field_type).toBe("form");
		expect(added.child_forms).toHaveLength(1);
		expect(result.addedToFormId).toBe("A");
		expect(mainIds(result.template)).toEqual(["A", "B"]);
	});

	it("becomes the last subform field at the end of the list, also in an empty form", () => {
		const end = applyDrop(sample(), block, { kind: "fieldList", formId: "B" });
		const empty: Template = { process_id: "p", process_name: "P", forms: [form("E", "E", 0)] };
		const inEmpty = applyDrop(empty, block, { kind: "fieldList", formId: "E" });

		expect(fieldIds(end.template, "B")).toEqual(["b1", end.addedFieldId]);
		expect(fieldIds(inEmpty.template, "E")).toEqual([inEmpty.addedFieldId]);
		expect(findField(inEmpty.template, inEmpty.addedFieldId!)!.field_type).toBe("form");
	});

	it("leaves the template as it is on a place it does not accept", () => {
		const template = sample();

		expect(applyDrop(template, block, targetB).template).toBe(template);
		expect(applyDrop(template, block, targetS1).template).toBe(template);
	});
});

describe("dragging from „Entfernt“", () => {
	const single = () => setFieldOption(sample(), "s1", "single_child_formvalue", true);

	describe("isDragData", () => {
		it("knows the removed field and the removed form", () => {
			expect(isDragData({ kind: "removedField", fieldId: "a1" })).toBe(true);
			expect(isDragData({ kind: "removedForm", formId: "B" })).toBe(true);
			expect(isDragData({ kind: "removedField" })).toBe(false);
			expect(isDragData({ kind: "removedForm" })).toBe(false);
		});
	});

	describe("canDrop", () => {
		const removedField: Parameters<typeof canDrop>[1] = { kind: "removedField", fieldId: "a1" };
		const removedForm: Parameters<typeof canDrop>[1] = { kind: "removedForm", formId: "B" };

		it("takes a removed field on the row of any active form, a subform included, and on its list", () => {
			const template = removeField(sample(), "a1");

			expect(canDrop(template, removedField, { kind: "formTarget", formId: "A" })).toBe(true);
			expect(canDrop(template, removedField, { kind: "formTarget", formId: "B" })).toBe(true);
			expect(canDrop(template, removedField, { kind: "formTarget", formId: "S1" })).toBe(true);
			expect(canDrop(template, removedField, { kind: "fieldList", formId: "B" })).toBe(true);
			expect(canDrop(template, removedField, { kind: "field", fieldId: "b1", formId: "B" })).toBe(true);
		});

		it("does not take a removed field on a form that is removed", () => {
			const template = removeForm(removeField(sample(), "a1"), "B");

			expect(canDrop(template, removedField, { kind: "formTarget", formId: "B" })).toBe(false);
			expect(canDrop(template, removedField, { kind: "fieldList", formId: "B" })).toBe(false);
		});

		it("does not take a removed subform field in its own subform or below it", () => {
			const template = removeField(sample(), "s1");
			const moved = { kind: "removedField", fieldId: "s1" } as const;

			expect(canDrop(template, moved, { kind: "formTarget", formId: "S1" })).toBe(false);
			expect(canDrop(template, moved, { kind: "fieldList", formId: "D1" })).toBe(false);
			expect(canDrop(template, moved, { kind: "formTarget", formId: "B" })).toBe(true);
		});

		it("takes a removed field on a line of the main forms only when it is a subform field with a single entry", () => {
			expect(canDrop(removeField(sample(), "a1"), removedField, { kind: "formGap", index: 0 })).toBe(false);
			expect(canDrop(removeField(sample(), "s1"), { kind: "removedField", fieldId: "s1" }, { kind: "formGap", index: 0 })).toBe(false);
			// Becoming a main form is a conversion: accepted only while `conversionEnabled`.
			expect(canDrop(removeField(single(), "s1"), { kind: "removedField", fieldId: "s1" }, { kind: "formGap", index: 0 })).toBe(conversionEnabled);
		});

		it("takes a removed main form on a line of the main forms and in a list, but not on the row of a form", () => {
			const template = removeForm(sample(), "B");

			expect(canDrop(template, removedForm, { kind: "formGap", index: 1 })).toBe(true);
			// In a list it would become a subform field: a conversion, accepted only while `conversionEnabled`.
			expect(canDrop(template, removedForm, { kind: "fieldList", formId: "A" })).toBe(conversionEnabled);
			expect(canDrop(template, removedForm, { kind: "field", fieldId: "a1", formId: "A" })).toBe(conversionEnabled);
			expect(canDrop(template, removedForm, { kind: "formTarget", formId: "A" })).toBe(false);
		});

		it("does not take a removed main form in its own subforms or in a form that is removed", () => {
			const template = removeForm(sample(), "A");

			expect(canDrop(template, { kind: "removedForm", formId: "A" }, { kind: "fieldList", formId: "S1" })).toBe(false);
			expect(canDrop(removeForm(template, "B"), { kind: "removedForm", formId: "B" }, { kind: "fieldList", formId: "A" })).toBe(false);
		});

		it("does not take anything else", () => {
			const template = removeField(sample(), "a1");

			expect(canDrop(template, removedField, { kind: "option", fieldId: "e", optionId: "o1" })).toBe(false);
			expect(canDrop(template, removedField, { kind: "form", formId: "A" })).toBe(false);
			expect(canDrop(template, removedField, { kind: "removedField", fieldId: "a1" })).toBe(false);
		});
	});

	describe("applyDrop", () => {
		it("puts a removed field at the end of the form whose row it is dropped on, active, and shows it", () => {
			const result = applyDrop(removeField(sample(), "a1"), { kind: "removedField", fieldId: "a1" }, { kind: "formTarget", formId: "B" });

			expect(fieldIds(result.template, "B")).toEqual(["b1", "a1"]);
			expect(findField(result.template, "a1")!.active).toBe(true);
			expect(result.addedFieldId).toBe("a1");
			expect(result.addedToFormId).toBe("B");
			expect(result.flashFormId).toBe("B");
		});

		it("puts it at the end of a list when dropped on the end of the list", () => {
			const result = applyDrop(removeField(sample(), "a1"), { kind: "removedField", fieldId: "a1" }, { kind: "fieldList", formId: "B" });

			expect(fieldIds(result.template, "B")).toEqual(["b1", "a1"]);
			expect(result.addedToFormId).toBe("B");
		});

		it("puts it before the field it is dropped on", () => {
			const result = applyDrop(removeField(sample(), "a1"), { kind: "removedField", fieldId: "a1" }, { kind: "field", fieldId: "a2", formId: "A" });

			expect(fieldIds(result.template, "A")).toEqual(["a1", "a2", "s1"]);
			const other = applyDrop(removeField(sample(), "b1"), { kind: "removedField", fieldId: "b1" }, { kind: "field", fieldId: "a2", formId: "A" });
			expect(fieldIds(other.template, "A")).toEqual(["a1", "b1", "a2", "s1"]);
		});

		it("takes the field of a removed form out of it: the form stays removed, the field is active in the new form", () => {
			const result = applyDrop(removeForm(sample(), "B"), { kind: "removedField", fieldId: "b1" }, { kind: "formTarget", formId: "A" });

			expect(fieldIds(result.template, "A")).toEqual(["a1", "a2", "s1", "b1"]);
			expect(findForm(result.template, "B")!.active).toBe(false);
			expect(findForm(result.template, "B")!.form_fields).toEqual([]);
		});

		it.skipIf(!conversionEnabled)("turns a removed subform field with a single entry into a main form on a line, and shows the form", () => {
			const result = applyDrop(removeField(single(), "s1"), { kind: "removedField", fieldId: "s1" }, { kind: "formGap", index: 1 });

			expect(activeForms(result.template.forms).map((f) => f.form_id)).toEqual(["A", "S1", "B"]);
			expect(result.addedFormId).toBe("S1");
		});

		it("restores a removed main form in front of the main form of the line", () => {
			const result = applyDrop(removeForm(sample(), "B"), { kind: "removedForm", formId: "B" }, { kind: "formGap", index: 0 });

			expect(activeForms(result.template.forms).map((f) => f.form_id)).toEqual(["B", "A"]);
			expect(result.addedFormId).toBe("B");
		});

		it.skipIf(!conversionEnabled)("turns a removed main form into a subform field in the list, and shows the field", () => {
			const result = applyDrop(removeForm(sample(), "B"), { kind: "removedForm", formId: "B" }, { kind: "fieldList", formId: "A" });

			const created = activeFields(findForm(result.template, "A")!).at(-1)!;
			expect(created.child_forms.map((f) => f.form_id)).toEqual(["B"]);
			expect(result.addedFieldId).toBe(created.field_id);
			expect(result.addedToFormId).toBe("A");
			expect(result.showFormId).toBe("A");
			expect(result.template.forms.map((f) => f.form_id)).toEqual(["A"]);
		});

		it.skipIf(!conversionEnabled)("puts the new subform field before the field it is dropped on", () => {
			const result = applyDrop(removeForm(sample(), "B"), { kind: "removedForm", formId: "B" }, { kind: "field", fieldId: "a2", formId: "A" });

			expect(activeFields(findForm(result.template, "A")!).map((f) => f.field_label)).toEqual(["a1", "B", "a2", "s1"]);
		});

		it("leaves the template as it is when the drop is not accepted", () => {
			const template = removeField(sample(), "a1");

			expect(applyDrop(template, { kind: "removedField", fieldId: "a1" }, { kind: "formGap", index: 0 }).template).toBe(template);
		});
	});
});
