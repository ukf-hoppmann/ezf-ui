import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { unsavedChanges } from "../../../../../src/core";
import { processBuilderTestIds as ids } from "../../../../../src/plugins/process-builder";
import { restoreDndLayout, stubDndLayout } from "../../../../helpers/dndLayout";
import { dropFormBlockOnList } from "../../../../helpers/processBuilderBlocks";
import { editor, host, nameInput, resetHost, startEditor } from "../../../../helpers/processBuilderHost";

const byId = (id: string) => screen.getByTestId(id);
const maybe = (id: string) => screen.queryByTestId(id);
const input = (id: string) => (id === ids.nameField ? nameInput() : (byId(id) as HTMLInputElement));
const type = (id: string, value: string) => fireEvent.change(input(id), { target: { value } });
const click = (id: string) => fireEvent.click(byId(id));
const rows = () => [...(maybe(ids.fieldList)?.querySelectorAll("[data-testid^='process-builder.field-row.']") ?? [])].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);
const labelOfRow = (fieldId: string) => byId(ids.fieldRow(fieldId)).textContent ?? "";
const settingsFor = () => byId(ids.fieldSettings).getAttribute("data-field-id");
const treeItems = () => [...byId(ids.tree).querySelectorAll("[data-testid^='process-builder.tree-item.']")].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);
const t1 = `${editor}?template=t1`;

type Option = { option: string; active: boolean; value?: { active: string[]; inactive: string[] } };
type SavedField = {
	field_id: string;
	field_label: string;
	field_type: string;
	field_order: number;
	active: boolean;
	field_options: Option[];
	enum_options: { id: string; option: string; position: number; active: boolean }[];
	restriction_dateField_min_date?: string;
	child_forms?: { form_id: string; form_label: string; form_fields: SavedField[] }[];
};
type SavedBody = { forms: { form_id: string; form_fields: SavedField[] }[] }[];
const savedFields = (formIndex = 0) => (host.saved.at(-1)!.body as SavedBody)[0]!.forms[formIndex]!.form_fields;
const flagged = (field: SavedField, kind: string) => field.field_options.some((option) => option.option === kind && option.active);

async function openT1(path = t1) {
	await startEditor(path);
	await screen.findByTestId(ids.fieldList);
}

/** A new template with a named first form, so that it can be saved. */
async function startNew() {
	await startEditor(`${editor}?template=new`);
	type(ids.nameField, "Neu");
	type(ids.formLabelField, "Basis");
}

beforeEach(stubDndLayout);
afterEach(restoreDndLayout);

/** Adds a field of a type from „Hinzufügen“ (a click; the subform field by dragging the block „Formular“ to the end of the list); returns its id (the row that is new). */
async function addField(fieldType: string, label?: string) {
	const before = new Set(rows());
	if (fieldType === "form") await dropFormBlockOnList();
	else click(ids.addItem(fieldType));
	await waitFor(() => expect(rows().length).toBe(before.size + 1));
	const added = rows().find((id) => !before.has(id))!;
	if (label !== undefined) type(ids.fieldLabelField, label);
	return added;
}

async function save() {
	const before = host.saved.length;
	click(ids.saveButton);
	await waitFor(() => expect(host.saved.length).toBe(before + 1));
}

describe("the list of the fields", () => {
	beforeEach(resetHost);
	afterEach(() => {
		cleanup();
	});

	it("lists the active fields of the selected form with their labels, and shows no settings until one is chosen", async () => {
		await openT1();

		expect(rows()).toEqual(["a", "s"]);
		expect(labelOfRow("a")).toContain("Alter");
		expect(labelOfRow("s")).toContain("Medikation");
		expect(maybe(ids.fieldSettings)).toBeNull();
	});

	it("shows the fields of the form chosen in the tree, a subform too", async () => {
		await openT1(`${t1}&form=c1`);

		expect(rows()).toEqual(["m"]);
		expect(labelOfRow("m")).toContain("Name");
	});

	it("shows a hint for a form without fields", async () => {
		await startNew();

		expect(byId(ids.noFieldsNotice)).toBeTruthy();
		expect(rows()).toEqual([]);
	});

	it("chooses a field by a click and shows its settings in a box of its own with its type", async () => {
		await openT1();

		click(ids.fieldRow("a"));

		expect(settingsFor()).toBe("a");
		expect(input(ids.fieldLabelField).value).toBe("Alter");
		expect(byId(ids.fieldTypeInfo).textContent).toBe("Ganzzahl");
		expect(byId(ids.fieldRow("a")).getAttribute("aria-selected")).toBe("true");
	});

	it("shows short infos in the row once a setting is on, and takes them away when it is off", async () => {
		await openT1();
		click(ids.fieldRow("a"));

		click(ids.requiredSwitch);
		click(ids.uniqueSwitch);
		expect(maybe(ids.fieldBadge("a", "required"))).toBeTruthy();
		expect(maybe(ids.fieldBadge("a", "unique"))).toBeTruthy();

		click(ids.requiredSwitch);
		expect(maybe(ids.fieldBadge("a", "required"))).toBeNull();
	});

	it("changes the settings when another field is chosen", async () => {
		await openT1();
		click(ids.fieldRow("a"));

		click(ids.fieldRow("s"));

		expect(settingsFor()).toBe("s");
		expect(input(ids.fieldLabelField).value).toBe("Medikation");
	});

	it("starts without a chosen field in another form", async () => {
		await openT1();
		click(ids.fieldRow("a"));

		fireEvent.click(byId(ids.treeItem("c1")));

		await waitFor(() => expect(rows()).toEqual(["m"]));
		expect(maybe(ids.fieldSettings)).toBeNull();
	});
});

describe("adding fields", () => {
	beforeEach(resetHost);
	afterEach(cleanup);

	it("offers the seven field types and the block „Formular“ for subforms, and no field type „Unterformular“", async () => {
		await startNew();

		for (const block of ["str", "integer", "float", "date", "datetime", "enum", "bool", "form"]) {
			expect(byId(ids.addItem(block))).toBeTruthy();
		}
		expect(within(byId(ids.addPanel)).queryByText("Unterformular")).toBeNull();
	});

	it("adds a field at the end, chooses it, and shows its settings with an empty label", async () => {
		await startNew();

		const added = await addField("str");

		expect(rows()).toEqual([added]);
		expect(settingsFor()).toBe(added);
		expect(input(ids.fieldLabelField).value).toBe("");
		expect(byId(ids.fieldTypeInfo).textContent).toBe("Text");
	});

	it("adds a field behind the chosen one", async () => {
		await openT1();
		click(ids.fieldRow("a"));

		const added = await addField("float", "Gewicht");

		expect(rows()).toEqual(["a", added, "s"]);
	});

	it("adds a field at the end when none is chosen", async () => {
		await openT1();

		const added = await addField("date", "Datum");

		expect(rows()).toEqual(["a", "s", added]);
	});

	it("does not accept the separator in a label", async () => {
		await startNew();
		await addField("str");

		type(ids.fieldLabelField, "A|$|B");

		expect(input(ids.fieldLabelField).value).toBe("");
	});
});

describe("settings of the field types", () => {
	beforeEach(resetHost);
	afterEach(cleanup);

	it("saves required and unique for a text field, but offers unique for no subform field", async () => {
		await startNew();
		const text = await addField("str", "Name");
		click(ids.requiredSwitch);
		click(ids.uniqueSwitch);
		await addField("form", "Medikation");
		expect(maybe(ids.uniqueSwitch)).toBeNull();
		expect(maybe(ids.requiredSwitch)).toBeTruthy();
		await save();

		const field = savedFields().find((candidate) => candidate.field_id === text)!;
		expect(flagged(field, "required_field")).toBe(true);
		expect(flagged(field, "unique_fieldvalue")).toBe(true);
	});

	it("explains the settings with a hover text that is gone after a click", async () => {
		await startNew();
		await addField("bool", "Raucher");
		const hints: [string, string][] = [
			[ids.requiredSwitch, "Das Feld muss ausgefüllt sein"],
			[ids.uniqueSwitch, "nicht schon in einem anderen Prozess vergeben"],
			[ids.boolPresetLabel, "vorbelegt"],
		];
		for (const [id, text] of hints) {
			fireEvent.mouseOver(byId(id));
			const tip = await screen.findByRole("tooltip", undefined, { timeout: 3000 });
			expect(tip.textContent).toContain(text);
			fireEvent.pointerDown(byId(id));
			await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
			fireEvent.pointerLeave(byId(id));
		}
	});

	it("explains the single-entry setting of a subform field with a hover text", async () => {
		await startNew();
		await addField("form", "Medikation");

		fireEvent.mouseOver(byId(ids.singleEntrySwitch));

		const tip = await screen.findByRole("tooltip", undefined, { timeout: 3000 });
		expect(tip.textContent).toContain("nur einmal ausgefüllt");
	});

	it("saves the preset of a bool field: yes, then no, then none", async () => {
		await startNew();
		const bool = await addField("bool", "Raucher");
		expect(maybe(ids.boolPreset("none"))).toBeTruthy();
		expect(input(ids.boolPreset("none")).checked).toBe(true);

		click(ids.boolPreset("yes"));
		await save();
		expect(flagged(savedFields().find((f) => f.field_id === bool)!, "bool_preset_true")).toBe(true);

		click(ids.boolPreset("no"));
		await save();
		const second = savedFields().find((f) => f.field_id === bool)!;
		expect(flagged(second, "bool_preset_true")).toBe(false);
		expect(flagged(second, "bool_preset_false")).toBe(true);

		click(ids.boolPreset("none"));
		await save();
		expect(flagged(savedFields().find((f) => f.field_id === bool)!, "bool_preset_false")).toBe(false);
	});

	it("offers a preset for bool fields only", async () => {
		await startNew();
		await addField("str", "Text");

		expect(maybe(ids.boolPreset("yes"))).toBeNull();
	});

	it("saves the latest allowed date of a date field: a date, today, or none", async () => {
		await startNew();
		const date = await addField("datetime", "Zeit");
		expect(input(ids.maxDateMode("none")).checked).toBe(true);

		click(ids.maxDateMode("date"));
		type(ids.maxDateInput, "2030-05-01");
		await save();
		expect(savedFields().find((f) => f.field_id === date)!.restriction_dateField_min_date).toBe("2030-05-01");

		click(ids.maxDateMode("today"));
		await save();
		expect(savedFields().find((f) => f.field_id === date)!.restriction_dateField_min_date).toBe("today");

		click(ids.maxDateMode("none"));
		await save();
		expect(savedFields().find((f) => f.field_id === date)!.restriction_dateField_min_date).toBeUndefined();
	});

	it("offers the latest allowed date for date and datetime fields only", async () => {
		await startNew();
		await addField("integer", "Zahl");

		expect(maybe(ids.maxDateMode("none"))).toBeNull();
	});

	it("saves the single-entry setting and the label of an entry of a subform field, with a preview", async () => {
		await startNew();
		const subform = await addField("form", "Medikation");
		click(ids.singleEntrySwitch);
		const [mainId, childId] = treeItems() as [string, string];
		fireEvent.click(byId(ids.treeItem(childId)));
		const first = await addField("str", "Name");
		const second = await addField("integer", "Dosis");
		fireEvent.click(byId(ids.treeItem(mainId)));
		click(ids.fieldRow(subform));

		click(ids.childLabelField(second));
		click(ids.childLabelField(first));

		expect(byId(ids.childLabelPreview).textContent).toBe("Name - Dosis");
		await save();
		const saved = savedFields().find((f) => f.field_id === subform)!;
		expect(flagged(saved, "single_child_formvalue")).toBe(true);
		expect(saved.field_options.find((o) => o.option === "child_formvalue_label")!.value).toEqual({ active: [first, second], inactive: [] });
		expect(saved.child_forms![0]!.form_fields.map((f) => f.field_label)).toEqual(["Name", "Dosis"]);
	});

	it("shows no single-entry switch for other types", async () => {
		await startNew();
		await addField("str", "Text");

		expect(maybe(ids.singleEntrySwitch)).toBeNull();
	});
});

describe("the choices of an enum field", () => {
	beforeEach(resetHost);
	afterEach(cleanup);

	const optionRows = () => [...byId(ids.enumOptions).querySelectorAll("[data-testid^='process-builder.enum-option.']")].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);
	const addOption = (text: string) => {
		type(ids.enumNewOption, text);
		click(ids.enumAddButton);
	};

	it("adds choices behind each other, renames them, and saves them with positions", async () => {
		await startNew();
		const choice = await addField("enum", "Stadium");

		addOption("I");
		addOption("II");
		await waitFor(() => expect(optionRows()).toHaveLength(2));
		const [one, two] = optionRows() as [string, string];
		type(ids.enumOption(two), "II b");
		await save();

		const saved = savedFields().find((f) => f.field_id === choice)!;
		expect(saved.enum_options.map((o) => [o.option, o.position, o.active])).toEqual([["I", 0, true], ["II b", 1, true]]);
		expect(saved.enum_options[0]!.id).toBe(one);
	});

	it("deactivates and activates a choice, never deletes it; it stays in the list", async () => {
		await startNew();
		const choice = await addField("enum", "Stadium");
		addOption("I");
		addOption("II");
		await waitFor(() => expect(optionRows()).toHaveLength(2));
		const [one] = optionRows() as [string, string];

		click(ids.enumOptionToggle(one));
		expect(byId(ids.enumOptionToggle(one)).getAttribute("aria-pressed")).toBe("false");
		expect(optionRows()).toHaveLength(2);
		await save();
		const activeByText = () => Object.fromEntries(savedFields().find((f) => f.field_id === choice)!.enum_options.map((o) => [o.option, o.active]));
		expect(activeByText()).toEqual({ I: false, II: true });

		click(ids.enumOptionToggle(one));
		await save();
		expect(activeByText()).toEqual({ I: true, II: true });
	});

	it("ignores an empty new choice", async () => {
		await startNew();
		await addField("enum", "Stadium");

		click(ids.enumAddButton);

		expect(optionRows()).toHaveLength(0);
	});

	it("offers choices for enum fields only", async () => {
		await startNew();
		await addField("str", "Text");

		expect(maybe(ids.enumOptions)).toBeNull();
	});
});

describe("removing and marking fields", () => {
	beforeEach(resetHost);
	afterEach(cleanup);

	it("removes a field by deactivating it: gone from the list, sent as inactive", async () => {
		await openT1();
		click(ids.fieldRow("a"));

		click(ids.removeFieldButton);

		await waitFor(() => expect(rows()).toEqual(["s"]));
		expect(maybe(ids.fieldSettings)).toBeNull();
		await save();
		expect(Object.fromEntries(savedFields().map((f) => [f.field_id, f.active]))).toEqual({ a: false, s: true });
	});

	it("removes a field with the icon in its row at once, without asking and without choosing the row first", async () => {
		await openT1();
		expect(maybe(ids.fieldSettings)).toBeNull();

		click(ids.fieldRemoveButton("a"));

		await waitFor(() => expect(rows()).toEqual(["s"]));
		expect(maybe(ids.fieldSettings)).toBeNull();
		expect(maybe(ids.removedItem("a"))).toBeNull();
		click(ids.removedToggle);
		expect(byId(ids.removedItem("a"))).toBeTruthy();
	});

	it("ends the choice when the chosen field is removed with the icon, and keeps the choice when another one is", async () => {
		await openT1();
		click(ids.fieldRow("s"));

		click(ids.fieldRemoveButton("a"));
		await waitFor(() => expect(rows()).toEqual(["s"]));
		expect(settingsFor()).toBe("s");

		click(ids.fieldRemoveButton("s"));
		await waitFor(() => expect(rows()).toEqual([]));
		expect(maybe(ids.fieldSettings)).toBeNull();
	});

	it("keeps a place for the icon in every row and names it with a hover text", async () => {
		await openT1();

		expect(byId(ids.fieldRemoveButton("a")).getAttribute("aria-label")).toBe("Feld entfernen");
		expect(byId(ids.fieldRow("a")).parentElement!.contains(byId(ids.fieldRemoveButton("a")))).toBe(true);
		expect(byId(ids.fieldRow("a")).contains(byId(ids.fieldRemoveButton("a")))).toBe(false);
		fireEvent.mouseOver(byId(ids.fieldRemoveButton("a")));
		const tip = await screen.findByRole("tooltip", undefined, { timeout: 3000 });
		expect(tip.textContent).toBe("Feld entfernen");
	});

	it("removes a subform field together with its subform, which leaves the tree", async () => {
		await openT1();
		click(ids.fieldRow("s"));

		click(ids.removeFieldButton);

		await waitFor(() => expect(rows()).toEqual(["a"]));
		expect(maybe(ids.treeItem("c1"))).toBeNull();
	});

	it("marks fields with an empty or double label after a refused save, and not the others", async () => {
		await startNew();
		const first = await addField("str", "Name");
		const second = await addField("str", "Name");
		const third = await addField("str");

		click(ids.saveButton);

		await waitFor(() => expect(byId(ids.fieldRow(first)).getAttribute("data-problem")).toBe("true"));
		expect(byId(ids.fieldRow(second)).getAttribute("data-problem")).toBe("true");
		expect(byId(ids.fieldRow(third)).getAttribute("data-problem")).toBe("true");
		expect(host.saved).toHaveLength(0);
		click(ids.fieldRow(third));
		expect(screen.getByText("Der Name darf nicht leer sein.")).toBeTruthy();
		type(ids.fieldLabelField, "Anders");
		expect(byId(ids.fieldRow(third)).getAttribute("data-problem")).toBe("false");
	});

	it("keeps the label of a row current while the user types", async () => {
		await startNew();
		const added = await addField("str");

		type(ids.fieldLabelField, "Größe");

		expect(within(byId(ids.fieldRow(added))).getByText("Größe")).toBeTruthy();
	});
});

describe("subforms inside subforms", () => {
	beforeEach(resetHost);
	afterEach(cleanup);

	it("nests a subform below a subform without a limit and saves the nesting", async () => {
		await startNew();
		const outer = await addField("form", "Außen");
		fireEvent.click(byId(ids.treeItem(treeItems()[1]!)));
		const middle = await addField("form", "Mitte");
		fireEvent.click(byId(ids.treeItem(treeItems()[2]!)));
		await addField("form", "Innen");
		fireEvent.click(byId(ids.treeItem(treeItems()[3]!)));
		const leaf = await addField("str", "Blatt");

		expect(treeItems()).toHaveLength(4);
		expect(byId(ids.treeItem(treeItems()[3]!)).textContent).toBe("Innen");
		await save();

		const first = savedFields().find((f) => f.field_id === outer)!.child_forms![0]!;
		const second = first.form_fields.find((f) => f.field_id === middle)!.child_forms![0]!;
		const third = second.form_fields[0]!.child_forms![0]!;
		expect([first.form_label, second.form_label, third.form_label]).toEqual(["Außen", "Mitte", "Innen"]);
		expect(third.form_fields.map((f) => f.field_id)).toEqual([leaf]);
	});
});

describe("all eight field types in one template", () => {
	beforeEach(resetHost);
	afterEach(cleanup);

	it("builds and saves a template with every type", async () => {
		await startNew();
		for (const fieldType of ["str", "integer", "float", "date", "datetime", "enum", "bool", "form"]) await addField(fieldType, `F ${fieldType}`);

		await save();

		const fields = savedFields();
		expect(fields.map((f) => f.field_type)).toEqual(["str", "integer", "float", "date", "datetime", "enum", "bool", "form"]);
		expect(fields.map((f) => f.field_order)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
		expect(fields.find((f) => f.field_type === "form")!.child_forms).toHaveLength(1);
		expect(fields.find((f) => f.field_type === "form")!.child_forms![0]!.form_label).toBe("F form");
		expect(unsavedChanges.hasChanges()).toBe(false);
	});
});
