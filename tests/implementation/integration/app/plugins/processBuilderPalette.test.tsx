import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { processBuilderTestIds as ids } from "../../../../../src/plugins/process-builder";
import { keyboardDrag, mouseDrag } from "../../../../helpers/dndActions";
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
const settingsFieldId = () => maybe(ids.fieldSettings)?.getAttribute("data-field-id");
const typeOfChosen = () => byId(ids.fieldTypeInfo).textContent;
const t1 = `${editor}?template=t1`;

async function open() {
	await startEditor(t1);
	await screen.findByTestId(ids.fieldList);
}

/** An added empty form, chosen; the rows of the tree are then f1, c1, and it. */
async function addEmptyForm() {
	click(ids.addFormButton);
	await waitFor(() => expect(treeItems()).toHaveLength(3));
	type(ids.formLabelField, "Zweite");
	return treeItems()[2]!;
}

beforeEach(() => {
	resetHost();
	stubDndLayout();
});
afterEach(() => {
	cleanup();
	restoreDndLayout();
});

describe("the palette", () => {
	it("offers the eight field types, each with a name for assistive technology", async () => {
		await open();

		for (const type of ["str", "integer", "float", "date", "datetime", "enum", "bool", "form"]) expect(byId(ids.paletteItem(type))).toBeTruthy();
		expect(byId(ids.palette).getAttribute("aria-label")).toBe("Feldtypen zum Hineinziehen");
	});

	it("puts a field type in front of the row it is dropped on, and chooses the new field", async () => {
		await open();

		await mouseDrag(byId(ids.paletteItem("enum")), [
			[650, 200],
			[640, 190],
			[350, 50],
		]);

		await waitFor(() => expect(fieldRows()).toHaveLength(3));
		const added = fieldRows()[1]!;
		expect(fieldRows()).toEqual(["a", added, "s"]);
		expect(settingsFieldId()).toBe(added);
		expect(typeOfChosen()).toContain("Auswahl");
	});

	it("puts a field type last when it is dropped behind the last row", async () => {
		await open();

		await mouseDrag(byId(ids.paletteItem("bool")), [
			[650, 200],
			[640, 190],
			[350, 100],
		]);

		await waitFor(() => expect(fieldRows()).toHaveLength(3));
		expect(fieldRows().slice(0, 2)).toEqual(["a", "s"]);
		expect(settingsFieldId()).toBe(fieldRows()[2]);
	});

	it("fills a form without fields", async () => {
		await open();
		await addEmptyForm();
		expect(maybe(ids.noFieldsNotice)).not.toBeNull();

		await mouseDrag(byId(ids.paletteItem("date")), [
			[650, 200],
			[640, 190],
			[350, 100],
		]);

		await waitFor(() => expect(fieldRows()).toHaveLength(1));
		expect(maybe(ids.noFieldsNotice)).toBeNull();
	});

	it("puts a field type at the end of a form of the tree and marks that form", async () => {
		await open();
		const second = await addEmptyForm();
		click(ids.treeItem("f1"));
		await waitFor(() => expect(fieldRows()).toEqual(["a", "s"]));

		await mouseDrag(byId(ids.paletteItem("integer")), [
			[650, 200],
			[640, 190],
			[50, 100],
		]);

		expect(byId(ids.treeItem(second)).getAttribute("data-drop-target")).toBe("dropped");
		expect(fieldRows()).toEqual(["a", "s"]);
		click(ids.treeItem(second));
		await waitFor(() => expect(fieldRows()).toHaveLength(1), { timeout: 5000 });
	});

	it("is picked up with the keyboard and put in front of the first row: left to the list, up to the row", async () => {
		await open();

		await keyboardDrag(byId(ids.paletteItem("str")), ["ArrowLeft", "ArrowUp"]);

		await waitFor(() => expect(fieldRows()).toHaveLength(3));
		expect(fieldRows().slice(1)).toEqual(["a", "s"]);
		expect(settingsFieldId()).toBe(fieldRows()[0]);
	});

	it("saves the new field in its place with consecutive numbers", async () => {
		await open();
		await mouseDrag(byId(ids.paletteItem("str")), [
			[650, 200],
			[640, 190],
			[350, 50],
		]);
		await waitFor(() => expect(fieldRows()).toHaveLength(3));
		type(ids.fieldLabelField, "Neu");
		const added = fieldRows()[1]!;

		const before = host.saved.length;
		click(ids.saveButton);
		await waitFor(() => expect(host.saved.length).toBe(before + 1));

		const fields = (host.saved.at(-1)!.body as { forms: { form_id: string; form_fields: { field_id: string; field_order: number; active: boolean }[] }[] }[])[0]!.forms.find(
			(form) => form.form_id === "f1",
		)!.form_fields;
		expect(
			fields
				.filter((field) => field.active)
				.sort((x, y) => x.field_order - y.field_order)
				.map((field) => [field.field_id, field.field_order]),
		).toEqual([
			["a", 0],
			[added, 1],
			["s", 2],
		]);
	});
});
