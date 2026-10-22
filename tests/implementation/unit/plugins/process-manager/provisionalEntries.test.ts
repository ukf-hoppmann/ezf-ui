import { describe, expect, it } from "vitest";
import type { FormNode, ProcessTree, SubformNode } from "../../../../../src/plugins/process-manager/processTree";
import { canAddEntry, droppedEntries, newProvisionalEntry, withProvisionalEntries } from "../../../../../src/plugins/process-manager/provisionalEntries";
import type { FieldOption } from "../../../../../src/plugins/process-manager/types";

const single: FieldOption = { id: "o-1", option: "single_child_formvalue", active: true };
const node = (form_id: string, extra: Partial<FormNode> = {}): FormNode => ({ form_id, label: form_id, active: true, subforms: [], ...extra });
const subform = (entries: FormNode[] = [], options: FieldOption[] = []): SubformNode => ({ field_id: "fld-1", label: "Vorerkrankungen", child_form_id: "f-child", options, entries });
const saved = node("f-child", { form_value_id: "v-old", parent_form_value_id: "v-main", label: "Vorerkrankungen : 2026-10-12 14:03" });
const main = (sub: SubformNode = subform([saved])) => node("f-main", { form_value_id: "v-main", subforms: [sub] });
const treeOf = (...forms: FormNode[]): ProcessTree => ({ process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms });

describe("canAddEntry", () => {
	it("allows an entry in a field with several entries", () => {
		expect(canAddEntry(subform([saved]))).toBe(true);
	});

	it("allows the first entry of a field with only one entry, but no second", () => {
		expect(canAddEntry(subform([], [single]))).toBe(true);
		expect(canAddEntry(subform([saved], [single]))).toBe(false);
	});

	it("ignores an inactive single-entry option", () => {
		expect(canAddEntry(subform([saved], [{ ...single, active: false }]))).toBe(true);
	});
});

describe("newProvisionalEntry", () => {
	it("describes an entry of the template form below the saved parent, with the given id and label", () => {
		const parent = main();
		expect(newProvisionalEntry({ parent, subform: parent.subforms[0]!, formValueId: "v-new", label: "Vorerkrankungen neu" })).toEqual({
			parentKey: "f-main",
			fieldId: "fld-1",
			node: { form_id: "f-child", form_value_id: "v-new", parent_form_value_id: "v-main", label: "Vorerkrankungen neu", active: true, subforms: [], provisional: true },
		});
	});

	it("takes the key of an entry as the parent key when the parent is an entry itself", () => {
		const parent = node("f-child", { form_value_id: "v-old", parent_form_value_id: "v-main", subforms: [subform()] });
		expect(newProvisionalEntry({ parent, subform: parent.subforms[0]!, formValueId: "v-new", label: "x" }).parentKey).toBe("v-old");
	});
});

describe("withProvisionalEntries", () => {
	const entry = (parent: FormNode, id = "v-new") => newProvisionalEntry({ parent, subform: parent.subforms[0]!, formValueId: id, label: "Vorerkrankungen neu" });

	it("hangs the provisional entry on top of the entries of its field and leaves the given tree unchanged", () => {
		const tree = treeOf(main());

		const merged = withProvisionalEntries(tree, [entry(tree.forms[0]!)]);

		expect(merged.forms[0]!.subforms[0]!.entries.map((e) => e.form_value_id)).toEqual(["v-new", "v-old"]);
		expect(merged.forms[0]!.subforms[0]!.entries[0]!.provisional).toBe(true);
		expect(tree.forms[0]!.subforms[0]!.entries).toHaveLength(1);
	});

	it("hangs an entry below an entry at any depth", () => {
		const inner = node("f-child", { form_value_id: "v-old", parent_form_value_id: "v-main", subforms: [subform()] });
		const tree = treeOf(main(subform([inner])));

		const merged = withProvisionalEntries(tree, [entry(inner)]);

		expect(merged.forms[0]!.subforms[0]!.entries[0]!.subforms[0]!.entries.map((e) => e.form_value_id)).toEqual(["v-new"]);
	});

	it("does not hang an entry that the tree already has (it was saved and the tree reloaded)", () => {
		const tree = treeOf(main(subform([node("f-child", { form_value_id: "v-new", parent_form_value_id: "v-main", label: "Vorerkrankungen : 2026-10-23 09:00" }), saved])));
		const provisional = entry(main());

		const merged = withProvisionalEntries(tree, [provisional]);

		expect(merged.forms[0]!.subforms[0]!.entries.map((e) => e.label)).toEqual(["Vorerkrankungen : 2026-10-23 09:00", saved.label]);
	});

	it("skips an entry whose parent or field is not in the tree", () => {
		const tree = treeOf(main());
		const stray = { ...entry(main()), parentKey: "f-gone" };
		const wrongField = { ...entry(main()), fieldId: "fld-gone" };

		expect(withProvisionalEntries(tree, [stray, wrongField])).toEqual(tree);
	});

	it("gives back the same tree when there is nothing to hang", () => {
		const tree = treeOf(main());
		expect(withProvisionalEntries(tree, [])).toBe(tree);
	});
});

describe("droppedEntries", () => {
	it("keeps entries that still wait to be saved", () => {
		const tree = treeOf(main());
		const parent = tree.forms[0]!;
		const waiting = newProvisionalEntry({ parent, subform: parent.subforms[0]!, formValueId: "v-new", label: "x" });

		expect(droppedEntries(tree, [waiting])).toEqual([]);
	});

	it("names the entries the tree has by now, and those whose parent is gone", () => {
		const parent = main();
		const savedNow = newProvisionalEntry({ parent, subform: parent.subforms[0]!, formValueId: "v-old", label: "x" });
		const orphan = { ...newProvisionalEntry({ parent, subform: parent.subforms[0]!, formValueId: "v-new", label: "x" }), parentKey: "f-gone" };

		expect(droppedEntries(treeOf(parent), [savedNow, orphan]).map((e) => e.node.form_value_id)).toEqual(["v-old", "v-new"]);
	});
});
