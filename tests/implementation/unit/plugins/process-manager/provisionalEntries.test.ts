import { describe, expect, it } from "vitest";
import type { FormNode, ProcessTree, SubformNode } from "../../../../../src/plugins/process-manager/tree/processTree";
import { canAddEntry, copyOfEntryForm, subformFieldState, droppedEntries, findEntryOwner, newProvisionalCopy, newProvisionalEntry, withProvisionalEntries } from "../../../../../src/plugins/process-manager/form/provisionalEntries";
import type { FieldOption, FormField } from "../../../../../src/plugins/process-manager/types";
import { field, form } from "../../../../helpers/processManagerForms";

const single: FieldOption = { id: "o-1", option: "single_child_formvalue", active: true };
const node = (form_id: string, extra: Partial<FormNode> = {}): FormNode => ({ form_id, form_label: form_id, active: true, ...extra });
const subform = (entries: FormNode[] = [], options: FieldOption[] = []): SubformNode => ({ field_id: "fld-1", field_label: "Vorerkrankungen", field_type: "form", active: true, child_form_id: "f-child", field_options: options, child_forms: entries });
const saved = node("f-child", { form_value_id: "v-old", parent_form_value_id: "v-main", form_label: "Vorerkrankungen : 2026-10-12 14:03" });
const main = (sub: SubformNode = subform([saved])) => node("f-main", { form_value_id: "v-main", form_fields: [sub] });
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

describe("subformFieldState", () => {
	const formField = (extra: Partial<FormField> = {}): FormField => field("fld-1", "form", extra);
	const entries = [{ form_id: "f-child", form_name: null, form_label: "E", form_position: 0, active: true, created_at: "", form_value_id: "v-1" }];

	it("counts 0 when child_forms is missing, null, or empty", () => {
		expect(subformFieldState(formField()).count).toBe(0);
		expect(subformFieldState(formField({ child_forms: null })).count).toBe(0);
		expect(subformFieldState(formField({ child_forms: [] })).count).toBe(0);
	});

	it("counts the entries of child_forms", () => {
		expect(subformFieldState(formField({ child_forms: [...entries, ...entries] })).count).toBe(2);
	});

	it("allows another entry in a field with several entries, with any count", () => {
		expect(subformFieldState(formField({ child_forms: entries })).canAdd).toBe(true);
		expect(subformFieldState(formField()).canAdd).toBe(true);
	});

	it("allows an entry in a single-entry field only when it has none", () => {
		const options = [single];
		expect(subformFieldState(formField({ field_options: options })).canAdd).toBe(true);
		expect(subformFieldState(formField({ field_options: options, child_forms: null })).canAdd).toBe(true);
		expect(subformFieldState(formField({ field_options: options, child_forms: [] })).canAdd).toBe(true);
		expect(subformFieldState(formField({ field_options: options, child_forms: entries })).canAdd).toBe(false);
	});

	it("ignores an inactive single-entry option", () => {
		expect(subformFieldState(formField({ field_options: [{ ...single, active: false }], child_forms: entries })).canAdd).toBe(true);
	});
});

describe("newProvisionalEntry", () => {
	it("describes an entry of the template form below the saved parent, with the given id and label", () => {
		const parent = main();
		expect(newProvisionalEntry({ parent, subform: parent.form_fields![0]!, formValueId: "v-new", label: "Vorerkrankungen neu" })).toEqual({
			parentKey: "f-main",
			fieldId: "fld-1",
			node: { form_id: "f-child", form_value_id: "v-new", parent_form_value_id: "v-main", form_label: "Vorerkrankungen neu", active: true, provisional: true },
		});
	});

	it("takes the key of an entry as the parent key when the parent is an entry itself", () => {
		const parent = node("f-child", { form_value_id: "v-old", parent_form_value_id: "v-main", form_fields: [subform()] });
		expect(newProvisionalEntry({ parent, subform: parent.form_fields![0]!, formValueId: "v-new", label: "x" }).parentKey).toBe("v-old");
	});
});

describe("withProvisionalEntries", () => {
	const entry = (parent: FormNode, id = "v-new") => newProvisionalEntry({ parent, subform: parent.form_fields![0]!, formValueId: id, label: "Vorerkrankungen neu" });

	it("hangs the provisional entry on top of the entries of its field and leaves the given tree unchanged", () => {
		const tree = treeOf(main());

		const merged = withProvisionalEntries(tree, [entry(tree.forms[0]!)]);

		expect(merged.forms[0]!.form_fields![0]!.child_forms!.map((e) => e.form_value_id)).toEqual(["v-new", "v-old"]);
		expect(merged.forms[0]!.form_fields![0]!.child_forms![0]!.provisional).toBe(true);
		expect(tree.forms[0]!.form_fields![0]!.child_forms!).toHaveLength(1);
	});

	it("hangs an entry below an entry at any depth", () => {
		const inner = node("f-child", { form_value_id: "v-old", parent_form_value_id: "v-main", form_fields: [subform()] });
		const tree = treeOf(main(subform([inner])));

		const merged = withProvisionalEntries(tree, [entry(inner)]);

		expect(merged.forms[0]!.form_fields![0]!.child_forms![0]!.form_fields![0]!.child_forms!.map((e) => e.form_value_id)).toEqual(["v-new"]);
	});

	it("does not hang an entry that the tree already has (it was saved and the tree reloaded)", () => {
		const tree = treeOf(main(subform([node("f-child", { form_value_id: "v-new", parent_form_value_id: "v-main", form_label: "Vorerkrankungen : 2026-10-23 09:00" }), saved])));
		const provisional = entry(main());

		const merged = withProvisionalEntries(tree, [provisional]);

		expect(merged.forms[0]!.form_fields![0]!.child_forms!.map((e) => e.form_label)).toEqual(["Vorerkrankungen : 2026-10-23 09:00", saved.form_label]);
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
		const waiting = newProvisionalEntry({ parent, subform: parent.form_fields![0]!, formValueId: "v-new", label: "x" });

		expect(droppedEntries(tree, [waiting])).toEqual([]);
	});

	it("names the entries the tree has by now, and those whose parent is gone", () => {
		const parent = main();
		const savedNow = newProvisionalEntry({ parent, subform: parent.form_fields![0]!, formValueId: "v-old", label: "x" });
		const orphan = { ...newProvisionalEntry({ parent, subform: parent.form_fields![0]!, formValueId: "v-new", label: "x" }), parentKey: "f-gone" };

		expect(droppedEntries(treeOf(parent), [savedNow, orphan]).map((e) => e.node.form_value_id)).toEqual(["v-old", "v-new"]);
	});
});

describe("copyOfEntryForm", () => {
	const original = {
		...form(field("desc", "str", { field_value: "Diabetes" }), field("sub", "form", { child_forms: [{ ...form(), form_value_id: "v-deep" }] })),
		form_id: "f-child",
		form_value_id: "v-old",
		parent_form_value_id: "v-main",
	};

	it("gives the form a new form_value_id, keeps the parent and the values", () => {
		const copy = copyOfEntryForm(original, "v-copy");

		expect(copy).toMatchObject({ form_id: "f-child", form_value_id: "v-copy", parent_form_value_id: "v-main" });
		expect(copy.form_fields![0]!.field_value).toBe("Diabetes");
	});

	it("empties the entries of its own subform fields", () => {
		expect(copyOfEntryForm(original, "v-copy").form_fields![1]!.child_forms).toEqual([]);
	});

	it("leaves the original unchanged", () => {
		copyOfEntryForm(original, "v-copy");

		expect(original.form_value_id).toBe("v-old");
		expect(original.form_fields![1]!.child_forms).toHaveLength(1);
	});
});

describe("findEntryOwner", () => {
	const deep = node("f-deep", { form_value_id: "v-deep", parent_form_value_id: "v-old" });
	const inner = node("f-child", { form_value_id: "v-old", parent_form_value_id: "v-main", form_fields: [subform([deep])] });
	const tree = treeOf(main(subform([inner])));

	it("finds the node and the subform field an entry belongs to, at any depth", () => {
		expect(findEntryOwner(tree, "v-old")).toMatchObject({ parent: { form_id: "f-main" }, subform: { field_id: "fld-1" } });
		expect(findEntryOwner(tree, "v-deep")?.parent).toBe(inner);
	});

	it("finds nothing for a main form or an unknown key", () => {
		expect(findEntryOwner(tree, "f-main")).toBeUndefined();
		expect(findEntryOwner(tree, "v-gone")).toBeUndefined();
	});
});

describe("newProvisionalCopy", () => {
	it("is a provisional entry of the same field that carries the copied form as its seed", () => {
		const parent = main();
		const source = { ...form(field("desc", "str", { field_value: "Diabetes" })), form_id: "f-child", form_value_id: "v-old", parent_form_value_id: "v-main" };

		const copy = newProvisionalCopy({ parent, subform: parent.form_fields![0]!, source, formValueId: "v-copy", label: "Vorerkrankungen neu" });

		expect(copy.node).toMatchObject({ form_id: "f-child", form_value_id: "v-copy", parent_form_value_id: "v-main", form_label: "Vorerkrankungen neu", provisional: true });
		expect(copy.parentKey).toBe("f-main");
		expect(copy.seed).toMatchObject({ form_value_id: "v-copy", parent_form_value_id: "v-main" });
		expect(copy.seed!.form_fields![0]!.field_value).toBe("Diabetes");
	});
});
