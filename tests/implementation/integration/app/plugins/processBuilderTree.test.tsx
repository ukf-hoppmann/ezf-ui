import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { coreTestIds, unsavedChanges } from "../../../../../src/core";
import { processBuilderTestIds } from "../../../../../src/plugins/process-builder";
import { editor, host, nameInput, resetHost, startEditor } from "../../../../helpers/processBuilderHost";

const byId = (id: string) => screen.getByTestId(id);
const input = (id: string) => (id === processBuilderTestIds.nameField ? nameInput() : (byId(id) as HTMLInputElement));
const type = (id: string, value: string) => fireEvent.change(input(id), { target: { value } });
const item = (formId: string) => byId(processBuilderTestIds.treeItem(formId));
const items = () => [...byId(processBuilderTestIds.tree).querySelectorAll("[data-testid^='process-builder.tree-item.']")].map((node) => node.getAttribute("data-testid")!.split(".").at(-1)!);
const selected = () => byId(processBuilderTestIds.formEditor).getAttribute("data-form-id");
const labelField = () => input(processBuilderTestIds.formLabelField);
const t1 = `${editor}?processTemplate=t1`;
const removeSelectedForm = () => {
	fireEvent.click(byId(processBuilderTestIds.removeFormButton));
};

async function openT1(path = t1) {
	await startEditor(path);
	await screen.findByTestId(processBuilderTestIds.tree);
}

type Saved = { forms: { form_id: string; form_label: string; form_position: number; active: boolean }[] }[];
const savedForms = () => (host.saved[0]!.body as Saved)[0]!.forms;

describe("the tree of the process builder", () => {
	beforeEach(resetHost);
	afterEach(() => {
		cleanup();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	it("shows the main forms and, nested below the form, the subform named like its field", async () => {
		await openT1();

		expect(items()).toEqual(["f1", "c1"]);
		expect(item("f1").textContent).toBe("Basis");
		expect(item("c1").textContent).toBe("Medikation");
		const rows = byId(processBuilderTestIds.tree).querySelectorAll("[role=treeitem]");
		expect(within(rows[0] as HTMLElement).getByTestId(processBuilderTestIds.treeItem("c1"))).toBeTruthy();
	});

	it("removes a main form with the icon in its row, without a question and without choosing the row, and gives a subform no icon", async () => {
		await openT1();
		await waitFor(() => expect(selected()).toBe("f1"));
		expect(screen.queryByTestId(processBuilderTestIds.treeRemoveButton("c1"))).toBeNull();
		expect(byId(processBuilderTestIds.treeRemoveButton("f1")).getAttribute("aria-label")).toBe("Formular entfernen");

		fireEvent.click(byId(processBuilderTestIds.treeRemoveButton("f1")));

		await waitFor(() => expect(screen.queryByTestId(processBuilderTestIds.treeItem("f1"))).toBeNull());
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
		expect(unsavedChanges.hasChanges()).toBe(true);
	});

	it("selects the first main form when the address names none, and the one it names otherwise", async () => {
		await openT1();
		expect(selected()).toBe("f1");
		expect(item("f1").getAttribute("aria-selected") ?? item("f1").closest("[role=treeitem]")?.getAttribute("aria-selected")).toBe("true");
		cleanup();

		await openT1(`${t1}&form=c1`);
		expect(selected()).toBe("c1");
	});

	it("falls back to the first form for a form that does not exist", async () => {
		await openT1(`${t1}&form=nope`);

		expect(selected()).toBe("f1");
	});

	it("shows the label field for a main form and, for a subform, a hint instead", async () => {
		await openT1();
		expect(labelField().value).toBe("Basis");

		fireEvent.click(item("c1"));

		await waitFor(() => expect(selected()).toBe("c1"));
		expect(screen.queryByTestId(processBuilderTestIds.formLabelField)).toBeNull();
		expect(byId(processBuilderTestIds.subformHint)).toBeTruthy();
	});

	it("puts the chosen form in the address, keeps the template, and does not ask about unsaved changes", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Geändert");

		fireEvent.click(item("c1"));

		await waitFor(() => expect(host.where()).toBe(`${t1}&form=c1`));
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
		expect(input(processBuilderTestIds.nameField).value).toBe("Geändert");
		expect(unsavedChanges.hasChanges()).toBe(true);
	});

	it("shows the same form after a reload, as the address names it", async () => {
		await openT1();
		fireEvent.click(item("c1"));
		await waitFor(() => expect(host.where()).toContain("form=c1"));
		const address = host.where();
		cleanup();

		await openT1(address);

		expect(selected()).toBe("c1");
	});
});

describe("forms in the tree", () => {
	beforeEach(resetHost);
	afterEach(() => {
		cleanup();
	});

	it("adds a main form behind the others, selects it, and saves it with the next position", async () => {
		await openT1();

		fireEvent.click(byId(processBuilderTestIds.addItem("form")));

		await waitFor(() => expect(items()).toHaveLength(3));
		const added = items().find((id) => id !== "f1" && id !== "c1")!;
		expect(host.where()).toBe(`${t1}&form=${added}`);
		expect(selected()).toBe(added);
		expect(labelField().value).toBe("");
		type(processBuilderTestIds.formLabelField, "Verlauf");
		expect(item(added).textContent).toBe("Verlauf");

		fireEvent.click(byId(processBuilderTestIds.saveButton));
		await waitFor(() => expect(host.saved).toHaveLength(1));
		expect(savedForms().map((form) => [form.form_label, form.form_position, form.active])).toEqual([["Basis", 0, true], ["Verlauf", 1, true]]);
	});

	it("renames a main form and shows the new label in the tree", async () => {
		await openT1();

		type(processBuilderTestIds.formLabelField, "Kern");

		expect(item("f1").textContent).toBe("Kern");
	});

	it("removes a saved main form by deactivating it: gone from the tree, sent as inactive with its position", async () => {
		await openT1();
		fireEvent.click(byId(processBuilderTestIds.addItem("form")));
		await waitFor(() => expect(items()).toHaveLength(3));
		type(processBuilderTestIds.formLabelField, "Zweites");
		fireEvent.click(byId(processBuilderTestIds.saveButton));
		await waitFor(() => expect(host.saved).toHaveLength(1));

		removeSelectedForm();

		await waitFor(() => expect(items()).toEqual(["f1", "c1"]));
		expect(selected()).toBe("f1");
		fireEvent.click(byId(processBuilderTestIds.saveButton));
		await waitFor(() => expect(host.saved).toHaveLength(2));
		expect((host.saved[1]!.body as Saved)[0]!.forms.map((form) => [form.form_label, form.active])).toEqual([["Basis", true], ["Zweites", false]]);
	});

	it("deletes a main form that was never saved when it is removed: it is not sent at all", async () => {
		await openT1();
		fireEvent.click(byId(processBuilderTestIds.addItem("form")));
		await waitFor(() => expect(items()).toHaveLength(3));
		type(processBuilderTestIds.formLabelField, "Zweites");

		removeSelectedForm();

		await waitFor(() => expect(items()).toEqual(["f1", "c1"]));
		expect(selected()).toBe("f1");
		expect(unsavedChanges.hasChanges()).toBe(false);
	});

	it("also removes the last main form: a template without forms is allowed, and the editor says so", async () => {
		await openT1();

		removeSelectedForm();

		await waitFor(() => expect(items()).toEqual([]));
		expect(byId(processBuilderTestIds.noFormNotice)).toBeTruthy();
		expect(screen.queryByTestId(processBuilderTestIds.removeFormButton)).toBeNull();
		fireEvent.click(byId(processBuilderTestIds.saveButton));
		await waitFor(() => expect(host.saved).toHaveLength(1));
		expect(savedForms().map((form) => [form.form_id, form.active])).toEqual([["f1", false]]);
	});

	it("starts again from a template without forms by adding one", async () => {
		await openT1();
		removeSelectedForm();
		await waitFor(() => expect(items()).toEqual([]));

		fireEvent.click(byId(processBuilderTestIds.addItem("form")));

		await waitFor(() => expect(items()).toHaveLength(1));
		expect(labelField().value).toBe("");
		expect(screen.queryByTestId(processBuilderTestIds.noFormNotice)).toBeNull();
	});

	it("does not offer to remove a subform: it goes with its field", async () => {
		await openT1(`${t1}&form=c1`);

		expect(screen.queryByTestId(processBuilderTestIds.removeFormButton)).toBeNull();
		expect(screen.queryByTestId(processBuilderTestIds.formLabelField)).toBeNull();
		expect(byId(processBuilderTestIds.subformHint)).toBeTruthy();
	});

	it("marks the forms with problems after a refused save, and takes the mark away when fixed", async () => {
		await openT1();
		fireEvent.click(byId(processBuilderTestIds.addItem("form")));
		await waitFor(() => expect(items()).toHaveLength(3));
		const added = items().find((id) => id !== "f1" && id !== "c1")!;

		fireEvent.click(byId(processBuilderTestIds.saveButton));

		await waitFor(() => expect(item(added).getAttribute("data-problem")).toBe("true"));
		expect(item("f1").getAttribute("data-problem")).toBe("false");
		expect(host.saved).toHaveLength(0);
		type(processBuilderTestIds.formLabelField, "Neu");
		expect(item(added).getAttribute("data-problem")).toBe("false");
	});

	it("marks a form again when its label equals the label of another form", async () => {
		await openT1();
		fireEvent.click(byId(processBuilderTestIds.addItem("form")));
		await waitFor(() => expect(items()).toHaveLength(3));
		const added = items().find((id) => id !== "f1" && id !== "c1")!;
		type(processBuilderTestIds.formLabelField, "Basis");

		fireEvent.click(byId(processBuilderTestIds.saveButton));

		await waitFor(() => expect(item(added).getAttribute("data-problem")).toBe("true"));
		expect(item("f1").getAttribute("data-problem")).toBe("true");
		expect(screen.getByText("Dieser Name ist schon vergeben.")).toBeTruthy();
	});

	it("shows the full name over the rows while the pointer is on a cut-off name, as the tree of the process manager does", async () => {
		await openT1();
		// jsdom has no layout: the name is wider than its room.
		vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(300);
		vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(120);
		expect(screen.queryByTestId(processBuilderTestIds.treeNameExpanded)).toBeNull();

		fireEvent.mouseEnter(within(item("f1")).getByText("Basis"));

		expect((await screen.findByTestId(processBuilderTestIds.treeNameExpanded)).textContent).toBe("Basis");
		vi.restoreAllMocks();
	});
});
