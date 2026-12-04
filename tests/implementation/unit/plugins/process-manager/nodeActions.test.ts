import { describe, expect, it } from "vitest";
import { nodeActions } from "../../../../../src/plugins/process-manager/entries/nodeActions";
import type { FormNode, ProcessTree, SubformNode } from "../../../../../src/plugins/process-manager/tree/processTree";
import type { FieldOption } from "../../../../../src/plugins/process-manager/types";

const single: FieldOption = { id: "o-1", option: "single_child_formvalue", active: true };
const entry = (id: string, extra: Partial<FormNode> = {}): FormNode => ({ form_id: "f-child", form_value_id: id, parent_form_value_id: "v-main", form_label: id, active: true, ...extra });
const field = (id: string, entries: FormNode[], options: FieldOption[] = []): SubformNode => ({ field_id: id, field_label: `Feld ${id}`, field_type: "form", active: true, child_form_id: "f-child", field_options: options, child_forms: entries });
const main = (subforms: SubformNode[]): FormNode => ({ form_id: "f-main", form_value_id: "v-main", form_label: "Aufnahme", active: true, form_fields: subforms });
const treeOf = (...forms: FormNode[]): ProcessTree => ({ process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms });

describe("nodeActions", () => {
	it("offers no copy of a main form", () => {
		const node = main([field("a", [entry("v-1")])]);

		expect(nodeActions(treeOf(node), node)).toEqual({ key: "f-main", copy: "none" });
	});

	it("lets a saved entry be copied", () => {
		const child = entry("v-1");
		const node = main([field("a", [child])]);

		expect(nodeActions(treeOf(node), child)).toEqual({ key: "v-1", copy: "ready" });
	});

	it("does not offer copying an entry of a field with only one entry, because the copy would be a second one", () => {
		const child = entry("v-1");
		const node = main([field("a", [child], [single])]);

		expect(nodeActions(treeOf(node), child).copy).toBe("none");
	});

	it("shows copying greyed out for an entry that is not saved yet", () => {
		const fresh = entry("v-new", { provisional: true });
		const node = main([field("a", [fresh, entry("v-1")])]);

		expect(nodeActions(treeOf(node), fresh).copy).toBe("unsaved");
	});

	it("offers no copy at all while the process is read only, also not for a saved entry", () => {
		const child = entry("v-1");
		const node = main([field("a", [child])]);

		expect(nodeActions(treeOf(node), child, true)).toEqual({ key: "v-1", copy: "none" });
		expect(nodeActions(treeOf(node), child, false).copy).toBe("ready");
	});

	it("shows nothing about copying for the only, not yet saved entry of a field with only one entry", () => {
		const fresh = entry("v-new", { provisional: true });
		const node = main([field("a", [fresh], [single])]);

		expect(nodeActions(treeOf(node), fresh).copy).toBe("none");
	});
});
