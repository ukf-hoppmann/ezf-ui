import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { processBuilderTestIds as ids } from "../../../../../src/plugins/process-builder";
import { keyboardDrag, mouseDrag, releaseMouse } from "../../../../helpers/dndActions";
import { restoreDndLayout, stubDndLayout } from "../../../../helpers/dndLayout";
import { editor, host, resetHost, startEditor } from "../../../../helpers/processBuilderHost";

const byId = (id: string) => screen.getByTestId(id);
const maybe = (id: string) => screen.queryByTestId(id);
const click = (id: string) => fireEvent.click(byId(id));
const input = (id: string) => byId(id) as HTMLInputElement;
const type = (id: string, value: string) => fireEvent.change(input(id), { target: { value } });
const idsIn = (container: HTMLElement, prefix: string) => [...container.querySelectorAll(`[data-testid^='${prefix}']`)].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);
const fieldRows = () => (maybe(ids.fieldList) ? idsIn(byId(ids.fieldList), "process-builder.field-row.") : []);
const treeItems = () => idsIn(byId(ids.tree), "process-builder.tree-item.");
const mark = (formId: string) => byId(ids.treeItem(formId)).getAttribute("data-drop-target");
const t1 = `${editor}?template=t1`;

type SavedField = { field_id: string; field_order: number; active: boolean; child_forms?: SavedForm[] };
type SavedForm = { form_id: string; form_position: number; form_fields: SavedField[] };
const saved = () => (host.saved.at(-1)!.body as { forms: SavedForm[] }[])[0]!.forms;
const idsOf = (fields: SavedField[]) =>
	fields
		.filter((field) => field.active)
		.sort((a, b) => a.field_order - b.field_order)
		.map((field) => field.field_id);

async function save() {
	const before = host.saved.length;
	click(ids.saveButton);
	await waitFor(() => expect(host.saved.length).toBe(before + 1));
}

/** The template `t1` (form f1 "Basis" with field a and the subform field s, whose subform c1 has the field m) plus a second main form; the rows of the tree are f1, c1, and the new one. */
async function openWithSecondForm() {
	await startEditor(t1);
	await screen.findByTestId(ids.fieldList);
	click(ids.addFormButton);
	await waitFor(() => expect(treeItems()).toHaveLength(3));
	type(ids.formLabelField, "Zweite");
	const second = treeItems()[2]!;
	click(ids.treeItem("f1"));
	await waitFor(() => expect(byId(ids.formEditor).getAttribute("data-form-id")).toBe("f1"));
	return second;
}

const rowOfTree = (index: number): [number, number] => [50, index * 40 + 20];

beforeEach(() => {
	resetHost();
	stubDndLayout();
});
afterEach(() => {
	cleanup();
	restoreDndLayout();
});

describe("moving a field onto a form of the tree", () => {
	it("moves a field to another main form with the mouse and keeps it there after saving", async () => {
		const second = await openWithSecondForm();

		await mouseDrag(byId(ids.dragHandle("a")), [[350, 20], [340, 30], rowOfTree(2)]);

		await waitFor(() => expect(fieldRows()).toEqual(["s"]));
		await save();
		expect(idsOf(saved().find((form) => form.form_id === second)!.form_fields)).toEqual(["a"]);
		expect(idsOf(saved().find((form) => form.form_id === "f1")!.form_fields)).toEqual(["s"]);
	});

	it("moves a field into a subform with the keyboard: left to the tree, down to the subform", async () => {
		await openWithSecondForm();

		await keyboardDrag(byId(ids.dragHandle("a")), ["ArrowLeft", "ArrowDown"]);

		await waitFor(() => expect(fieldRows()).toEqual(["s"]));
		click(ids.treeItem("c1"));
		await waitFor(() => expect(fieldRows()).toEqual(["m", "a"]));
	});

	it("marks the form under the pointer while dragging, and for a moment after the drop", async () => {
		const second = await openWithSecondForm();
		const handle = byId(ids.dragHandle("a"));

		await mouseDrag(handle, [[350, 20], [340, 30], rowOfTree(2)], false);
		expect(mark(second)).toBe("over");
		expect(mark("f1")).toBeNull();
		await releaseMouse(rowOfTree(2));

		expect(mark(second)).toBe("dropped");
		await waitFor(() => expect(mark(second)).toBeNull(), { timeout: 3000 });
	});

	it("does not move a subform field into its own subform and does not mark it", async () => {
		await openWithSecondForm();
		const handle = byId(ids.dragHandle("s"));

		await mouseDrag(handle, [[350, 60], [340, 55], rowOfTree(1)], false);
		expect(mark("c1")).toBeNull();
		await releaseMouse(rowOfTree(1));

		expect(fieldRows()).toEqual(["a", "s"]);
	});

	it("does nothing when a field is dropped outside the tree and the list", async () => {
		await openWithSecondForm();

		await mouseDrag(byId(ids.dragHandle("a")), [
			[350, 20],
			[340, 30],
			[900, 600],
		]);

		expect(fieldRows()).toEqual(["a", "s"]);
	});

	it("moves a subform field with its subform onto another main form", async () => {
		const second = await openWithSecondForm();

		await keyboardDrag(byId(ids.dragHandle("c1")), ["ArrowDown"]);

		await waitFor(() => expect(fieldRows()).toEqual(["a"]));
		await save();
		const target = saved().find((form) => form.form_id === second)!;
		expect(idsOf(target.form_fields)).toEqual(["s"]);
		expect(target.form_fields[0]!.child_forms![0]!.form_id).toBe("c1");
	});

	it("refuses to save when the moved field has the same label as one in the target", async () => {
		const second = await openWithSecondForm();
		click(ids.treeItem(second));
		await waitFor(() => expect(byId(ids.formEditor).getAttribute("data-form-id")).toBe(second));
		click(ids.addFieldButton);
		fireEvent.click(await screen.findByTestId(ids.addFieldType("str")));
		await waitFor(() => expect(fieldRows()).toHaveLength(1));
		type(ids.fieldLabelField, "Alter");
		click(ids.treeItem("f1"));
		await waitFor(() => expect(fieldRows()).toEqual(["a", "s"]));

		await mouseDrag(byId(ids.dragHandle("a")), [[350, 20], [340, 30], rowOfTree(2)]);
		await waitFor(() => expect(fieldRows()).toEqual(["s"]));
		const before = host.saved.length;
		click(ids.saveButton);

		await waitFor(() => expect(byId(ids.treeItem(second)).getAttribute("data-problem")).toBe("true"));
		expect(host.saved.length).toBe(before);
	});
});
