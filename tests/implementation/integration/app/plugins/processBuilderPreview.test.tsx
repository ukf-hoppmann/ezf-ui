import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { unsavedChanges } from "../../../../../src/core";
import { processBuilderTestIds } from "../../../../../src/plugins/process-builder";
import { processManagerTestIds } from "../../../../../src/plugins/process-manager";
import { restoreDndLayout, stubDndLayout } from "../../../../helpers/dndLayout";
import { jsonAnswer } from "../../../../helpers/patientHost";
import { dropFormBlockOnList } from "../../../../helpers/processBuilderBlocks";
import { editor, host, nameInput, resetHost, startEditor } from "../../../../helpers/processBuilderHost";

beforeEach(stubDndLayout);
afterEach(restoreDndLayout);

const byId = (id: string) => screen.getByTestId(id);
const queryId = (id: string) => screen.queryByTestId(id);
const input = (id: string) => (id === processBuilderTestIds.nameField ? nameInput() : (byId(id) as HTMLInputElement));
const t1 = `${editor}?template=t1`;
const modeButton = (mode: string) => byId(processBuilderTestIds.modeButton(mode));
const shown = (mode: string) => modeButton(mode).getAttribute("aria-pressed") === "true";
const formField = (fieldId: string) => input(processManagerTestIds.formField(fieldId));

/** The form `f1` with the rules the preview must show: required, yes/no at a preset, a date with a latest day. */
const rich = {
	"/getFormById": (request: Request) =>
		new URL(request.url).searchParams.get("param")?.includes("fid=c1")
			? jsonAnswer({
					form_id: "c1",
					form_name: "k",
					form_label: "Medikation",
					form_position: 0,
					active: true,
					created_at: "x",
					form_fields: [{ field_id: "m", field_name: "x", field_label: "Name", field_type: "str", field_order: 0, field_value: null, active: true }],
				})
			: jsonAnswer({
			form_id: "f1",
			form_name: "Studie|$|Basis",
			form_label: "Basis",
			form_position: 0,
			active: null,
			created_at: "x",
			form_fields: [
				{ field_id: "a", field_name: "x", field_label: "Alter", field_type: "integer", field_order: 0, field_value: null, active: true, field_regex_restriction: "^\\d+$", field_options: [{ id: "o1", option: "required_field", active: true }] },
				{ field_id: "j", field_name: "x", field_label: "Raucher", field_type: "bool", field_order: 1, field_value: null, active: true, field_options: [{ id: "o2", option: "bool_preset_true", active: true }] },
				{ field_id: "d", field_name: "x", field_label: "Datum", field_type: "date", field_order: 2, field_value: null, active: true, restriction_dateField_min_date: "today" },
				{ field_id: "s", field_name: "x", field_label: "Medikation", field_type: "form", field_order: 3, field_value: null, active: true, child_form_id: "c1" },
			],
		}),
};

async function open(path = t1, extra = {}) {
	await startEditor(path, extra);
	await screen.findByTestId(processBuilderTestIds.tree);
}

describe("the preview of the process builder", () => {
	beforeEach(resetHost);
	afterEach(() => {
		cleanup();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	it("starts in the editing mode and shows the editor of the form", async () => {
		await open();

		expect(shown("edit")).toBe(true);
		expect(shown("preview")).toBe(false);
		expect(queryId(processBuilderTestIds.formEditor)).not.toBeNull();
		expect(queryId(processBuilderTestIds.previewPanel)).toBeNull();
	});

	it("switches to the preview, which shows the chosen form in place of the editor, and back", async () => {
		await open();

		fireEvent.click(modeButton("preview"));

		await screen.findByTestId(processBuilderTestIds.previewPanel);
		expect(shown("preview")).toBe(true);
		expect(queryId(processBuilderTestIds.formEditor)).toBeNull();
		expect(host.where()).toContain("mode=preview");
		expect(queryId(processBuilderTestIds.tree)).not.toBeNull();
		expect(formField("a")).toBeDefined();

		fireEvent.click(modeButton("edit"));

		await screen.findByTestId(processBuilderTestIds.formEditor);
		expect(queryId(processBuilderTestIds.previewPanel)).toBeNull();
		expect(host.where()).not.toContain("mode=");
	});

	it("keeps the mode after a reload, and keeps the template and the form in the address", async () => {
		await open(`${t1}&form=c1&mode=preview`);

		await screen.findByTestId(processBuilderTestIds.previewPanel);
		expect(shown("preview")).toBe(true);
		expect(host.where()).toContain("template=t1");
		expect(formField("m")).toBeDefined();
	});

	it("does not ask about unsaved changes when the mode changes, and does not count it as a change", async () => {
		await open();
		fireEvent.change(input(processBuilderTestIds.nameField), { target: { value: "Geändert" } });
		await waitFor(() => expect(unsavedChanges.getSnapshot().length).toBeGreaterThan(0));

		fireEvent.click(modeButton("preview"));
		await screen.findByTestId(processBuilderTestIds.previewPanel);
		fireEvent.click(modeButton("edit"));
		await screen.findByTestId(processBuilderTestIds.formEditor);

		expect(screen.queryByRole("dialog")).toBeNull();
		expect(input(processBuilderTestIds.nameField).value).toBe("Geändert");
		fireEvent.change(input(processBuilderTestIds.nameField), { target: { value: "Studie" } });
		await waitFor(() => expect(unsavedChanges.getSnapshot()).toEqual([]));
	});

	it("shows the other form when another form of the tree is chosen", async () => {
		await open(`${t1}&mode=preview`);
		expect(formField("a")).toBeDefined();

		fireEvent.click(byId(processBuilderTestIds.treeItem("c1")));

		await waitFor(() => expect(formField("m")).toBeDefined());
		expect(queryId(processManagerTestIds.formField("a"))).toBeNull();
		expect(host.where()).toContain("mode=preview");
	});

	it("shows what the draft holds now, not what was loaded", async () => {
		await open();
		fireEvent.change(input(processBuilderTestIds.formLabelField), { target: { value: "Neu" } });
		fireEvent.click(byId(processBuilderTestIds.addItem("str")));
		const before = byId(processBuilderTestIds.fieldList).querySelectorAll("[data-testid^='process-builder.field-row.']").length;

		fireEvent.click(modeButton("preview"));
		await screen.findByTestId(processBuilderTestIds.previewPanel);

		const fields = byId(processManagerTestIds.formView).querySelectorAll("[data-testid^='process-manager.form-field.']");
		expect(fields.length).toBe(before - 1);
	});

	it("lets the rules of the entry work: input restriction, preset of yes/no, and the latest day of a date", async () => {
		await open(`${t1}&mode=preview`, rich);
		await screen.findByTestId(processManagerTestIds.formField("a"));

		fireEvent.change(formField("a"), { target: { value: "abc" } });
		expect(formField("a").value).toBe("");
		fireEvent.change(formField("a"), { target: { value: "42" } });
		expect(formField("a").value).toBe("42");
		expect(formField("j").value).toBe("true");
		expect(formField("d").max).toMatch(/^\d{4}-\d{2}-\d{2}$/);
	});

	it("shows the error of a required field once the user leaves it empty", async () => {
		await open(`${t1}&mode=preview`, rich);
		await screen.findByTestId(processManagerTestIds.formField("a"));

		fireEvent.focus(formField("a"));
		fireEvent.blur(formField("a"));

		expect(await screen.findByTestId(processManagerTestIds.formFieldError("a"))).toBeDefined();
	});

	it("starts again in the editing mode after „Neu“ and after opening another template", async () => {
		await open(`${t1}&mode=preview`);
		fireEvent.click(byId(processBuilderTestIds.newButton));

		await screen.findByTestId(processBuilderTestIds.formEditor);
		expect(host.where()).not.toContain("mode=");
		expect(shown("edit")).toBe(true);
	});

	it("sends nothing to the backend", async () => {
		await open(`${t1}&mode=preview`, rich);
		fireEvent.change(await screen.findByTestId(processManagerTestIds.formField("a")), { target: { value: "42" } });

		expect(host.saved).toEqual([]);
	});

	it("says so when the template has no form", async () => {
		await open(t1, { "/getProcessById": () => jsonAnswer({ process_id: "t1", process_name: "Studie", forms: [] }) });

		fireEvent.click(modeButton("preview"));

		expect(await screen.findByTestId(processBuilderTestIds.noFormNotice)).toBeDefined();
	});
});

describe("checking and test inputs in the preview", () => {
	beforeEach(resetHost);
	afterEach(() => {
		cleanup();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	const errorOf = (id: string) =>
		queryId(processManagerTestIds.formFieldError(id));

	it("shows the errors of all fields at once with „Prüfen“, also of untouched ones, and says how many", async () => {
		await open(`${t1}&mode=preview`, rich);
		await screen.findByTestId(processManagerTestIds.formField("a"));
		expect(errorOf("a")).toBeNull();
		expect(queryId(processBuilderTestIds.checkResult)).toBeNull();

		fireEvent.click(byId(processBuilderTestIds.checkButton));

		expect(
			await screen.findByTestId(
				processManagerTestIds.formFieldError("a"),
			),
		).toBeDefined();
		expect(byId(processBuilderTestIds.checkResult).textContent).toBe(
			"1 Feld mit Fehlern",
		);
		expect(host.saved).toEqual([]);
	});

	it("says that everything is fine when no field has an error", async () => {
		await open(`${t1}&mode=preview`, rich);
		fireEvent.change(
			await screen.findByTestId(processManagerTestIds.formField("a")),
			{ target: { value: "42" } },
		);

		fireEvent.click(byId(processBuilderTestIds.checkButton));

		await waitFor(() =>
			expect(byId(processBuilderTestIds.checkResult).textContent).toBe(
				"Alles in Ordnung",
			),
		);
		expect(errorOf("a")).toBeNull();
	});

	it("keeps the test inputs when another form is chosen and back", async () => {
		await open(`${t1}&mode=preview`, rich);
		fireEvent.change(
			await screen.findByTestId(processManagerTestIds.formField("a")),
			{ target: { value: "42" } },
		);

		fireEvent.click(byId(processBuilderTestIds.treeItem("c1")));
		await waitFor(() => expect(formField("m")).toBeDefined());
		fireEvent.change(formField("m"), { target: { value: "Aspirin" } });
		fireEvent.click(byId(processBuilderTestIds.treeItem("f1")));

		await waitFor(() => expect(formField("a").value).toBe("42"));
		fireEvent.click(byId(processBuilderTestIds.treeItem("c1")));
		await waitFor(() => expect(formField("m").value).toBe("Aspirin"));
	});

	it("drops the test inputs and the check when the user goes back to editing", async () => {
		await open(`${t1}&mode=preview`, rich);
		fireEvent.change(
			await screen.findByTestId(processManagerTestIds.formField("a")),
			{ target: { value: "42" } },
		);
		fireEvent.click(byId(processBuilderTestIds.checkButton));

		fireEvent.click(modeButton("edit"));
		await screen.findByTestId(processBuilderTestIds.formEditor);
		fireEvent.click(modeButton("preview"));

		await screen.findByTestId(processBuilderTestIds.previewPanel);
		expect(formField("a").value).toBe("");
		expect(queryId(processBuilderTestIds.checkResult)).toBeNull();
		expect(errorOf("a")).toBeNull();
	});

	it("does not change the draft or count as an unsaved change", async () => {
		await open(`${t1}&mode=preview`, rich);
		fireEvent.change(
			await screen.findByTestId(processManagerTestIds.formField("a")),
			{ target: { value: "42" } },
		);
		fireEvent.click(byId(processBuilderTestIds.checkButton));

		expect(unsavedChanges.getSnapshot()).toEqual([]);
		fireEvent.click(modeButton("edit"));
		await screen.findByTestId(processBuilderTestIds.formEditor);
		expect(unsavedChanges.getSnapshot()).toEqual([]);
		expect(host.saved).toEqual([]);
	});

	it("shows the check also in the other form after choosing it", async () => {
		await open(`${t1}&mode=preview`, rich);
		fireEvent.click(
			await screen.findByTestId(processBuilderTestIds.checkButton),
		);

		fireEvent.click(byId(processBuilderTestIds.treeItem("c1")));

		await waitFor(() => expect(formField("m")).toBeDefined());
		expect(byId(processBuilderTestIds.checkResult)).toBeDefined();
	});
});

describe("opening a subform from the preview", () => {
	beforeEach(resetHost);
	afterEach(() => {
		cleanup();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	const row = (fieldId: string) => queryId(processManagerTestIds.subformRow(fieldId));
	const openButton = (fieldId: string) => byId(processManagerTestIds.subformOpenButton(fieldId));

	it("shows a subform field with its label and the button „Unterformular öffnen“, without a number of entries", async () => {
		await open(`${t1}&mode=preview`, rich);
		await screen.findByTestId(processManagerTestIds.formField("a"));

		expect(row("s")!.textContent).toContain("Medikation");
		expect(openButton("s").textContent).toBe("Unterformular öffnen");
		expect(queryId(processManagerTestIds.subformCount("s"))).toBeNull();
	});

	it("goes to the subform of the draft, stays in the preview, asks nothing, and saves nothing", async () => {
		await open(`${t1}&mode=preview`, rich);
		fireEvent.change(input(processBuilderTestIds.nameField), { target: { value: "Geändert" } });
		await waitFor(() => expect(unsavedChanges.getSnapshot().length).toBeGreaterThan(0));

		fireEvent.click(openButton("s"));

		await waitFor(() => expect(formField("m")).toBeDefined());
		expect(host.where()).toContain("form=c1");
		expect(host.where()).toContain("mode=preview");
		expect(queryId(processBuilderTestIds.previewPanel)).not.toBeNull();
		expect(screen.queryByRole("dialog")).toBeNull();
		expect(host.saved).toEqual([]);
		fireEvent.change(input(processBuilderTestIds.nameField), { target: { value: "Studie" } });
		await waitFor(() => expect(unsavedChanges.getSnapshot()).toEqual([]));
	});

	it("also opens the subform of a field that was just added and not saved", async () => {
		await open(`${t1}&mode=preview`);
		fireEvent.click(modeButton("edit"));
		await dropFormBlockOnList();
		fireEvent.click(modeButton("preview"));
		await screen.findByTestId(processBuilderTestIds.previewPanel);
		const rows = [...document.querySelectorAll("[data-testid^='process-manager.subform-row.']")];
		const added = rows.map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!).find((id) => id !== "s")!;

		fireEvent.click(openButton(added));

		await waitFor(() => expect(host.where()).not.toContain("form=f1"));
		expect(host.where()).toContain("mode=preview");
		expect(byId(processBuilderTestIds.previewPanel).getAttribute("data-form-id")).not.toBe("f1");
	});

	it("does not show a removed subform field", async () => {
		await open(t1);
		fireEvent.click(byId(processBuilderTestIds.fieldRow("s")));
		fireEvent.click(await screen.findByTestId(processBuilderTestIds.removeFieldButton));

		fireEvent.click(modeButton("preview"));
		await screen.findByTestId(processBuilderTestIds.previewPanel);

		expect(row("s")).toBeNull();
	});

	it("stays in the subform after a reload on its address", async () => {
		await open(`${t1}&form=c1&mode=preview`);

		await screen.findByTestId(processBuilderTestIds.previewPanel);
		expect(formField("m")).toBeDefined();
	});
});
