import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { banners, coreTestIds, unsavedChanges } from "../../../../../src/core";
import { processBuilderTestIds } from "../../../../../src/plugins/process-builder";
import { editor, host, loadAnswers, resetHost, startEditor } from "../../../../helpers/processBuilderHost";
import { jsonAnswer } from "../../../../helpers/patientHost";

const byId = (id: string) => screen.getByTestId(id);
const input = (id: string) => byId(id) as HTMLInputElement;
const type = (id: string, value: string) => fireEvent.change(input(id), { target: { value } });
const name = () => input(processBuilderTestIds.nameField);
const save = () => fireEvent.click(byId(processBuilderTestIds.saveButton));
const dialogText = async () => (await screen.findByTestId(coreTestIds.modalMessage)).textContent ?? "";
const listRequests = () => host.backend.requests.filter((request) => new URL(request.url).pathname === "/getProcessListById").length;

async function openT1() {
	await startEditor(`${editor}?template=t1`);
	await waitFor(() => expect(name().value).toBe("Studie"));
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

	it("asks nothing and shows a hint without a template in the address", async () => {
		await startEditor(editor);

		expect(await screen.findByTestId(processBuilderTestIds.notice("none"))).toBeTruthy();
		expect(host.backend.requests.filter((r) => new URL(r.url).pathname !== "/getProcessListById")).toHaveLength(0);
	});

	it("loads the template with its inactive elements and shows its name and the label of its first form", async () => {
		await startEditor(`${editor}?template=t1`);

		await waitFor(() => expect(name().value).toBe("Studie"));
		expect(input(processBuilderTestIds.formLabelField).value).toBe("Basis");
		const asked = host.backend.requests.map((request) => decodeURIComponent(request.url.split("param=")[1] ?? ""));
		expect(asked).toContain("template=true&pid=t1&includeInactives=true");
		expect(asked).toContain("template=true&pid=t1&fid=f1&includeInactives=true");
		expect(asked).toContain("template=true&pid=t1&fid=c1&includeInactives=true");
	});

	it("shows a notice while loading, and a notice with a retry when the backend fails", async () => {
		let fail = true;
		await startEditor(`${editor}?template=t1`, { "/getProcessById": (request) => (fail ? new Response(null, { status: 500 }) : (loadAnswers["/getProcessById"] as (r: Request) => Response)(request)) });

		expect(await screen.findByTestId(processBuilderTestIds.notice("error"))).toBeTruthy();
		fail = false;
		fireEvent.click(byId(processBuilderTestIds.retryButton));
		await waitFor(() => expect(name().value).toBe("Studie"));
	});

	it("tells that a template does not exist", async () => {
		await startEditor(`${editor}?template=nope`);

		expect(await screen.findByTestId(processBuilderTestIds.notice("unknownTemplate"))).toBeTruthy();
	});

	it("starts an empty template with template=new", async () => {
		await startEditor(`${editor}?template=new`);

		expect(name().value).toBe("");
		expect(input(processBuilderTestIds.formLabelField).value).toBe("");
	});
});

describe("the editor of the process builder: saving", () => {
	beforeEach(() => {
		resetHost();
	});
	afterEach(() => {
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
		const before = listRequests();
		expect(before).toBeGreaterThan(0);

		type(processBuilderTestIds.nameField, "Neue Studie");
		save();

		await waitFor(() => expect(listRequests()).toBeGreaterThan(before));
	});

	it("shows the header over the editor and the hint „ungespeichert“ only while there are unsaved changes", async () => {
		await openT1();
		const header = byId(processBuilderTestIds.header);
		expect(header.contains(name())).toBe(true);
		for (const id of [processBuilderTestIds.newButton, processBuilderTestIds.openButton, processBuilderTestIds.modeToggle, processBuilderTestIds.saveButton]) {
			expect(header.contains(byId(id))).toBe(true);
		}
		expect(screen.queryByTestId(processBuilderTestIds.unsavedHint)).toBeNull();

		type(processBuilderTestIds.nameField, "Neue Studie");
		expect(byId(processBuilderTestIds.unsavedHint).textContent).toContain("ungespeichert");

		save();
		await waitFor(() => expect(screen.queryByTestId(processBuilderTestIds.unsavedHint)).toBeNull());
	});

	it("shows only „Neu“ and „Öffnen“ in the header while no template is opened", async () => {
		await startEditor(editor);

		const header = byId(processBuilderTestIds.header);
		expect(header.contains(byId(processBuilderTestIds.newButton))).toBe(true);
		expect(header.contains(byId(processBuilderTestIds.openButton))).toBe(true);
		expect(screen.queryByTestId(processBuilderTestIds.nameField)).toBeNull();
		expect(screen.queryByTestId(processBuilderTestIds.saveButton)).toBeNull();
	});

	it("is not dirty after a save: the core does not ask when the user leaves", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Neue Studie");
		expect(unsavedChanges.hasChanges()).toBe(true);

		save();

		await waitFor(() => expect(unsavedChanges.hasChanges()).toBe(false));
	});

	it("saves a new template and puts its id in the address in place of `new`, with the same draft", async () => {
		await startEditor(`${editor}?template=new`);
		type(processBuilderTestIds.nameField, "Frisch");
		type(processBuilderTestIds.formLabelField, "Erstes");

		save();

		await waitFor(() => expect(host.saved).toHaveLength(1));
		const [process] = host.saved[0]!.body as { process_id: string }[];
		await waitFor(() => expect(host.where()).toBe(`${editor}?template=${process!.process_id}`));
		expect(name().value).toBe("Frisch");
		expect(unsavedChanges.hasChanges()).toBe(false);
		// The session goes on: a second save sends the same template again, no new one.
		type(processBuilderTestIds.nameField, "Frisch 2");
		save();
		await waitFor(() => expect(host.saved).toHaveLength(2));
		expect((host.saved[1]!.body as { process_id: string }[])[0]!.process_id).toBe(process!.process_id);
	});

	it("does not send a template with problems, marks them, and warns", async () => {
		await startEditor(`${editor}?template=new`);
		const show = vi.spyOn(banners, "show");

		save();

		await waitFor(() => expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "warning" })));
		expect(host.saved).toHaveLength(0);
		expect(screen.getAllByText("Der Name darf nicht leer sein.")).toHaveLength(2);
		expect(name().getAttribute("aria-invalid")).toBe("true");
	});

	it("takes a mark away as soon as the problem is fixed", async () => {
		await startEditor(`${editor}?template=new`);
		save();
		await waitFor(() => expect(name().getAttribute("aria-invalid")).toBe("true"));

		type(processBuilderTestIds.nameField, "Name");

		expect(name().getAttribute("aria-invalid")).toBe("false");
	});

	it("does not accept the separator in a name or label", async () => {
		await startEditor(`${editor}?template=new`);

		type(processBuilderTestIds.nameField, "A|$|B");
		type(processBuilderTestIds.formLabelField, "|$|");

		expect(name().value).toBe("");
		expect(input(processBuilderTestIds.formLabelField).value).toBe("");
	});

	it("uses the separator of the settings of the plugin", async () => {
		await startEditor(`${editor}?template=new`, {}, "de", { nameSeparator: "##" });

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
		fireEvent.click(screen.getByTestId(coreTestIds.modalClose));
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
		expect(host.where()).toBe(`${editor}?template=t1`);
		expect(name().value).toBe("Geändert");
	});

	it("starts the new template when the user agrees to drop the changes", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Geändert");

		fireEvent.click(byId(processBuilderTestIds.newButton));
		fireEvent.click(await screen.findByTestId(coreTestIds.modalConfirm));

		await waitFor(() => expect(host.where()).toBe(`${editor}?template=new`));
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
		expect(host.where()).toBe(`${editor}?template=t1`);
	});

	it("asks before the user leaves for another tab", async () => {
		await openT1();
		type(processBuilderTestIds.nameField, "Geändert");

		fireEvent.click(screen.getByTestId(coreTestIds.navTab("patient", "overview")));

		expect(await dialogText()).toContain("Ungespeicherte Änderungen an der Vorlage");
		fireEvent.click(screen.getByTestId(coreTestIds.modalCancel));
		await dialogGone();
	});

	it("does not ask before „Neu“ when nothing changed", async () => {
		await openT1();

		fireEvent.click(byId(processBuilderTestIds.newButton));

		await waitFor(() => expect(host.where()).toBe(`${editor}?template=new`));
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});

	it("asks in the page itself before „Neu“ on a changed new template, which keeps the address", async () => {
		await startEditor(`${editor}?template=new`);
		type(processBuilderTestIds.nameField, "Halb fertig");

		fireEvent.click(byId(processBuilderTestIds.newButton));
		expect(await dialogText()).toContain("Ungespeicherte Änderungen an der Vorlage");
		fireEvent.click(screen.getByTestId(coreTestIds.modalConfirm));

		await waitFor(() => expect(name().value).toBe(""));
		expect(host.where()).toBe(`${editor}?template=new`);
	});

	it("opens another template from the list without a question when nothing changed", async () => {
		await openT1();

		fireEvent.click(byId(processBuilderTestIds.openButton));
		fireEvent.click(await screen.findByText("Zweite"));

		await waitFor(() => expect(host.where()).toBe(`${editor}?template=t2`));
		expect(screen.queryByTestId(coreTestIds.modal)).toBeNull();
	});
});
