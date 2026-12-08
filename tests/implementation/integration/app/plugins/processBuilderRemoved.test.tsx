import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { processBuilderTestIds as ids } from "../../../../../src/plugins/process-builder";
import { conversionEnabled } from "../../../../../src/plugins/process-builder/dnd/dragData";
import { mouseDrag, releaseMouse } from "../../../../helpers/dndActions";
import { restoreDndLayout, stubDndLayout } from "../../../../helpers/dndLayout";
import { editor, host, resetHost, startEditor } from "../../../../helpers/processBuilderHost";

const byId = (id: string) => screen.getByTestId(id);
const maybe = (id: string) => screen.queryByTestId(id);
const rowIds = () => [...byId(ids.fieldList).querySelectorAll("[data-testid^='process-builder.field-row.']")].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);
const toggle = () => byId(ids.removedToggle);
const entries = () => [...byId(ids.removedPanel).querySelectorAll("[data-testid^='process-builder.removed-item.']")].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);
const open = () => {
	if (toggle().getAttribute("aria-expanded") === "false") fireEvent.click(toggle());
};

async function openT1() {
	await startEditor(`${editor}?processTemplate=t1`);
	await screen.findByTestId(ids.fieldList);
}

/** Removes the field with this id through „Eigenschaften“. */
function removeField(fieldId: string) {
	fireEvent.click(byId(ids.fieldRow(fieldId)));
	fireEvent.click(within(byId(ids.propertiesPanel)).getByTestId(ids.removeFieldButton));
}

describe("„Entfernt“ on the right", () => {
	beforeEach(resetHost);
	afterEach(() => {
		cleanup();
	});

	it("stands under „Eigenschaften“, open, with the number of entries in its head", async () => {
		await openT1();

		const properties = byId(ids.propertiesPanel);
		const removed = byId(ids.removedPanel);
		expect(properties.parentElement).toBe(removed.parentElement);
		expect(properties.compareDocumentPosition(removed) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(toggle().getAttribute("aria-expanded")).toBe("true");
		expect(toggle().textContent).toContain("(0)");
		expect(entries()).toEqual([]);
	});

	it("says that nothing is removed when it is open without entries", async () => {
		await openT1();

		expect(toggle().getAttribute("aria-expanded")).toBe("true");
		expect(maybe(ids.removedEmptyNotice)).not.toBeNull();
	});

	it("lists a removed field with its type group and where it came from, and counts it", async () => {
		await openT1();
		const first = rowIds()[0]!;

		removeField(first);

		await waitFor(() => expect(rowIds()).not.toContain(first));
		expect(toggle().textContent).toContain("(1)");
		open();
		expect(entries()).toEqual([first]);
		expect(byId(ids.removedItem(first)).getAttribute("data-kind")).toBe("field");
		expect(byId(ids.removedItem(first)).textContent).toContain("Basis");
	});

	it("puts a removed field back at its old place with „Wiederherstellen“", async () => {
		await openT1();
		const before = rowIds();

		removeField(before[0]!);
		await waitFor(() => expect(rowIds()).toEqual(before.slice(1)));
		open();
		fireEvent.click(byId(ids.removedRestoreButton(before[0]!)));

		await waitFor(() => expect(rowIds()).toEqual(before));
		expect(entries()).toEqual([]);
		expect(toggle().textContent).toContain("(0)");
	});

	it("lists a removed main form, and the fields on it with „Wiederherstellen“ disabled", async () => {
		await openT1();
		const fields = rowIds();

		fireEvent.click(byId(ids.treeRemoveButton("f1")));

		await waitFor(() => expect(maybe(ids.treeItem("f1"))).toBeNull());
		open();
		expect(entries()).toEqual(["f1", ...fields]);
		expect(byId(ids.removedItem("f1")).getAttribute("data-kind")).toBe("form");
		expect((byId(ids.removedRestoreButton("f1")) as HTMLButtonElement).disabled).toBe(false);
		for (const id of fields) expect((byId(ids.removedRestoreButton(id)) as HTMLButtonElement).disabled).toBe(true);
	});

	it("brings a removed main form back with its fields, and the entries are gone", async () => {
		await openT1();
		const fields = rowIds();
		fireEvent.click(byId(ids.treeRemoveButton("f1")));
		await waitFor(() => expect(maybe(ids.treeItem("f1"))).toBeNull());
		open();

		fireEvent.click(byId(ids.removedRestoreButton("f1")));

		await waitFor(() => expect(maybe(ids.treeItem("f1"))).not.toBeNull());
		expect(entries()).toEqual([]);
		await waitFor(() => expect(rowIds()).toEqual(fields));
	});

	it("does not offer a subform of its own: a removed subform field is one entry, and it is restored with its subform", async () => {
		await openT1();
		const subformField = rowIds()[1]!;
		expect(maybe(ids.treeItem("c1"))).not.toBeNull();

		removeField(subformField);

		await waitFor(() => expect(maybe(ids.treeItem("c1"))).toBeNull());
		open();
		expect(entries()).toEqual([subformField]);
		fireEvent.click(byId(ids.removedRestoreButton(subformField)));
		await waitFor(() => expect(maybe(ids.treeItem("c1"))).not.toBeNull());
	});

	it("is gone in the preview, like the rest of the right column", async () => {
		await openT1();

		fireEvent.click(byId(ids.modeButton("preview")));

		await waitFor(() => expect(maybe(ids.removedPanel)).toBeNull());
	});
});

const treeItems = () => [...byId(ids.tree).querySelectorAll("[data-testid^='process-builder.tree-item.']")].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);
const point = (x: number, y: number) => [x, y] as const;
const middleOf = (id: string) => {
	const rect = byId(id).getBoundingClientRect();
	return point(rect.left + 50, rect.top + 20);
};
const gapY = (index: number) => byId(ids.formGap(index)).getBoundingClientRect().top + 6;
const dragLabel = () => byId(ids.dragLabel).textContent;
const click = (id: string) => fireEvent.click(byId(id));

/** Drags an entry of „Entfernt“ over the points (the first one is where the handle is). */
const dragEntry = (id: string, to: readonly (readonly [number, number])[], release = true) => mouseDrag(byId(ids.removedDragHandle(id)), [point(650, 200), point(640, 190), ...to], release);

/** A second main form, saved, then removed: a removed main form that exists in the saved template. Returns its id. */
async function removedMainForm(): Promise<string> {
	click(ids.addItem("form"));
	await waitFor(() => expect(treeItems()).toHaveLength(3));
	const added = treeItems()[2]!;
	fireEvent.change(byId(ids.formLabelField), { target: { value: "Zweite" } });
	click(ids.saveButton);
	await waitFor(() => expect(host.saved).toHaveLength(1));
	fireEvent.click(byId(ids.treeRemoveButton(added)));
	await waitFor(() => expect(maybe(ids.treeItem(added))).toBeNull());
	await screen.findByTestId(ids.fieldList);
	open();
	return added;
}

describe("dragging from „Entfernt“", () => {
	beforeEach(() => {
		resetHost();
		stubDndLayout();
	});
	afterEach(() => {
		cleanup();
		restoreDndLayout();
	});

	it("puts a removed field on a form of the tree, where it is active again and gone from „Entfernt“", async () => {
		await openT1();
		const first = rowIds()[0]!;
		removeField(first);
		await waitFor(() => expect(rowIds()).not.toContain(first));
		open();

		await dragEntry(first, [middleOf(ids.treeItem("c1"))]);

		expect(entries()).toEqual([]);
		fireEvent.click(byId(ids.treeItem("c1")));
		await waitFor(() => expect(rowIds()).toContain(first));
	});

	it("puts a removed field at the end of the list of the shown form", async () => {
		await openT1();
		const before = rowIds();
		removeField(before[0]!);
		await waitFor(() => expect(rowIds()).toEqual(before.slice(1)));
		open();
		const end = byId(ids.fieldListEnd).getBoundingClientRect();

		await dragEntry(before[0]!, [point(end.left + 50, end.top + 20)]);

		await waitFor(() => expect(rowIds()).toEqual([before[1], before[0]]));
		expect(entries()).toEqual([]);
	});

	it("shows the field that was put into the shown form as chosen", async () => {
		await openT1();
		const before = rowIds();
		removeField(before[0]!);
		await waitFor(() => expect(rowIds()).toEqual(before.slice(1)));
		open();

		await dragEntry(before[0]!, [point(byId(ids.fieldRow(before[1]!)).getBoundingClientRect().left + 50, 10)]);

		await waitFor(() => expect(rowIds()).toContain(before[0]));
		expect(byId(ids.fieldRow(before[0]!)).getAttribute("aria-selected")).toBe("true");
	});

	it("takes a field out of a removed main form into another form: the form stays removed", async () => {
		await openT1();
		click(ids.addItem("form"));
		await waitFor(() => expect(treeItems()).toHaveLength(3));
		const other = treeItems()[2]!;
		fireEvent.click(byId(ids.treeRemoveButton("f1")));
		await waitFor(() => expect(maybe(ids.treeItem("f1"))).toBeNull());
		open();
		const field = "a";

		expect((byId(ids.removedRestoreButton(field)) as HTMLButtonElement).disabled).toBe(true);
		await dragEntry(field, [middleOf(ids.treeItem(other))]);

		expect(maybe(ids.removedItem("f1"))).not.toBeNull();
		expect(maybe(ids.removedItem(field))).toBeNull();
		fireEvent.click(byId(ids.treeItem(other)));
		await waitFor(() => expect(rowIds()).toEqual([field]));
	});

	it.skipIf(!conversionEnabled)("turns a removed main form into a subform field when it is dropped in the list", async () => {
		await openT1();
		const removedId = await removedMainForm();
		const before = rowIds();
		const end = byId(ids.fieldListEnd).getBoundingClientRect();

		await dragEntry(removedId, [point(end.left + 50, end.top + 20)]);

		await waitFor(() => expect(rowIds()).toHaveLength(before.length + 1));
		expect(treeItems()).toContain(removedId);
		expect(byId(ids.treeItem(removedId)).textContent).toBe("Zweite");
		expect(entries()).toEqual([]);
	});

	it("restores a removed main form on a line of the tree, in front of the form of the line", async () => {
		await openT1();
		const removedId = await removedMainForm();

		await dragEntry(removedId, [point(50, gapY(0))]);

		await waitFor(() => expect(treeItems()[0]).toBe(removedId));
		expect(entries()).toEqual([]);
	});

	it.skipIf(!conversionEnabled)("turns a removed subform field with a single entry into a main form on a line, with the same id", async () => {
		await openT1();
		const subformField = rowIds()[1]!;
		fireEvent.click(byId(ids.fieldRow(subformField)));
		fireEvent.click(byId(ids.singleEntrySwitch));
		removeField(subformField);
		await waitFor(() => expect(maybe(ids.treeItem("c1"))).toBeNull());
		open();

		await dragEntry(subformField, [point(50, gapY(1))]);

		await waitFor(() => expect(treeItems()).toEqual(["f1", "c1"]));
		expect(byId(ids.treeItem("c1")).textContent).toBe("Medikation");
		expect(entries()).toEqual([]);
		expect(byId(ids.removedPanel).textContent).toContain("(0)");
	});

	it("does not take a removed subform field without a single entry on a line: nothing happens", async () => {
		await openT1();
		const subformField = rowIds()[1]!;
		removeField(subformField);
		await waitFor(() => expect(maybe(ids.treeItem("c1"))).toBeNull());
		open();

		await dragEntry(subformField, [point(50, gapY(1))]);

		expect(entries()).toEqual([subformField]);
		expect(treeItems()).toEqual(["f1"]);
	});

	it.skipIf(!conversionEnabled)("says what the entry becomes while it is held over a line or a list", async () => {
		await openT1();
		const removedId = await removedMainForm();
		const end = byId(ids.fieldListEnd).getBoundingClientRect();

		await dragEntry(removedId, [point(end.left + 50, end.top + 20)], false);
		expect(dragLabel()).toContain("Formular-Feld");
		expect(dragLabel()).toContain("Zweite");
		await releaseMouse(point(end.left + 50, end.top + 20));
	});
});

describe("„Wiederherstellen in …“ without dragging", () => {
	beforeEach(resetHost);
	afterEach(() => {
		cleanup();
	});

	const menuItems = (id: string) => [...document.querySelectorAll(`[data-testid^='process-builder.removed-menu-item.${id}.']`)].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);

	it("offers a removed field every active form of the tree, and puts the field into the one that is chosen", async () => {
		await openT1();
		const first = rowIds()[0]!;
		removeField(first);
		await waitFor(() => expect(rowIds()).not.toContain(first));
		open();

		click(ids.removedMenuButton(first));

		expect(menuItems(first)).toEqual(["f1", "c1"]);
		click(ids.removedMenuItem(first, "c1"));
		await waitFor(() => expect(entries()).toEqual([]));
		fireEvent.click(byId(ids.treeItem("c1")));
		await waitFor(() => expect(rowIds()).toContain(first));
	});

	it("does the same as a drop: the field lands in the shown form and is chosen", async () => {
		await openT1();
		const before = rowIds();
		removeField(before[0]!);
		await waitFor(() => expect(rowIds()).toEqual(before.slice(1)));
		open();

		click(ids.removedMenuButton(before[0]!));
		click(ids.removedMenuItem(before[0]!, "f1"));

		await waitFor(() => expect(rowIds()).toEqual([before[1], before[0]]));
		expect(byId(ids.fieldRow(before[0]!)).getAttribute("aria-selected")).toBe("true");
	});

	it("offers a field of a removed form the forms outside it, so that it can be taken out", async () => {
		await openT1();
		click(ids.addItem("form"));
		await waitFor(() => expect(treeItems()).toHaveLength(3));
		const other = treeItems()[2]!;
		fireEvent.click(byId(ids.treeRemoveButton("f1")));
		await waitFor(() => expect(maybe(ids.treeItem("f1"))).toBeNull());
		open();

		click(ids.removedMenuButton("a"));
		expect(menuItems("a")).toEqual([other]);
		click(ids.removedMenuItem("a", other));

		await waitFor(() => expect(maybe(ids.removedItem("a"))).toBeNull());
		expect(maybe(ids.removedItem("f1"))).not.toBeNull();
	});

	it.skipIf(!conversionEnabled)("offers „Als Hauptformular“ only for a subform field with a single entry, and makes it a main form", async () => {
		await openT1();
		const subformField = rowIds()[1]!;
		removeField(subformField);
		await waitFor(() => expect(maybe(ids.treeItem("c1"))).toBeNull());
		open();
		click(ids.removedMenuButton(subformField));
		expect(menuItems(subformField)).toEqual(["f1"]);
		fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
		click(ids.removedRestoreButton(subformField));
		await waitFor(() => expect(maybe(ids.treeItem("c1"))).not.toBeNull());
		fireEvent.click(byId(ids.fieldRow(subformField)));
		fireEvent.click(byId(ids.singleEntrySwitch));
		removeField(subformField);
		await waitFor(() => expect(maybe(ids.treeItem("c1"))).toBeNull());

		click(ids.removedMenuButton(subformField));
		expect(menuItems(subformField)).toEqual(["f1", "main"]);
		click(ids.removedMenuItem(subformField, "main"));

		await waitFor(() => expect(treeItems()).toEqual(["f1", "c1"]));
		expect(byId(ids.treeItem("c1")).textContent).toBe("Medikation");
	});

	it.skipIf(!conversionEnabled)("offers a removed main form the lists of the active forms, and turns it into a subform field there", async () => {
		await openT1();
		const removedId = await removedMainForm();
		const before = rowIds();

		click(ids.removedMenuButton(removedId));
		expect(menuItems(removedId)).toEqual(["f1", "c1"]);
		click(ids.removedMenuItem(removedId, "f1"));

		await waitFor(() => expect(rowIds()).toHaveLength(before.length + 1));
		expect(byId(ids.treeItem(removedId)).textContent).toBe("Zweite");
	});

	it.runIf(!conversionEnabled)("has no menu for a removed main form while the conversion is switched off, and still restores it with „Wiederherstellen“", async () => {
		await openT1();
		const removedId = await removedMainForm();

		expect(maybe(ids.removedMenuButton(removedId))).toBeNull();
		click(ids.removedRestoreButton(removedId));

		await waitFor(() => expect(treeItems()).toContain(removedId));
	});
});
