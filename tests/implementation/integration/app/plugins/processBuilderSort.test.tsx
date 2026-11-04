import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { processBuilderTestIds as ids } from "../../../../../src/plugins/process-builder";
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

// jsdom has no layout: every element gets a box by its place among its siblings, so that the keyboard finds the neighbour below or above.
const realRect = Element.prototype.getBoundingClientRect;
function stubLayout() {
	Element.prototype.getBoundingClientRect = function (this: Element) {
		const index = this.parentElement ? [...this.parentElement.children].indexOf(this) : 0;
		return { x: 0, y: index * 40, top: index * 40, bottom: index * 40 + 40, left: 0, right: 200, width: 200, height: 40, toJSON: () => ({}) } as DOMRect;
	};
}

/** Lets dnd-kit render after a key: the next key reads the state that the last one produced. */
const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 30))));

/** Picks the element up at its handle with Enter, moves it by `steps` with the arrow keys, and drops it with Enter. */
async function keyboardMove(id: string, steps: number) {
	const handle = byId(ids.dragHandle(id));
	handle.focus();
	fireEvent.keyDown(handle, { code: "Enter", key: "Enter" });
	for (let step = 0; step < Math.abs(steps); step++) {
		await settle();
		fireEvent.keyDown(document, { code: steps > 0 ? "ArrowDown" : "ArrowUp", key: steps > 0 ? "ArrowDown" : "ArrowUp" });
	}
	await settle();
	fireEvent.keyDown(document, { code: "Enter", key: "Enter" });
}

// jsdom has no PointerEvent; dnd-kit reads `isPrimary`, `button`, and the coordinates from it.
class FakePointerEvent extends MouseEvent {
	isPrimary = true;
	pointerId = 1;
}

/** Presses the handle with the mouse, drags it down or up by `rows` rows (each 40 high), and lets go. */
async function mouseMove(id: string, rows: number) {
	const handle = byId(ids.dragHandle(id));
	const at = (y: number) => ({ clientX: 10, clientY: y, button: 0, bubbles: true });
	handle.dispatchEvent(new FakePointerEvent("pointerdown", at(20)));
	await settle();
	for (const y of [30, 20 + rows * 40]) {
		document.dispatchEvent(new FakePointerEvent("pointermove", at(y)));
		await settle();
	}
	document.dispatchEvent(new FakePointerEvent("pointerup", at(20 + rows * 40)));
	await settle();
}

beforeEach(() => {
	resetHost();
	stubLayout();
});
afterEach(() => {
	cleanup();
	Element.prototype.getBoundingClientRect = realRect;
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

	it("gives a subform no handle", async () => {
		await startEditor(t1);
		await screen.findByTestId(ids.fieldList);

		expect(maybe(ids.dragHandle("f1"))).not.toBeNull();
		expect(treeItems()).toContain("c1");
		expect(maybe(ids.dragHandle("c1"))).toBeNull();
	});
});
