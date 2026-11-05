import { describe, expect, it } from "vitest";
import { newEnumOption, newField, newForm } from "../../../../../../src/plugins/process-builder/model/createTemplate";
import {
	addEnumOption,
	addMainForm,
	discardField,
	discardForm,
	formToField,
	fieldToForm,
	insertMainForm,
	insertField,
	moveField,
	removeField,
	removeForm,
	renameEnumOption,
	renameMainForm,
	renameTemplate,
	restoreField,
	restoreForm,
	setBoolPreset,
	setChildLabelFields,
	setEnumOptionActive,
	setFieldLabel,
	setFieldOption,
	setMaxDate,
} from "../../../../../../src/plugins/process-builder/model/edit";
import { activeEnumOptions, activeFields, activeForms, findField, findForm } from "../../../../../../src/plugins/process-builder/model/query";
import type { FieldOptionType } from "../../../../../../src/plugins/process-manager";
import { field, form, sample } from "./fixture";

const ids = (items: { field_id: string }[]) => items.map((i) => i.field_id);

function optionOn(template: ReturnType<typeof sample>, fieldId: string, kind: FieldOptionType) {
	return findField(template, fieldId)!.field_options.some((o) => o.option === kind && o.active);
}

describe("every change returns a new template", () => {
	it("leaves the input untouched", () => {
		const template = sample();
		const snapshot = structuredClone(template);

		renameTemplate(template, "X");
		insertField(template, "A", newField("str", "n"));
		removeField(template, "a1");
		moveField(template, "a1", "B");

		expect(template).toEqual(snapshot);
	});
});

describe("renameTemplate", () => {
	it("sets the name", () => {
		expect(renameTemplate(sample(), "Neu").process_name).toBe("Neu");
	});
});

describe("main forms", () => {
	it("adds a form at the end of the main forms", () => {
		const added = newForm("C");

		const result = addMainForm(sample(), added);

		expect(activeForms(result.forms).map((f) => f.form_id)).toEqual(["A", "B", added.form_id]);
		expect(findForm(result, added.form_id)!.form_position).toBeGreaterThan(1);
	});

	it("inserts a main form at an index among the active main forms", () => {
		const added = newForm("C");

		const result = insertMainForm(sample(), added, 1);

		expect(activeForms(result.forms).map((f) => f.form_id)).toEqual(["A", added.form_id, "B"]);
	});

	it("inserts a main form in front of all others at index 0 and behind all at the end or without index", () => {
		const first = newForm("C");
		const last = newForm("D");

		expect(activeForms(insertMainForm(sample(), first, 0).forms).map((f) => f.form_id)).toEqual([first.form_id, "A", "B"]);
		expect(activeForms(insertMainForm(sample(), last, 2).forms).map((f) => f.form_id)).toEqual(["A", "B", last.form_id]);
		expect(activeForms(insertMainForm(sample(), last).forms).map((f) => f.form_id)).toEqual(["A", "B", last.form_id]);
		expect(activeForms(insertMainForm(sample(), last, 99).forms).map((f) => f.form_id)).toEqual(["A", "B", last.form_id]);
	});

	it("counts only active main forms for the index", () => {
		const added = newForm("C");
		const template = removeForm(sample(), "A");

		const result = insertMainForm(template, added, 1);

		expect(activeForms(result.forms).map((f) => f.form_id)).toEqual(["B", added.form_id]);
		expect(findForm(result, "A")!.active).toBe(false);
	});

	it("renames a main form", () => {
		expect(findForm(renameMainForm(sample(), "A", "Anamnese"), "A")!.form_label).toBe("Anamnese");
	});

	it("does not rename a subform: its label is the label of its field", () => {
		expect(() => renameMainForm(sample(), "S1", "x")).toThrow("not a main form");
	});

	it("removes a form by deactivating it and keeps its fields; restoring brings it back to its place", () => {
		const removed = removeForm(sample(), "A");

		expect(findForm(removed, "A")!.active).toBe(false);
		expect(findForm(removed, "A")!.form_fields).toHaveLength(3);
		expect(activeForms(removed.forms).map((f) => f.form_id)).toEqual(["B"]);

		const restored = restoreForm(removed, "A");
		expect(activeForms(restored.forms).map((f) => f.form_id)).toEqual(["A", "B"]);
	});

	it("refuses to remove a subform directly", () => {
		expect(() => removeForm(sample(), "S1")).toThrow("not a main form");
	});
});

describe("insertField", () => {
	it("inserts at an index among the active fields", () => {
		const added = newField("str", "neu");

		const result = insertField(sample(), "A", added, 1);

		expect(ids(activeFields(findForm(result, "A")!))).toEqual(["a1", added.field_id, "a2", "s1"]);
	});

	it("appends without an index and clamps a big one", () => {
		const first = newField("str", "x");
		const second = newField("str", "y");

		const result = insertField(insertField(sample(), "B", first), "B", second, 99);

		expect(ids(activeFields(findForm(result, "B")!))).toEqual(["b1", first.field_id, second.field_id]);
	});

	it("inserts at the start with index 0", () => {
		const added = newField("str", "x");

		expect(ids(activeFields(findForm(insertField(sample(), "B", added, 0), "B")!))).toEqual([added.field_id, "b1"]);
	});

	it("works in a subform at any depth", () => {
		const added = newField("integer", "n");

		expect(ids(activeFields(findForm(insertField(sample(), "D1", added), "D1")!))).toEqual(["y1", added.field_id]);
	});

	it("keeps the place of inactive fields", () => {
		const template = sample();
		const base = removeField(template, "a2");
		const added = newField("str", "x");

		const result = insertField(base, "A", added, 1);

		expect(ids(activeFields(findForm(result, "A")!))).toEqual(["a1", added.field_id, "s1"]);
		expect(findField(result, "a2")!.field_order).toBe(1);
	});

	it("gives every field of a form its own order", () => {
		const result = insertField(insertField(sample(), "A", newField("str", "x"), 0), "A", newField("str", "y"), 2);
		const orders = findForm(result, "A")!.form_fields.map((f) => f.field_order);

		expect(new Set(orders).size).toBe(orders.length);
	});

	it("throws for an unknown form", () => {
		expect(() => insertField(sample(), "nope", newField("str"))).toThrow("unknown form");
	});
});

describe("setFieldLabel", () => {
	it("sets the label of a field", () => {
		expect(findField(setFieldLabel(sample(), "a1", "Alter"), "a1")!.field_label).toBe("Alter");
	});

	it("sets the label of the subform of a subform field as well", () => {
		const result = setFieldLabel(sample(), "s1", "Medikation");

		expect(findField(result, "s1")!.field_label).toBe("Medikation");
		expect(findForm(result, "S1")!.form_label).toBe("Medikation");
	});
});

describe("field settings", () => {
	it("switches an option on and off, creating it on first use", () => {
		const on = setFieldOption(sample(), "a1", "required_field", true);
		expect(optionOn(on, "a1", "required_field")).toBe(true);

		const off = setFieldOption(on, "a1", "required_field", false);
		expect(optionOn(off, "a1", "required_field")).toBe(false);
		expect(findField(off, "a1")!.field_options).toHaveLength(1);

		const again = setFieldOption(off, "a1", "required_field", true);
		expect(optionOn(again, "a1", "required_field")).toBe(true);
		expect(findField(again, "a1")!.field_options).toHaveLength(1);
	});

	it("does not create an option when it is switched off", () => {
		expect(findField(setFieldOption(sample(), "a1", "unique_fieldvalue", false), "a1")!.field_options).toEqual([]);
	});

	it.each([
		["yes", true, false],
		["no", false, true],
		["none", false, false],
	] as const)("sets the bool preset %s", (preset, yes, no) => {
		const result = setBoolPreset(setBoolPreset(sample(), "a1", "yes"), "a1", preset);

		expect(optionOn(result, "a1", "bool_preset_true")).toBe(yes);
		expect(optionOn(result, "a1", "bool_preset_false")).toBe(no);
	});

	it("sets the maximum date to a date, to today, or removes it", () => {
		const withDate = setMaxDate(sample(), "a1", "2030-01-01");
		expect(findField(withDate, "a1")!.restriction_dateField_min_date).toBe("2030-01-01");

		expect(findField(setMaxDate(withDate, "a1", "today"), "a1")!.restriction_dateField_min_date).toBe("today");
		expect(findField(setMaxDate(withDate, "a1", undefined), "a1")!.restriction_dateField_min_date).toBeUndefined();
	});

	it("sets which fields of the subform form the label of an entry, in the order given", () => {
		const result = setChildLabelFields(sample(), "s1", ["x1", "d1"]);
		const option = findField(result, "s1")!.field_options.find((o) => o.option === "child_formvalue_label")!;

		expect(option.active).toBe(true);
		expect(option.value).toEqual({ active: ["x1", "d1"], inactive: [] });
	});

	it("moves a field that is no longer chosen to the inactive values, and back when it is chosen again", () => {
		const both = setChildLabelFields(sample(), "s1", ["x1", "d1"]);

		const one = setChildLabelFields(both, "s1", ["x1"]);
		expect(findField(one, "s1")!.field_options[0]!.value).toEqual({ active: ["x1"], inactive: ["d1"] });

		const again = setChildLabelFields(one, "s1", ["d1"]);
		expect(findField(again, "s1")!.field_options[0]!.value).toEqual({ active: ["d1"], inactive: ["x1"] });
	});

	it("switches the label option off for an empty choice and keeps the fields as inactive values", () => {
		const result = setChildLabelFields(setChildLabelFields(sample(), "s1", ["x1"]), "s1", []);

		expect(optionOn(result, "s1", "child_formvalue_label")).toBe(false);
		expect(findField(result, "s1")!.field_options[0]!.value).toEqual({ active: [], inactive: ["x1"] });
	});

	it("does not create the label option for an empty choice", () => {
		expect(findField(setChildLabelFields(sample(), "s1", []), "s1")!.field_options).toEqual([]);
	});
});

describe("enum options", () => {
	function withEnum() {
		const template = sample();
		const a = newEnumOption("a");
		const b = newEnumOption("b");
		const base = { ...findField(template, "a1")!, field_type: "enum" as const };
		const prepared = { ...template, forms: template.forms.map((f) => (f.form_id === "A" ? { ...f, form_fields: [base, ...f.form_fields.slice(1)] } : f)) };
		return { template: addEnumOption(addEnumOption(prepared, "a1", a), "a1", b), a, b };
	}

	it("adds options at the end", () => {
		const { template, a, b } = withEnum();

		expect(activeEnumOptions(findField(template, "a1")!).map((o) => o.id)).toEqual([a.id, b.id]);
	});

	it("renames an option", () => {
		const { template, a } = withEnum();

		expect(findField(renameEnumOption(template, "a1", a.id, "A!"), "a1")!.enum_options.find((o) => o.id === a.id)!.option).toBe("A!");
	});

	it("deactivates and activates an option, never deletes", () => {
		const { template, a, b } = withEnum();

		const off = setEnumOptionActive(template, "a1", a.id, false);
		expect(activeEnumOptions(findField(off, "a1")!).map((o) => o.id)).toEqual([b.id]);
		expect(findField(off, "a1")!.enum_options).toHaveLength(2);

		expect(activeEnumOptions(findField(setEnumOptionActive(off, "a1", a.id, true), "a1")!).map((o) => o.id)).toEqual([a.id, b.id]);
	});

	it("throws for an unknown option", () => {
		const { template } = withEnum();

		expect(() => renameEnumOption(template, "a1", "nope", "x")).toThrow("unknown option");
	});
});

describe("removeField and restoreField", () => {
	it("deactivates a field and brings it back to its place", () => {
		const removed = removeField(sample(), "a1");
		expect(findField(removed, "a1")!.active).toBe(false);
		expect(ids(activeFields(findForm(removed, "A")!))).toEqual(["a2", "s1"]);

		expect(ids(activeFields(findForm(restoreField(removed, "a1"), "A")!))).toEqual(["a1", "a2", "s1"]);
	});

	it("takes the subform of a subform field along, in both directions", () => {
		const removed = removeField(sample(), "s1");
		expect(findForm(removed, "S1")!.active).toBe(false);
		expect(findForm(removed, "S1")!.form_fields).toHaveLength(2);

		const restored = restoreField(removed, "s1");
		expect(findForm(restored, "S1")!.active).toBe(true);
	});
});

describe("moveField", () => {
	it("moves a field to the end of another form", () => {
		const result = moveField(sample(), "a1", "B");

		expect(ids(activeFields(findForm(result, "A")!))).toEqual(["a2", "s1"]);
		expect(ids(activeFields(findForm(result, "B")!))).toEqual(["b1", "a1"]);
	});

	it("moves a field into a subform", () => {
		expect(ids(activeFields(findForm(moveField(sample(), "b1", "D1"), "D1")!))).toEqual(["y1", "b1"]);
	});

	it("takes the subform of a subform field along", () => {
		const result = moveField(sample(), "s1", "B");

		expect(ids(activeFields(findForm(result, "B")!))).toEqual(["b1", "s1"]);
		expect(findForm(result, "D1")).toBeDefined();
		expect(findField(result, "s1")!.child_forms[0]!.form_id).toBe("S1");
	});

	it("reactivates a field that was removed", () => {
		const result = moveField(removeField(sample(), "a1"), "a1", "B");

		expect(findField(result, "a1")!.active).toBe(true);
		expect(ids(activeFields(findForm(result, "B")!))).toEqual(["b1", "a1"]);
	});

	it("reactivates the subform of a removed subform field", () => {
		const result = moveField(removeField(sample(), "s1"), "s1", "B");

		expect(findForm(result, "S1")!.active).toBe(true);
	});

	it.each([
		["into its own subform", "s1", "S1"],
		["below its own subform", "s1", "D1"],
	])("refuses to move a subform field %s", (_name, fieldId, target) => {
		expect(() => moveField(sample(), fieldId, target)).toThrow("inside itself");
	});

	it("refuses an inactive target", () => {
		expect(() => moveField(removeForm(sample(), "B"), "a1", "B")).toThrow("not active");
	});

	it("returns the template unchanged when the target is the form it is in", () => {
		const template = sample();

		expect(moveField(template, "a1", "A")).toBe(template);
	});

	it("throws for unknown ids", () => {
		expect(() => moveField(sample(), "nope", "B")).toThrow("unknown field");
		expect(() => moveField(sample(), "a1", "nope")).toThrow("unknown form");
	});
});

describe("ids stay stable", () => {
	it("does not change the ids of untouched elements", () => {
		const result = insertField(sample(), "A", newField("str"));

		expect(findField(result, "a2")).toEqual(field("a2", "a2", 1));
		expect(findForm(result, "B")).toEqual(form("B", "B", 1, [field("b1", "b1", 0)]));
	});
});

describe("moveField to a place", () => {
	it("puts the field at the index among the active fields of the target", () => {
		const result = moveField(sample(), "b1", "A", 1);

		expect(ids(activeFields(findForm(result, "A")!))).toEqual(["a1", "b1", "a2", "s1"]);
	});

	it("restores a removed field of its own form at the index", () => {
		const result = moveField(removeField(sample(), "a2"), "a2", "A", 0);

		expect(ids(activeFields(findForm(result, "A")!))).toEqual(["a2", "a1", "s1"]);
	});

	it("restores a removed field of its own form at the end without an index", () => {
		const result = moveField(removeField(sample(), "a1"), "a1", "A");

		expect(ids(activeFields(findForm(result, "A")!))).toEqual(["a2", "s1", "a1"]);
	});

	it("moves the field of a removed main form into another form and keeps it active", () => {
		const result = moveField(removeForm(sample(), "A"), "a1", "B");

		expect(findField(result, "a1")!.active).toBe(true);
		expect(ids(activeFields(findForm(result, "B")!))).toEqual(["b1", "a1"]);
		expect(findForm(result, "A")!.active).toBe(false);
	});
});

describe("discardField and discardForm", () => {
	it("deletes a field for good", () => {
		const result = discardField(sample(), "a1");

		expect(findField(result, "a1")).toBeUndefined();
		expect(ids(findForm(result, "A")!.form_fields)).toEqual(["a2", "s1"]);
	});

	it("deletes a subform field together with its subform", () => {
		const result = discardField(sample(), "s1");

		expect(findField(result, "s1")).toBeUndefined();
		expect(findForm(result, "S1")).toBeUndefined();
		expect(findField(result, "x1")).toBeUndefined();
	});

	it("deletes a main form with its fields", () => {
		const result = discardForm(sample(), "A");

		expect(findForm(result, "A")).toBeUndefined();
		expect(findField(result, "a1")).toBeUndefined();
		expect(findForm(result, "B")).toBeDefined();
	});

	it("rejects an unknown id and a subform", () => {
		expect(() => discardField(sample(), "nope")).toThrow("unknown field");
		expect(() => discardForm(sample(), "nope")).toThrow("unknown form");
		expect(() => discardForm(sample(), "S1")).toThrow("not a main form");
	});
});

describe("formToField", () => {
	it("turns a removed main form into a subform field of the target, with its ids", () => {
		const result = formToField(removeForm(sample(), "B"), "B", "A");

		expect(result.forms.map((item) => item.form_id)).toEqual(["A"]);
		const created = activeFields(findForm(result, "A")!).at(-1)!;
		expect(created.field_type).toBe("form");
		expect(created.field_label).toBe("B");
		expect(created.active).toBe(true);
		expect(created.child_forms.map((item) => item.form_id)).toEqual(["B"]);
		expect(findForm(result, "B")!.active).toBe(true);
		expect(ids(findForm(result, "B")!.form_fields)).toEqual(["b1"]);
	});

	it("creates a new field id and never reuses an id of the template", () => {
		const result = formToField(removeForm(sample(), "B"), "B", "A");
		const created = activeFields(findForm(result, "A")!).at(-1)!;

		expect(["a1", "a2", "s1", "b1", "x1", "d1", "y1"]).not.toContain(created.field_id);
	});

	it("puts the new field at the index", () => {
		const result = formToField(removeForm(sample(), "B"), "B", "A", 1);

		expect(activeFields(findForm(result, "A")!).map((item) => item.field_label)).toEqual(["a1", "B", "a2", "s1"]);
	});

	it("can put the form into a subform", () => {
		const result = formToField(removeForm(sample(), "B"), "B", "S1");

		expect(activeFields(findForm(result, "S1")!).map((item) => item.field_label)).toEqual(["x1", "d1", "B"]);
	});

	it("rejects a target that is the form itself or lies below it, and a target that is not active", () => {
		expect(() => formToField(sample(), "A", "A")).toThrow("inside itself");
		expect(() => formToField(sample(), "A", "D1")).toThrow("inside itself");
		expect(() => formToField(removeForm(sample(), "A"), "B", "A")).toThrow("not active");
	});

	it("rejects a subform and an unknown form", () => {
		expect(() => formToField(sample(), "S1", "B")).toThrow("not a main form");
		expect(() => formToField(sample(), "nope", "B")).toThrow("unknown form");
	});

	it("leaves the input untouched", () => {
		const template = removeForm(sample(), "B");
		const snapshot = structuredClone(template);

		formToField(template, "B", "A");

		expect(template).toEqual(snapshot);
	});
});

describe("fieldToForm", () => {
	const single = () => setFieldOption(sample(), "s1", "single_child_formvalue", true);

	it("turns a subform field with a single entry into a main form with the same ids", () => {
		const result = fieldToForm(removeField(single(), "s1"), "s1");

		const created = findForm(result, "S1")!;
		expect(result.forms.map((item) => item.form_id)).toContain("S1");
		expect(created.active).toBe(true);
		expect(created.form_label).toBe("s1");
		expect(ids(created.form_fields)).toEqual(["x1", "d1"]);
		expect(findForm(result, "D1")!.form_fields.map((item) => item.field_id)).toEqual(["y1"]);
	});

	it("leaves the field behind in its form, inactive and without a subform", () => {
		const result = fieldToForm(removeField(single(), "s1"), "s1");

		const remainder = findField(result, "s1")!;
		expect(remainder.active).toBe(false);
		expect(remainder.child_forms).toEqual([]);
		expect(remainder.child_form_id).toBeUndefined();
		expect(ids(findForm(result, "A")!.form_fields)).toContain("s1");
	});

	it("puts the main form at the index among the active main forms", () => {
		const result = fieldToForm(removeField(single(), "s1"), "s1", 1);

		expect(activeForms(result.forms).map((item) => item.form_id)).toEqual(["A", "S1", "B"]);
	});

	it("puts the main form last without an index", () => {
		const result = fieldToForm(removeField(single(), "s1"), "s1");

		expect(activeForms(result.forms).map((item) => item.form_id)).toEqual(["A", "B", "S1"]);
	});

	it("works for an active field too", () => {
		const result = fieldToForm(single(), "s1");

		expect(findForm(result, "S1")!.active).toBe(true);
		expect(activeFields(findForm(result, "A")!).map((item) => item.field_id)).toEqual(["a1", "a2"]);
	});

	it("rejects a field that is no subform field, one without the single entry option, and an unknown field", () => {
		expect(() => fieldToForm(sample(), "a1")).toThrow("not a subform field");
		expect(() => fieldToForm(sample(), "s1")).toThrow("single entry");
		expect(() => fieldToForm(sample(), "nope")).toThrow("unknown field");
	});

	it("is the way back of formToField: the form is where it was, the new field remains inactive", () => {
		const there = formToField(removeForm(sample(), "B"), "B", "A");
		const created = activeFields(findForm(there, "A")!).at(-1)!;
		const back = fieldToForm(setFieldOption(there, created.field_id, "single_child_formvalue", true), created.field_id);

		expect(activeForms(back.forms).map((item) => item.form_id)).toEqual(["A", "B"]);
		expect(ids(findForm(back, "B")!.form_fields)).toEqual(["b1"]);
	});
});
