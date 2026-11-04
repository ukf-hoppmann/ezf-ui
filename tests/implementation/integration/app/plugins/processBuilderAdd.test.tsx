import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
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
const settingsFieldId = () => maybe(ids.fieldSettings)?.getAttribute("data-field-id");
const typeOfChosen = () => byId(ids.fieldTypeInfo).textContent;
const t1 = `${editor}?template=t1`;

async function open() {
	await startEditor(t1);
	await screen.findByTestId(ids.fieldList);
}

/** An added empty form, chosen; the rows of the tree are then f1, c1, and it. */
async function addEmptyForm() {
	click(ids.addItem("form"));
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

const label = () => screen.getByTestId(ids.dragLabel).textContent;
const gapId = (index: number) => ids.formGap(index);
const gapY = (index: number) => byId(gapId(index)).getBoundingClientRect().top + 4;
const point = (x: number, y: number) => [x, y] as const;
/** The middle of the end of the list (the whole list of a form without fields). */
const listEnd = () => {
	const rect = byId(ids.fieldListEnd).getBoundingClientRect();
	return point(rect.left + 50, rect.top + 20);
};

describe("the list „Hinzufügen“", () => {
	it("is a paper under „Aufbau“ with the small headings „Formulare“, „Text und Zahlen“, „Zeit“ and „Auswahl“, and no accordion", async () => {
		await open();

		const panel = byId(ids.addPanel);
		expect(byId(ids.structurePanel).contains(panel)).toBe(false);
		const text = panel.textContent ?? "";
		for (const word of ["Hinzufügen", "Formulare", "Formular", "Text und Zahlen", "Zeit", "Auswahl"]) expect(text).toContain(word);
		expect(text.indexOf("Formulare")).toBeLessThan(text.indexOf("Text und Zahlen"));
		expect(text).not.toContain("Felder");
		expect(panel.querySelector("hr")).toBeNull();
		expect(panel.querySelector("[aria-expanded]")).toBeNull();
		for (const type of ["str", "integer", "float", "date", "datetime", "enum", "bool"]) expect(within(panel).getByTestId(ids.addItem(type))).toBeTruthy();
		expect(within(panel).getByTestId(ids.addItem("form"))).toBeTruthy();
		expect(text).not.toContain("Verschachtelung");
		expect(text).not.toContain("Unterformular");
	});

	it("has no buttons „+ Formular hinzufügen“ and „+ Feld“ and no palette above the list any more", async () => {
		await open();

		expect(screen.queryByText("Formular hinzufügen")).toBeNull();
		expect(screen.queryByText("Feld")).toBeNull();
		expect(screen.queryByText("Feldtyp in die Liste oder auf ein Formular im Baum ziehen")).toBeNull();
	});

	it("explains each block and the buttons of the bar with a hover text", async () => {
		await open();

		expect(byId(ids.addItem("form")).parentElement!.getAttribute("aria-label")).toContain("Hauptformular");
		expect(byId(ids.addItem("str")).parentElement!.getAttribute("aria-label")).toContain("Klicken fügt das Feld hinter dem gewählten Feld ein");
		expect(byId(ids.modeButton("preview")).getAttribute("title")).toContain("ausprobieren");
		expect(byId(ids.newButton).getAttribute("aria-label")).toContain("leere Vorlage");
		expect(byId(ids.saveButton).parentElement!.getAttribute("aria-label")).toContain("speichern");
		expect(byId(ids.removeFormButton).getAttribute("aria-label")).toBe("Formular entfernen");
	});

	it("is not shown in the preview", async () => {
		await startEditor(`${t1}&mode=preview`);
		await screen.findByTestId(ids.previewPanel);

		expect(maybe(ids.addPanel)).toBeNull();
	});
});

describe("a click on a building block", () => {
	it("adds a field type behind the chosen field and chooses the new field", async () => {
		await open();
		click(ids.fieldRow("a"));

		click(ids.addItem("date"));

		await waitFor(() => expect(fieldRows()).toHaveLength(3));
		expect(fieldRows()[0]).toBe("a");
		expect(fieldRows()[2]).toBe("s");
		expect(settingsFieldId()).toBe(fieldRows()[1]);
	});

	it("adds a field type at the end without a chosen field", async () => {
		await open();

		click(ids.addItem("bool"));

		await waitFor(() => expect(fieldRows()).toHaveLength(3));
		expect(fieldRows().slice(0, 2)).toEqual(["a", "s"]);
		expect(settingsFieldId()).toBe(fieldRows()[2]);
	});

	it("adds a main form at the end and chooses it", async () => {
		await open();

		click(ids.addItem("form"));

		await waitFor(() => expect(treeItems()).toHaveLength(3));
		const added = treeItems()[2]!;
		await waitFor(() => expect(byId(ids.formEditor).getAttribute("data-form-id")).toBe(added));
	});

	it("disables the field types while no form exists", async () => {
		await startEditor(`${editor}?template=new`);
		click(ids.removeFormButton);
		await waitFor(() => expect(maybe(ids.noFormNotice)).not.toBeNull());

		expect((byId(ids.addItem("str")) as HTMLButtonElement).disabled).toBe(true);
		expect((byId(ids.addItem("form")) as HTMLButtonElement).disabled).toBe(false);
	});
});

describe("the block „Formular“ dragged", () => {
	it("becomes a main form on the line in front of the first main form", async () => {
		await open();

		await mouseDrag(byId(ids.addItem("form")), [point(650, 200), point(640, 190), point(50, gapY(0))]);

		await waitFor(() => expect(treeItems()).toHaveLength(3));
		expect(treeItems().slice(1)).toEqual(["f1", "c1"]);
		const added = treeItems()[0]!;
		await waitFor(() => expect(byId(ids.formEditor).getAttribute("data-form-id")).toBe(added));
	});

	it("becomes the last main form on the line behind everything", async () => {
		await open();

		await mouseDrag(byId(ids.addItem("form")), [point(650, 200), point(640, 190), point(50, gapY(1))]);

		await waitFor(() => expect(treeItems()).toHaveLength(3));
		expect(treeItems().slice(0, 2)).toEqual(["f1", "c1"]);
	});

	it("becomes a main form behind its main form over a subform row, not a subform", async () => {
		await open();
		click(ids.addItem("form"));
		await waitFor(() => expect(treeItems()).toHaveLength(3));
		const second = treeItems()[2]!;
		// The tree: f1, its subform c1, second. Over c1 the place is behind f1, in front of the second form.
		const rowOfSubform = byId(ids.treeItem("c1")).getBoundingClientRect();

		await mouseDrag(byId(ids.addItem("form")), [point(650, 200), point(640, 190), point(50, rowOfSubform.top + 20)]);

		await waitFor(() => expect(treeItems()).toHaveLength(4));
		expect(treeItems().slice(0, 2)).toEqual(["f1", "c1"]);
		expect(treeItems()[3]).toBe(second);
		expect(treeItems()[2]).not.toBe(second);
	});

	it("does not become a subform of the form it is dropped on in the tree", async () => {
		await open();

		await mouseDrag(byId(ids.addItem("form")), [point(650, 200), point(640, 190), point(50, 20)]);

		expect(treeItems()).toEqual(["f1", "c1"]);
		expect(fieldRows()).toEqual(["a", "s"]);
	});

	it("becomes a subform field in front of the row it is dropped on in the list, and is chosen", async () => {
		await open();

		await mouseDrag(byId(ids.addItem("form")), [point(650, 200), point(640, 190), point(350, 50)]);

		await waitFor(() => expect(fieldRows()).toHaveLength(3));
		const added = fieldRows()[1]!;
		expect(fieldRows()).toEqual(["a", added, "s"]);
		expect(settingsFieldId()).toBe(added);
		await waitFor(() => expect(treeItems()).toHaveLength(3));
	});

	it("becomes a subform field in an empty form", async () => {
		await open();
		await addEmptyForm();

		await mouseDrag(byId(ids.addItem("form")), [point(650, 200), point(640, 190), listEnd()]);

		await waitFor(() => expect(fieldRows()).toHaveLength(1));
		expect(maybe(ids.noFieldsNotice)).toBeNull();
	});

	it("shows what it becomes: „Neues Hauptformular“ over the tree line, „Neues Unterformular“ over the list", async () => {
		await open();

		await mouseDrag(byId(ids.addItem("form")), [point(650, 200), point(640, 190), point(50, gapY(0))], false);
		expect(label()).toBe("Neues Hauptformular");
		expect(byId(gapId(0)).getAttribute("data-drop-target")).toBe("over");

		await releaseMouse([50, gapY(0)]);
	});

	it("shows „Neues Unterformular“ over the list while it is dragged", async () => {
		await open();

		await mouseDrag(byId(ids.addItem("form")), [point(650, 200), point(640, 190), point(350, 50)], false);

		expect(label()).toBe("Neues Unterformular");
		await releaseMouse([350, 50]);
	});

	it("shows the name of a field type while it is dragged", async () => {
		await open();

		await mouseDrag(byId(ids.addItem("enum")), [point(650, 200), point(640, 190), point(350, 50)], false);

		expect(label()).toBe("Auswahl");
		await releaseMouse([350, 50]);
	});

	it("is picked up with the keyboard and becomes a subform field in front of the second row: down once", async () => {
		await open();

		await keyboardDrag(byId(ids.addItem("form")), ["ArrowDown"]);

		await waitFor(() => expect(fieldRows()).toHaveLength(3));
		const added = fieldRows()[1]!;
		expect(fieldRows()).toEqual(["a", added, "s"]);
		expect(typeOfChosen()).toContain("Unterformular");
	});

	it("is picked up with the keyboard and becomes a main form on a line of the tree: left once", async () => {
		await open();

		await keyboardDrag(byId(ids.addItem("form")), ["ArrowLeft"]);

		await waitFor(() => expect(treeItems()).toHaveLength(3));
		await waitFor(() => expect(maybe(ids.noFieldsNotice)).not.toBeNull());
	});

	it("saves the new main form in front of the others with consecutive numbers", async () => {
		await open();
		await mouseDrag(byId(ids.addItem("form")), [point(650, 200), point(640, 190), point(50, gapY(0))]);
		await waitFor(() => expect(treeItems()).toHaveLength(3));
		type(ids.formLabelField, "Vorn");
		const added = treeItems()[0]!;

		const before = host.saved.length;
		click(ids.saveButton);
		await waitFor(() => expect(host.saved.length).toBe(before + 1));

		const forms = (host.saved.at(-1)!.body as { forms: { form_id: string; form_position: number; active: boolean }[] }[])[0]!.forms;
		expect(
			forms
				.filter((form) => form.active)
				.sort((x, y) => x.form_position - y.form_position)
				.map((form) => [form.form_id, form.form_position]),
		).toEqual([
			[added, 0],
			["f1", 1],
		]);
	});
});

describe("a field type dragged", () => {
	it("puts a field type in front of the row it is dropped on, and chooses the new field", async () => {
		await open();

		await mouseDrag(byId(ids.addItem("enum")), [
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

		await mouseDrag(byId(ids.addItem("bool")), [
			[650, 200],
			[640, 190],
			listEnd(),
		]);

		await waitFor(() => expect(fieldRows()).toHaveLength(3));
		expect(fieldRows().slice(0, 2)).toEqual(["a", "s"]);
		expect(settingsFieldId()).toBe(fieldRows()[2]);
	});

	it("fills a form without fields", async () => {
		await open();
		await addEmptyForm();
		expect(maybe(ids.noFieldsNotice)).not.toBeNull();

		await mouseDrag(byId(ids.addItem("date")), [
			[650, 200],
			[640, 190],
			listEnd(),
		]);

		await waitFor(() => expect(fieldRows()).toHaveLength(1));
		expect(maybe(ids.noFieldsNotice)).toBeNull();
	});

	it("puts a field type at the end of a form of the tree and marks that form", async () => {
		await open();
		const second = await addEmptyForm();
		click(ids.treeItem("f1"));
		await waitFor(() => expect(fieldRows()).toEqual(["a", "s"]));

		await mouseDrag(byId(ids.addItem("integer")), [
			[650, 200],
			[640, 190],
			[50, 100],
		]);

		expect(byId(ids.treeItem(second)).getAttribute("data-drop-target")).toBe("dropped");
		expect(fieldRows()).toEqual(["a", "s"]);
		click(ids.treeItem(second));
		await waitFor(() => expect(fieldRows()).toHaveLength(1), { timeout: 5000 });
	});

	it("is picked up with the keyboard and put in front of the second row: down once", async () => {
		await open();

		await keyboardDrag(byId(ids.addItem("str")), ["ArrowDown"]);

		await waitFor(() => expect(fieldRows()).toHaveLength(3));
		const added = fieldRows()[1]!;
		expect(fieldRows()).toEqual(["a", added, "s"]);
		expect(settingsFieldId()).toBe(added);
	});

	it("saves the new field in its place with consecutive numbers", async () => {
		await open();
		await mouseDrag(byId(ids.addItem("str")), [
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
