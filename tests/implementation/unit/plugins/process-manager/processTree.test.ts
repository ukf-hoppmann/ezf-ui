import { describe, expect, it } from "vitest";
import { findFormNode, type FormNode, type ProcessTree } from "../../../../../src/plugins/process-manager/processTree";

const node = (form_id: string, extra: Partial<FormNode> = {}): FormNode => ({ form_id, label: form_id, active: true, subforms: [], ...extra });

const deep = node("f-deep", { form_value_id: "v-deep", parent_form_value_id: "v-entry" });
const entry = node("f-child", {
	form_value_id: "v-entry",
	parent_form_value_id: "v-main",
	subforms: [{ field_id: "fld-2", label: "Tiefer", child_form_id: "f-child", options: [], entries: [deep] }],
});
const main = node("f-main", { form_value_id: "v-main", subforms: [{ field_id: "fld-1", label: "Vorerkrankungen", child_form_id: "f-child", options: [], entries: [entry] }] });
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
