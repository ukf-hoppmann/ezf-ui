import { describe, expect, it } from "vitest";
import { addMainForm, removeField, removeForm, reorderEnumOption, reorderField, reorderForm } from "../../../../../../src/plugins/process-builder/model/edit";
import { newForm } from "../../../../../../src/plugins/process-builder/model/createTemplate";
import { numberForSave } from "../../../../../../src/plugins/process-builder/model/order";
import { activeEnumOptions, activeFields, activeForms, findField, findForm } from "../../../../../../src/plugins/process-builder/model/query";
import { field, form, sample } from "./fixture";

const ids = (items: { field_id: string }[]) => items.map((i) => i.field_id);

describe("reorderField", () => {
	it("moves a field to an index among the active fields", () => {
		const result = reorderField(sample(), "a1", 2);

		expect(ids(activeFields(findForm(result, "A")!))).toEqual(["a2", "s1", "a1"]);
	});

	it("moves a field up", () => {
		expect(ids(activeFields(findForm(reorderField(sample(), "s1", 0), "A")!))).toEqual(["s1", "a1", "a2"]);
	});

	it("keeps inactive fields at their position", () => {
		const base = removeField(sample(), "a2");

		const result = reorderField(base, "a1", 1);

		expect(ids(activeFields(findForm(result, "A")!))).toEqual(["s1", "a1"]);
		expect(findField(result, "a2")!.field_order).toBe(1);
	});

	it("never uses -1 and keeps every order unique", () => {
		const result = reorderField(reorderField(sample(), "a1", 2), "s1", 0);
		const orders = findForm(result, "A")!.form_fields.map((f) => f.field_order);

		expect(orders.every((o) => o >= 0)).toBe(true);
		expect(new Set(orders).size).toBe(orders.length);
	});

	it("clamps the index", () => {
		expect(ids(activeFields(findForm(reorderField(sample(), "a1", 99), "A")!)).at(-1)).toBe("a1");
		expect(ids(activeFields(findForm(reorderField(sample(), "s1", -5), "A")!))[0]).toBe("s1");
	});
});

describe("reorderForm", () => {
	it("moves a main form", () => {
		expect(activeForms(reorderForm(sample(), "B", 0).forms).map((f) => f.form_id)).toEqual(["B", "A"]);
	});

	it("keeps a removed form at its position and restores the order", () => {
		const base = addMainForm(removeForm(sample(), "A"), newForm("C"));

		const result = reorderForm(base, "B", 1);

		expect(findForm(result, "A")!.form_position).toBe(0);
		expect(activeForms(result.forms)).toHaveLength(2);
	});
});

describe("reorderEnumOption", () => {
	it("moves an option", () => {
		const options = ["a", "b", "c"].map((id, position) => ({ id, option: id, position, active: true }));
		const template = { ...sample(), forms: [form("A", "A", 0, [field("e", "e", 0, { field_type: "enum", enum_options: options })])] };

		const result = reorderEnumOption(template, "e", "a", 2);

		expect(activeEnumOptions(findField(result, "e")!).map((o) => o.id)).toEqual(["b", "c", "a"]);
	});
});

describe("numberForSave", () => {
	it("numbers the active elements consecutively from 0", () => {
		const template = {
			process_id: "p",
			process_name: "P",
			forms: [form("A", "A", 4, [field("a1", "a1", 7), field("a2", "a2", 3)]), form("B", "B", 9)],
		};

		const result = numberForSave(template);

		expect(result.forms.map((f) => [f.form_id, f.form_position])).toEqual([["A", 0], ["B", 1]]);
		expect(result.forms[0]!.form_fields.map((f) => [f.field_id, f.field_order])).toEqual([["a2", 0], ["a1", 1]]);
	});

	it("lets inactive elements keep their position and never writes -1", () => {
		const template = removeField(removeForm(sample(), "A"), "b1");

		const result = numberForSave(template);

		expect(findForm(result, "A")!.form_position).toBe(0);
		expect(findField(result, "b1")!.field_order).toBe(0);
		expect(activeForms(result.forms).map((f) => f.form_position)).toEqual([0]);
	});

	it("numbers subforms and enum options too", () => {
		const options = [
			{ id: "o2", option: "2", position: 8, active: true },
			{ id: "o1", option: "1", position: 3, active: true },
		];
		const base = sample();
		const template = { ...base, forms: [form("A", "A", 0, [field("e", "e", 5, { field_type: "enum", enum_options: options })]), ...base.forms.slice(1)] };

		const result = numberForSave(template);

		expect(findField(result, "e")!.enum_options.map((o) => [o.id, o.position])).toEqual([["o1", 0], ["o2", 1]]);
		expect(findField(numberForSave(sample()), "x1")!.field_order).toBe(0);
		expect(findField(numberForSave(sample()), "d1")!.field_order).toBe(1);
	});

	it("does not change its input", () => {
		const template = sample();
		const snapshot = structuredClone(template);

		numberForSave(template);

		expect(template).toEqual(snapshot);
	});
});
