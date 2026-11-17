import { describe, expect, it } from "vitest";
import { activeTree, entriesOf, findFormNode, type FormNode, type ProcessTree } from "../../../../../src/plugins/process-manager/tree/processTree";

const node = (form_id: string, extra: Partial<FormNode> = {}): FormNode => ({ form_id, form_label: form_id, active: true, ...extra });

const deep = node("f-deep", { form_value_id: "v-deep", parent_form_value_id: "v-entry" });
const entry = node("f-child", {
	form_value_id: "v-entry",
	parent_form_value_id: "v-main",
	form_fields: [{ field_id: "fld-2", field_label: "Tiefer", field_type: "form", active: true, child_form_id: "f-child", field_options: [], child_forms: [deep] }],
});
const main = node("f-main", { form_value_id: "v-main", form_fields: [{ field_id: "fld-1", field_label: "Vorerkrankungen", field_type: "form", active: true, child_form_id: "f-child", field_options: [], child_forms: [entry] }] });
const empty = node("f-empty");
const tree: ProcessTree = { process_id: "t-1", process_value_id: "p-1", process_name: "Aufnahme", current_step: 1, forms: [main, empty] };

describe("findFormNode", () => {
	it("finds a main form by its form_id, also one that is not saved yet", () => {
		expect(findFormNode(tree, "f-main")).toBe(main);
		expect(findFormNode(tree, "f-empty")).toBe(empty);
	});

	it("finds a subform entry by its form_value_id, at any depth", () => {
		expect(findFormNode(tree, "v-entry")).toBe(entry);
		expect(findFormNode(tree, "v-deep")).toBe(deep);
	});

	it("does not find a subform entry by its form_id, nor a main form by its form_value_id", () => {
		expect(findFormNode(tree, "f-child")).toBeUndefined();
		expect(findFormNode(tree, "v-main")).toBeUndefined();
	});

	it("finds nothing for an unknown key or in an empty tree", () => {
		expect(findFormNode(tree, "nope")).toBeUndefined();
		expect(findFormNode({ ...tree, forms: [] }, "f-main")).toBeUndefined();
	});
});

describe("entriesOf", () => {
	it("gives the entries of a subform field, none when the backend sends none", () => {
		const field = { field_id: "f", field_label: "F", field_type: "form" as const, active: true };
		expect(entriesOf(field)).toEqual([]);
		expect(entriesOf({ ...field, child_forms: [deep] })).toEqual([deep]);
	});
});

describe("activeTree", () => {
	it("drops inactive forms, fields, and entries at any depth and leaves the tree unchanged", () => {
		const off = node("f-off", { active: false });
		const field = (id: string, extra: Partial<NonNullable<FormNode["form_fields"]>[number]> = {}) => ({ field_id: id, field_label: id, field_type: "form" as const, active: true, ...extra });
		const inner = node("f-inner", { form_value_id: "v-i", parent_form_value_id: "v-m", form_fields: [field("deep", { child_forms: [deep, off] })] });
		const full: ProcessTree = { ...tree, forms: [node("f-main", { form_value_id: "v-m", form_fields: [field("a", { child_forms: [inner, off] }), field("b", { active: false })] }), off] };

		const result = activeTree(full);

		expect(result.forms.map((form) => form.form_id)).toEqual(["f-main"]);
		expect(result.forms[0]!.form_fields!.map((f) => f.field_id)).toEqual(["a"]);
		const entries = entriesOf(result.forms[0]!.form_fields![0]!);
		expect(entries.map((e) => e.form_id)).toEqual(["f-inner"]);
		expect(entriesOf(entries[0]!.form_fields![0]!).map((e) => e.form_id)).toEqual(["f-deep"]);
		expect(full.forms).toHaveLength(2);
	});

	it("keeps a form without form_fields as it is", () => {
		expect(activeTree(tree).forms[1]).toBe(empty);
	});
});
