import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { processBuilderTestIds as ids } from "../../../../../src/plugins/process-builder";
import { editor, resetHost, startEditor } from "../../../../helpers/processBuilderHost";

const byId = (id: string) => screen.getByTestId(id);
const maybe = (id: string) => screen.queryByTestId(id);
const rowIds = () => [...byId(ids.fieldList).querySelectorAll("[data-testid^='process-builder.field-row.']")].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);
const toggle = () => byId(ids.removedToggle);
const entries = () => [...byId(ids.removedPanel).querySelectorAll("[data-testid^='process-builder.removed-item.']")].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);
const open = () => {
	if (toggle().getAttribute("aria-expanded") === "false") fireEvent.click(toggle());
};

async function openT1() {
	await startEditor(`${editor}?template=t1`);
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

	it("stands under „Eigenschaften“, closed, with the number of entries in its head", async () => {
		await openT1();

		const properties = byId(ids.propertiesPanel);
		const removed = byId(ids.removedPanel);
		expect(properties.parentElement).toBe(removed.parentElement);
		expect(properties.compareDocumentPosition(removed) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
		expect(toggle().getAttribute("aria-expanded")).toBe("false");
		expect(toggle().textContent).toContain("(0)");
		expect(entries()).toEqual([]);
	});

	it("says that nothing is removed when it is opened without entries", async () => {
		await openT1();

		open();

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
