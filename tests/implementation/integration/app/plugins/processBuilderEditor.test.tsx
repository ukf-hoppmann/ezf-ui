import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { banners, coreTestIds, logging, MemorySink, modals, unsavedChanges } from "../../../../../src/core";
import { processBuilderTestIds } from "../../../../../src/plugins/process-builder";
import { editor, host, loadAnswers, nameInput, resetHost, startEditor } from "../../../../helpers/processBuilderHost";
import { jsonAnswer } from "../../../../helpers/patientHost";

const byId = (id: string) => screen.getByTestId(id);
const input = (id: string) => (id === processBuilderTestIds.nameField ? nameInput() : (byId(id) as HTMLInputElement));
const type = (id: string, value: string) => {
	fireEvent.change(input(id), { target: { value } });
	// The input of the name closes when it loses the focus; then „Neu“ and „Öffnen“ are back.
	if (id === processBuilderTestIds.nameField) fireEvent.blur(input(id));
};
const name = () => input(processBuilderTestIds.nameField);
const save = () => fireEvent.click(byId(processBuilderTestIds.saveButton));
const dialogText = async () => (await screen.findByTestId(coreTestIds.modalMessage)).textContent ?? "";
const listRequests = () => host.backend.requests.filter((request) => new URL(request.url).pathname === "/getProcessListById").length;

async function openT1() {
	await startEditor(`${editor}?processTemplate=t1`);
	await waitFor(() => expect(byId(processBuilderTestIds.nameButton).textContent).toBe("Studie"));
}

describe("the editor of the process builder: opening", () => {
	beforeEach(() => {
		resetHost();
	});
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	it("starts a new template without a template in the address, without a hint and without asking", async () => {
		await startEditor(editor);

		await waitFor(() => expect(byId(processBuilderTestIds.saveButton)).toBeTruthy());
		expect(screen.queryByTestId("process-builder.notice.none")).toBeNull();
		expect(name().value).toBe("");
		expect((byId(processBuilderTestIds.saveButton) as HTMLButtonElement).disabled).toBe(true);
		expect(host.backend.requests.filter((r) => new URL(r.url).pathname !== "/getProcessListById")).toHaveLength(0);
	});

	it("loads the template with its inactive elements and shows its name and the label of its first form", async () => {
		await startEditor(`${editor}?processTemplate=t1`);

		await waitFor(() => expect(name().value).toBe("Studie"));
		expect(input(processBuilderTestIds.formLabelField).value).toBe("Basis");
		const asked = host.backend.requests.filter((request) => new URL(request.url).pathname === "/getTreeByProcessId");
		expect(asked).toHaveLength(1);
		expect(new URL(asked[0]!.url).searchParams.get("pid")).toBe("t1");
		expect(new URL(asked[0]!.url).searchParams.get("includeInactives")).toBe("true");
	});

	it("shows a notice while loading, and a notice with a retry when the backend fails", async () => {
		let fail = true;
		await startEditor(`${editor}?processTemplate=t1`, { "/getTreeByProcessId": (request) => (fail ? new Response(null, { status: 500 }) : (loadAnswers["/getTreeByProcessId"] as (r: Request) => Response)(request)) });

		expect(await screen.findByTestId(processBuilderTestIds.notice("error"))).toBeTruthy();
		fail = false;
		fireEvent.click(byId(processBuilderTestIds.retryButton));
		await waitFor(() => expect(name().value).toBe("Studie"));
	});

	it("reports a failed load as a banner with the editor's text and shows only the retry button", async () => {
		const show = vi.spyOn(banners, "show");
		await startEditor(`${editor}?processTemplate=t1`, { "/getTreeByProcessId": () => new Response(JSON.stringify({ status: 400, code: "invalid_process_id" }), { status: 400, headers: { "Content-Type": "application/json" } }) });

		const placeholder = await screen.findByTestId(processBuilderTestIds.notice("error"));

		expect(placeholder.textContent).toBe("Erneut versuchen");
		await waitFor(() => expect(show).toHaveBeenCalledWith({ severity: "error", message: "Die Vorlage konnte nicht geladen werden.", autoHideMs: 6000 }));
		expect(show).toHaveBeenCalledTimes(1);
	});

	it("tells that a template does not exist: the backend answers 404 process_template_not_found", async () => {
		await startEditor(`${editor}?processTemplate=nope`);

		expect(await screen.findByTestId(processBuilderTestIds.notice("unknownTemplate"))).toBeTruthy();
	});

	it("starts an empty template with processTemplate=new", async () => {
		await startEditor(`${editor}?processTemplate=new`);

		expect(name().value).toBe("");
		expect(input(processBuilderTestIds.formLabelField).value).toBe("");
	});
});

describe("the editor of the process builder: saving", () => {
	const sink = new MemorySink("processBuilderEditor-test");

	beforeEach(() => {
		resetHost();
		logging.addSink(sink, { level: "debug" });
	});
	afterEach(() => {
		logging.removeSink(sink.name);
		sink.clear();
		cleanup();
		vi.restoreAllMocks();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	it("saves an opened template with a changed name, sends the names built from the labels, keeps what it did not edit, and shows a note", async () => {
		await openT1();
		const show = vi.spyOn(banners, "show");

		type(processBuilderTestIds.nameField, "Neue Studie");
		save();

		await waitFor(() => expect(host.saved).toHaveLength(1));
		const [process] = host.saved[0]!.body as { process_id: string; process_name: string; forms: { form_name: string; form_fields: Record<string, unknown>[] }[] }[];
		expect(process).toMatchObject({ process_id: "t1", process_name: "Neue Studie" });
		expect(process!.forms[0]!.form_name).toBe("Neue Studie|$|Basis");
		expect(process!.forms[0]!.form_fields[0]).toMatchObject({ field_id: "a", field_name: "Neue Studie|$|Basis|$|Alter", field_regex_restriction: "^\\d+$", field_value: null });
		expect(host.saved[0]!.url).toBe(`${"https://backend.et.localhost"}/persistProcessTemplate`);
		await waitFor(() => expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "success", message: "Vorlage gespeichert." })));
	});

	it("loads the list of templates of the process manager anew after a save", async () => {
		await openT1();
		// The list of templates loads when its menu opens and is kept for a while; a save must not leave the old list behind.
		fireEvent.click(byId(processBuilderTestIds.openButton));
		await waitFor(() => expect(listRequests()).toBeGreaterThan(0));
		const before = listRequests();
		fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });

		type(processBuilderTestIds.nameField, "Neue Studie");
		save();
		await waitFor(() => expect(host.backend.requests.some((request) => new URL(request.url).pathname === "/persistProcessTemplate")).toBe(true));
		await waitFor(() => expect(byId(processBuilderTestIds.openButton)).toBeTruthy());
		fireEvent.click(byId(processBuilderTestIds.openButton));

		await waitFor(() => expect(listRequests()).toBeGreaterThan(before));
	});

	it("shows no header: the card with name, „Neu“ and „Öffnen“ stands in the left column over the tree, the foot with the switch and „Speichern“ under it", async () => {
		await openT1();
		expect(document.querySelector("[data-testid='process-builder.header']")).toBeNull();
		const card = byId(processBuilderTestIds.templateCard);
		const panel = byId(processBuilderTestIds.structurePanel);
		expect(panel.contains(card)).toBe(true);
		expect(panel.contains(byId(processBuilderTestIds.tree))).toBe(true);
		expect(byId(processBuilderTestIds.nameButton).textContent).toBe("Studie");
		for (const id of [processBuilderTestIds.newButton, processBuilderTestIds.openButton]) expect(card.contains(byId(id))).toBe(true);
		const footer = byId(processBuilderTestIds.editorFooter);
		for (const id of [processBuilderTestIds.modeToggle, processBuilderTestIds.saveButton]) expect(footer.contains(byId(id))).toBe(true);
		expect(byId(processBuilderTestIds.openButton).getAttribute("aria-label")).toBe("Öffnen");
		expect(byId(processBuilderTestIds.newButton).getAttribute("aria-label")).toBe("Neu");
	});

	it("turns the name into an input on a click, hides „Neu“ and „Öffnen“ meanwhile, and shows the name again when the input loses the focus", async () => {
		await openT1();

		fireEvent.click(byId(processBuilderTestIds.nameButton));

		expect(input(processBuilderTestIds.nameField).value).toBe("Studie");
		expect(screen.queryByTestId(processBuilderTestIds.newButton)).toBeNull();
		expect(screen.queryByTestId(processBuilderTestIds.openButton)).toBeNull();
		fireEvent.blur(input(processBuilderTestIds.nameField));
		expect(byId(processBuilderTestIds.nameButton).textContent).toBe("Studie");
		expect(byId(processBuilderTestIds.newButton)).toBeTruthy();
	});

	it("makes „Speichern“ active only while there are unsaved changes", async () => {
		await openT1();
		const button = () => byId(processBuilderTestIds.saveButton) as HTMLButtonElement;
		expect(button().disabled).toBe(true);
		expect(document.body.textContent).not.toContain("ungespeichert");

		type(processBuilderTestIds.nameField, "Neue Studie");
		expect(button().disabled).toBe(false);

		save();
		await waitFor(() => expect(button().disabled).toBe(true));
	});

	it("keeps „Speichern“ active after a refused save", async () => {
		await startEditor(`${editor}?processTemplate=new`);
		const show = vi.spyOn(banners, "show");
		type(processBuilderTestIds.nameField, "Name");
		save();
		await waitFor(() => expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "warning" })));

		expect((byId(processBuilderTestIds.saveButton) as HTMLButtonElement).disabled).toBe(false);
	});

	it("keeps „Neu“ and „Öffnen“ reachable while the template loads, fails, or is unknown", async () => {
		await startEditor(`${editor}?processTemplate=nope`);
		await screen.findByTestId(processBuilderTestIds.notice("unknownTemplate"));

		expect(byId(processBuilderTestIds.newButton)).toBeTruthy();
		expect(byId(processBuilderTestIds.openButton)).toBeTruthy();
		expect(screen.queryByTestId(processBuilderTestIds.nameButton)).toBeNull();
	});

	it("is not dirty after a save: the core does not ask when the user leaves", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Neue Studie");
		expect(unsavedChanges.hasChanges()).toBe(true);

		save();

		await waitFor(() => expect(unsavedChanges.hasChanges()).toBe(false));
	});

	it("saves a new template and puts its id in the address in place of `new`, with the same draft", async () => {
		await startEditor(`${editor}?processTemplate=new`);
		type(processBuilderTestIds.nameField, "Frisch");
		type(processBuilderTestIds.formLabelField, "Erstes");

		save();

		await waitFor(() => expect(host.saved).toHaveLength(1));
		const [process] = host.saved[0]!.body as { process_id: string }[];
		await waitFor(() => expect(host.where()).toBe(`${editor}?processTemplate=${process!.process_id}`));
		expect(name().value).toBe("Frisch");
		expect(unsavedChanges.hasChanges()).toBe(false);
		// The session goes on: a second save sends the same template again, no new one.
		type(processBuilderTestIds.nameField, "Frisch 2");
		save();
		await waitFor(() => expect(host.saved).toHaveLength(2));
		expect((host.saved[1]!.body as { process_id: string }[])[0]!.process_id).toBe(process!.process_id);
	});

	it("does not send a template with problems, marks them at the card, and warns", async () => {
		await startEditor(`${editor}?processTemplate=new`);
		const show = vi.spyOn(banners, "show");
		// A new template is saved only after a change: the label of the form is filled, the name stays empty.
		type(processBuilderTestIds.formLabelField, "Basis");

		save();

		await waitFor(() => expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "warning" })));
		expect(host.saved).toHaveLength(0);
		expect(screen.getAllByText("Der Name darf nicht leer sein.")).toHaveLength(1);
		expect(byId(processBuilderTestIds.nameButton).getAttribute("data-problem")).toBe("true");
		expect(byId(processBuilderTestIds.nameButton).textContent).toBe("Name der Vorlage");
	});

	it("shows the mark in the input of the name while it is edited and takes it away as soon as the problem is fixed", async () => {
		await startEditor(`${editor}?processTemplate=new`);
		type(processBuilderTestIds.formLabelField, "Basis");
		save();
		await waitFor(() => expect(byId(processBuilderTestIds.nameButton).getAttribute("data-problem")).toBe("true"));
		expect(name().getAttribute("aria-invalid")).toBe("true");

		fireEvent.change(name(), { target: { value: "Name" } });

		expect(name().getAttribute("aria-invalid")).toBe("false");
		fireEvent.blur(name());
		expect(byId(processBuilderTestIds.nameButton).getAttribute("data-problem")).toBe("false");
	});

	it("does not accept the separator in a name or label", async () => {
		await startEditor(`${editor}?processTemplate=new`);

		type(processBuilderTestIds.nameField, "A|$|B");
		type(processBuilderTestIds.formLabelField, "|$|");

		expect(name().value).toBe("");
		expect(input(processBuilderTestIds.formLabelField).value).toBe("");
	});

	it("uses the separator of the settings of the plugin", async () => {
		await startEditor(`${editor}?processTemplate=new`, {}, "de", { nameSeparator: "##" });

		type(processBuilderTestIds.nameField, "A|$|B");
		type(processBuilderTestIds.nameField, "A##B");

		expect(name().value).toBe("A|$|B");
	});

	it("shows the message of the backend in a dialog when it does not accept the template, and keeps the changes", async () => {
		host.saveAnswer = () => jsonAnswer({ userMessage: "Der Name ist vergeben.", detailedMessage: "unique constraint" });
		await openT1();
		const show = vi.spyOn(banners, "show");
		type(processBuilderTestIds.nameField, "Neue Studie");

		save();

		expect(await dialogText()).toBe("Der Name ist vergeben.");
		expect(show).not.toHaveBeenCalledWith(expect.objectContaining({ severity: "success" }));
		expect(unsavedChanges.hasChanges()).toBe(true);
		fireEvent.click(screen.getByTestId(coreTestIds.modalClose));
	});

	it("reports a failed request through the core and keeps the changes", async () => {
		host.saveAnswer = () => new Response(null, { status: 500 });
		await openT1();
		const show = vi.spyOn(banners, "show");
		type(processBuilderTestIds.nameField, "Neue Studie");

		save();

		expect(await dialogText()).toBe("Die Vorlage konnte nicht gespeichert werden.");
		expect(show).not.toHaveBeenCalledWith(expect.objectContaining({ severity: "success" }));
		expect(unsavedChanges.hasChanges()).toBe(true);
		expect(sink.entries.filter((entry) => entry.level === "error")).toEqual([expect.objectContaining({ origin: "process-builder", action: "save-template" })]);
		fireEvent.click(screen.getByTestId(coreTestIds.modalClose));
	});

	it("shows the message of an error answer of the backend in a dialog without a log entry", async () => {
		host.saveAnswer = () => new Response(JSON.stringify({ userMessage: "Keine Berechtigung.", detailedMessage: "role missing" }), { status: 403, headers: { "Content-Type": "application/json" } });
		await openT1();
		type(processBuilderTestIds.nameField, "Neue Studie");

		save();

		expect(await dialogText()).toBe("Keine Berechtigung.");
		expect(screen.getByTestId(coreTestIds.modalTitle).textContent).toBe("Die Vorlage wurde nicht gespeichert");
		expect(sink.entries.filter((entry) => entry.level === "error")).toEqual([]);
		expect(unsavedChanges.hasChanges()).toBe(true);
		fireEvent.click(screen.getByTestId(coreTestIds.modalClose));
	});

	it("logs an error answer without a message and tells the user", async () => {
		host.saveAnswer = () => new Response(null, { status: 400 });
		await openT1();
		type(processBuilderTestIds.nameField, "Neue Studie");

		save();

		expect(await dialogText()).toBe("Die Vorlage konnte nicht gespeichert werden.");
		expect(sink.entries.filter((entry) => entry.level === "error")).toHaveLength(1);
		fireEvent.click(screen.getByTestId(coreTestIds.modalClose));
	});

	it("shows no dialog and logs nothing when the user is no longer logged in", async () => {
		host.saveAnswer = () => new Response(null, { status: 401 });
		await openT1();
		type(processBuilderTestIds.nameField, "Neue Studie");

		save();

		await waitFor(() => expect(host.saved).toHaveLength(1));
		await act(async () => {});
		expect(modals.getSnapshot()).toBeUndefined();
		expect(sink.entries.filter((entry) => entry.level === "error")).toEqual([]);
	});
});

describe("the editor of the process builder: unsaved changes", () => {
	afterEach(() => {
		cleanup();
		expect(unsavedChanges.getSnapshot()).toEqual([]);
	});

	const dialogGone = () => waitFor(() => expect(screen.queryByTestId(coreTestIds.modal)).toBeNull());

	it("asks before „Neu“ and stays with the draft when the user declines", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Geändert");

		fireEvent.click(byId(processBuilderTestIds.newButton));

		expect(await dialogText()).toContain("Ungespeicherte Änderungen an der Vorlage");
		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));
		await dialogGone();
		expect(host.where()).toBe(`${editor}?processTemplate=t1`);
		expect(name().value).toBe("Geändert");
	});

	it("starts the new template when the user agrees to drop the changes", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Geändert");

		fireEvent.click(byId(processBuilderTestIds.newButton));
		fireEvent.click(await screen.findByTestId(coreTestIds.modalConfirm));

		await waitFor(() => expect(host.where()).toBe(`${editor}?processTemplate=new`));
		await waitFor(() => expect(name().value).toBe(""));
	});

	it("asks before another template is opened from the list", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Geändert");

		fireEvent.click(byId(processBuilderTestIds.openButton));
		fireEvent.click(await screen.findByText("Zweite"));

		expect(await dialogText()).toContain("Ungespeicherte Änderungen an der Vorlage");
		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));
		await dialogGone();
		expect(host.where()).toBe(`${editor}?processTemplate=t1`);
	});

	it("asks before the user leaves for another tab", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Geändert");

		fireEvent.click(screen.getByTestId(coreTestIds.navTab("core", "overview")));

		expect(await dialogText()).toContain("Ungespeicherte Änderungen an der Vorlage");
		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));
		await dialogGone();
	});

	it("does not ask before „Neu“ when nothing changed", async () => {
		await openT1();

		fireEvent.click(byId(processBuilderTestIds.newButton));

		await waitFor(() => expect(host.where()).toBe(`${editor}?processTemplate=new`));
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});

	it("asks in the page itself before „Neu“ on a changed new template, which keeps the address", async () => {
		await startEditor(`${editor}?processTemplate=new`);
		type(processBuilderTestIds.nameField, "Halb fertig");

		fireEvent.click(byId(processBuilderTestIds.newButton));
		expect(await dialogText()).toContain("Ungespeicherte Änderungen an der Vorlage");
		fireEvent.click(screen.getByTestId(coreTestIds.modalConfirm));

		await waitFor(() => expect(name().value).toBe(""));
		expect(host.where()).toBe(`${editor}?processTemplate=new`);
	});

	it("opens another template from the list without a question when nothing changed", async () => {
		await openT1();

		fireEvent.click(byId(processBuilderTestIds.openButton));
		fireEvent.click(await screen.findByText("Zweite"));

		await waitFor(() => expect(host.where()).toBe(`${editor}?processTemplate=t2`));
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});
});
