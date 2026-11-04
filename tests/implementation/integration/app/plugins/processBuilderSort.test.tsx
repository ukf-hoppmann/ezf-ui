import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { processBuilderTestIds as ids } from "../../../../../src/plugins/process-builder";
import { keyboardDrag, mouseDrag, settle } from "../../../../helpers/dndActions";
import { restoreDndLayout, stubDndLayout } from "../../../../helpers/dndLayout";
import { editor, host, resetHost, startEditor } from "../../../../helpers/processBuilderHost";

const byId = (id: string) => screen.getByTestId(id);
const maybe = (id: string) => screen.queryByTestId(id);
const click = (id: string) => fireEvent.click(byId(id));
const input = (id: string) => byId(id) as HTMLInputElement;
const type = (id: string, value: string) => fireEvent.change(input(id), { target: { value } });
const t1 = `${editor}?template=t1`;
const idsIn = (container: HTMLElement, prefix: string) => [...container.querySelectorAll(`[data-testid^='${prefix}']`)].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);
const fieldRows = () => (maybe(ids.fieldList) ? idsIn(byId(ids.fieldList), "process-builder.field-row.") : []);

const optionIds = () => idsIn(byId(ids.enumOptions), "process-builder.enum-option.");
const treeItems = () => idsIn(byId(ids.tree), "process-builder.tree-item.");

type SavedBody = {
	forms: { form_id: string; form_label: string; form_position: number; form_fields: { field_id: string; field_order: number; enum_options: { option: string; position: number }[] }[] }[];
}[];
const saved = () => (host.saved.at(-1)!.body as SavedBody)[0]!.forms;

async function save() {
	const before = host.saved.length;
	click(ids.saveButton);
	await waitFor(() => expect(host.saved.length).toBe(before + 1));
}

/** A new template with a named first form, so that it can be saved. */
async function startNew() {
	await startEditor(`${editor}?template=new`);
	await screen.findByTestId(ids.nameField);
	type(ids.nameField, "Neu");
	type(ids.formLabelField, "Basis");
}

async function addField(fieldType: string, label: string) {
	const before = new Set(fieldRows());
	click(ids.addFieldButton);
	fireEvent.click(await screen.findByTestId(ids.addFieldType(fieldType)));
	await waitFor(() => expect(fieldRows().length).toBe(before.size + 1));
	type(ids.fieldLabelField, label);
	return fieldRows().find((id) => !before.has(id))!;
}

async function addOptions(...texts: string[]) {
	for (const text of texts) {
		type(ids.enumNewOption, text);
		click(ids.enumAddButton);
		await waitFor(() => expect(input(ids.enumNewOption).value).toBe(""));
	}
}

const keyboardMove = (id: string, steps: number) => keyboardDrag(byId(ids.dragHandle(id)), Array<string>(Math.abs(steps)).fill(steps > 0 ? "ArrowDown" : "ArrowUp"));

/** Drags a handle with the mouse down or up by `rows` rows (each 40 high) in the column of the list. */
const mouseMove = (id: string, rows: number) =>
	mouseDrag(byId(ids.dragHandle(id)), [
		[350, 20],
		[350, 30],
		[350, 20 + rows * 40],
	]);

beforeEach(() => {
	resetHost();
	stubDndLayout();
});
afterEach(() => {
	cleanup();
	restoreDndLayout();
});

describe("sorting fields", () => {
	it("moves a field with the keyboard", async () => {
		await startEditor(t1);
		await screen.findByTestId(ids.fieldList);
		expect(fieldRows()).toEqual(["a", "s"]);

		await keyboardMove("a", 1);

		await waitFor(() => expect(fieldRows()).toEqual(["s", "a"]));
	});

	it("moves a field with the mouse", async () => {
		await startEditor(t1);
		await screen.findByTestId(ids.fieldList);

		await mouseMove("a", 1);

		await waitFor(() => expect(fieldRows()).toEqual(["s", "a"]));
	});

	it("does not move a field when the mouse only presses and releases the handle", async () => {
		await startEditor(t1);
		await screen.findByTestId(ids.fieldList);

		await mouseMove("a", 0);

		expect(fieldRows()).toEqual(["a", "s"]);
	});

	it("keeps the new order after saving", async () => {
		await startEditor(t1);
		await screen.findByTestId(ids.fieldList);

		await keyboardMove("s", -1);
		await waitFor(() => expect(fieldRows()).toEqual(["s", "a"]));
		await save();

		const fields = [...saved()[0]!.form_fields].sort((a, b) => a.field_order - b.field_order);
		expect(fields.map((field) => field.field_id)).toEqual(["s", "a"]);
		expect(fields.map((field) => field.field_order)).toEqual([0, 1]);
	});

	it("puts the field back when the drag is cancelled with Escape", async () => {
		await startEditor(t1);
		await screen.findByTestId(ids.fieldList);
		const handle = byId(ids.dragHandle("a"));
		handle.focus();

		fireEvent.keyDown(handle, { code: "Enter", key: "Enter" });
		await settle();
		fireEvent.keyDown(document, { code: "ArrowDown", key: "ArrowDown" });
		await settle();
		fireEvent.keyDown(document, { code: "Escape", key: "Escape" });

		await waitFor(() => expect(byId(ids.fieldList)).toBeTruthy());
		expect(fieldRows()).toEqual(["a", "s"]);
	});

	it("gives the handle a name for assistive technology", async () => {
		await startEditor(t1);
		await screen.findByTestId(ids.fieldList);

		expect(byId(ids.dragHandle("a")).getAttribute("aria-label")).toBe("Zum Umsortieren ziehen");
	});
});

describe("sorting choices", () => {
	it("moves an active choice among the active ones and leaves the inactive one in its place", async () => {
		await startNew();
		await addField("enum", "Wahl");
		await addOptions("eins", "zwei", "drei", "vier");
		const [one, two, three, four] = optionIds();
		click(ids.enumOptionToggle(three!));
		expect(maybe(ids.dragHandle(three!))).toBeNull();

		await keyboardMove(four!, -2);

		await waitFor(() => expect(optionIds()).toEqual([four, one, three, two]));
		await save();
		const options = saved()[0]!.form_fields[0]!.enum_options;
		expect(
			options
				.filter((option) => option.option !== "drei")
				.sort((a, b) => a.position - b.position)
				.map((option) => option.option),
		).toEqual(["vier", "eins", "zwei"]);
	});
});

describe("sorting forms", () => {
	it("moves a main form in the tree with the keyboard and keeps the order after saving", async () => {
		await startNew();
		click(ids.addFormButton);
		await waitFor(() => expect(treeItems().length).toBe(2));
		const [first, second] = treeItems();
		type(ids.formLabelField, "Zweite");

		await keyboardMove(second!, -1);

		await waitFor(() => expect(treeItems()).toEqual([second, first]));
		await save();
		expect(
			saved()
				.map((form) => [form.form_id, form.form_position])
				.sort((a, b) => Number(a[1]) - Number(b[1])),
		).toEqual([
			[second, 0],
			[first, 1],
		]);
	});

	it("gives a subform a handle to move it, but does not sort it", async () => {
		await startEditor(t1);
		await screen.findByTestId(ids.fieldList);

		expect(maybe(ids.dragHandle("f1"))).not.toBeNull();
		expect(treeItems()).toContain("c1");
		expect(byId(ids.dragHandle("c1")).getAttribute("aria-label")).toBe("Zum Verschieben in ein anderes Formular ziehen");
	});
});
