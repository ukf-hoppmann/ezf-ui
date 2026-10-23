import { describe, expect, it } from "vitest";
import { nodeActions } from "../../../../../src/plugins/process-manager/nodeActions";
import type { FormNode, ProcessTree, SubformNode } from "../../../../../src/plugins/process-manager/processTree";
import type { FieldOption } from "../../../../../src/plugins/process-manager/types";

const single: FieldOption = { id: "o-1", option: "single_child_formvalue", active: true };
const entry = (id: string, extra: Partial<FormNode> = {}): FormNode => ({ form_id: "f-child", form_value_id: id, parent_form_value_id: "v-main", label: id, active: true, subforms: [], ...extra });
const field = (id: string, entries: FormNode[], options: FieldOption[] = []): SubformNode => ({ field_id: id, label: `Feld ${id}`, child_form_id: "f-child", options, entries });
const main = (subforms: SubformNode[], extra: Partial<FormNode> = {}): FormNode => ({ form_id: "f-main", form_value_id: "v-main", label: "Aufnahme", active: true, subforms, ...extra });
const treeOf = (...forms: FormNode[]): ProcessTree => ({ process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms });

describe("nodeActions", () => {
	it("offers a new entry in each subform field of a saved main form, and no copy", () => {
		const node = main([field("a", []), field("b", [entry("v-1")])]);

		expect(nodeActions(treeOf(node), node)).toEqual({
			key: "f-main",
			copy: "none",
			add: [
				{ fieldId: "a", label: "Feld a" },
				{ fieldId: "b", label: "Feld b" },
			],
			addBlocked: false,
		});
	});

	it("offers nothing for a main form without subform fields", () => {
		const node = main([]);

		expect(nodeActions(treeOf(node), node)).toMatchObject({ copy: "none", add: [], addBlocked: false });
	});

	it("leaves out a field with only one entry that has it, and keeps one that has none yet", () => {
		const node = main([field("a", [entry("v-1")], [single]), field("b", [], [single])]);

		expect(nodeActions(treeOf(node), node).add).toEqual([{ fieldId: "b", label: "Feld b" }]);
	});

	it("blocks „+“ while the main form is not saved yet", () => {
		const node = main([field("a", [])], { form_value_id: undefined });

		expect(nodeActions(treeOf(node), node)).toMatchObject({ add: [{ fieldId: "a", label: "Feld a" }], addBlocked: true });
	});

	it("lets a saved entry be copied, and offers „+“ in its own subform fields", () => {
		const child = entry("v-1", { subforms: [field("deep", [])] });
		const node = main([field("a", [child])]);

		expect(nodeActions(treeOf(node), child)).toEqual({ key: "v-1", copy: "ready", add: [{ fieldId: "deep", label: "Feld deep" }], addBlocked: false });
	});

	it("does not offer copying an entry of a field with only one entry, because the copy would be a second one", () => {
		const child = entry("v-1");
		const node = main([field("a", [child], [single])]);

		expect(nodeActions(treeOf(node), child).copy).toBe("none");
	});

	it("shows copying greyed out for an entry that is not saved yet, and blocks „+“ below it", () => {
		const fresh = entry("v-new", { provisional: true, subforms: [field("deep", [])] });
		const node = main([field("a", [fresh, entry("v-1")])]);

		expect(nodeActions(treeOf(node), fresh)).toMatchObject({ copy: "unsaved", addBlocked: true });
	});

	it("shows nothing about copying for the only, not yet saved entry of a field with only one entry", () => {
		const fresh = entry("v-new", { provisional: true });
		const node = main([field("a", [fresh], [single])]);

		expect(nodeActions(treeOf(node), fresh).copy).toBe("none");
	});
});
