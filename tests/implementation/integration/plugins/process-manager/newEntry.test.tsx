import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { banners, modals } from "../../../../../src/core";
import { plugin, processManagerTestIds } from "../../../../../src/plugins/process-manager";
import type { TreeRef } from "../../../../../src/plugins/process-manager/buildProcessTree";
import { ProcessView } from "../../../../../src/plugins/process-manager/ProcessView";
import type { Process } from "../../../../../src/plugins/process-manager/types";
import { ProcessSelectionProvider, useProcessSelectionOfAddress } from "../../../../../src/plugins/process-manager/useProcessSelection";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";
import { field, option } from "../../../../helpers/processManagerForms";

const page = "/patient/details/process-manager/processes";
const withPatient = `${page}?piz=${anna.primary_hospital_id}`;
const ids = processManagerTestIds;
const savedProcess: Process = { process_id: "t-1", process_name: "Aufnahme", process_value_id: "p-1", current_step: 1, changed_at: "2026-10-12 14:03:00", created_at: "2026-10-12 14:03:00" };
const savedTreeRef: TreeRef = { template: false, pid: "p-1" };

interface SavedEntry {
	form_value_id: string;
	desc: string;
	code: string;
	created_at: string;
}

/** The body of a request to `persistRecursiveProcessForm/` as far as the tests read it. */
interface SavedRequest {
	is_new: boolean;
	process_value_id: string;
	child_form: { form_id: string; form_value_id: string; parent_form_value_id: string; form_fields: Array<{ field_id: string; field_value: string | null; child_forms?: unknown[] | null }> };
}

interface Backend {
	/** The main form is saved (has a `form_value_id`). */
	mainSaved?: boolean;
	/** The subform field takes only one entry. */
	single?: boolean;
	entries?: SavedEntry[];
}

const formHead = (extra: Record<string, unknown> = {}) => ({ form_id: "f-a", form_name: "f-a", form_label: "Aufnahme", form_position: 0, active: true, created_at: "2026-10-12 14:03:00", ...extra });

/** A fake backend with one main form `f-a` that has a subform field `sub` (entries `f-child`), and that keeps what is saved. */
function fakeBackend({ mainSaved = true, single = false, entries = [] }: Backend = {}) {
	const saved = [...entries];
	/** Set to make the backend fail when an entry is asked for. */
	const control = { failEntries: false };
	const requests: SavedRequest[] = [];
	const param = (request: Request, name: string) => new URLSearchParams(new URL(request.url).searchParams.get("param") ?? "").get(name);
	const stub = (entry: SavedEntry) => ({ form_id: "f-child", form_value_id: entry.form_value_id, parent_form_value_id: "v-f-a", created_at: entry.created_at, active: true });
	const entryForm = (entry: SavedEntry | undefined) => ({
		form_id: "f-child",
		form_name: "f-child",
		form_label: "Vorerkrankung",
		form_position: 0,
		active: true,
		created_at: entry?.created_at ?? "",
		...(entry ? { form_value_id: entry.form_value_id, parent_form_value_id: "v-f-a" } : {}),
		form_fields: [
			field("desc", "str", { field_label: "Beschreibung", field_value: entry?.desc ?? null, field_options: [option("required_field")] }),
			field("code", "str", { field_label: "Kennung", field_order: 1, field_value: entry?.code ?? null, field_options: [option("unique_fieldvalue")] }),
			field("deep", "form", {
				field_label: "Befunde",
				field_order: 2,
				child_form_id: "f-deep",
				child_forms: entry ? [{ form_id: "f-deep", form_name: "f-deep", form_label: "Befund", form_position: 0, form_value_id: "v-deep", parent_form_value_id: entry.form_value_id, created_at: "2026-10-13 09:00:00", active: true }] : null,
			}),
		],
	});
	const subField = field("sub", "form", {
		field_label: "Vorerkrankungen",
		field_order: 1,
		child_form_id: "f-child",
		field_options: single ? [option("single_child_formvalue")] : [],
	});

	const answers = {
		"/getPatientList": () => jsonAnswer([anna]),
		"/getProcessListById": () => jsonAnswer([savedProcess]),
		"/getProcessById": () => jsonAnswer({ ...savedProcess, forms: [formHead(mainSaved ? { form_value_id: "v-f-a" } : {})] }),
		"/getFormById": (request: Request) => {
			if (param(request, "fid") === "f-child") return jsonAnswer(entryForm(undefined));
			const withValues = param(request, "template") === "false";
			return jsonAnswer({
				...formHead(mainSaved ? { form_value_id: "v-f-a" } : {}),
				form_fields: [field("name", "str", { field_label: "Name", field_value: "Müller" }), { ...subField, child_forms: withValues ? saved.map(stub) : null }],
			});
		},
		"/getFieldExtension": () => jsonAnswer({ unique_field_values: [["A-1"]] }),
		"/getRecursiveFormById": (request: Request) => (control.failEntries ? new Response(null, { status: 500 }) : jsonAnswer([entryForm(saved.find((entry) => entry.form_value_id === param(request, "cfvid")))])),
		"/persistRecursiveProcessForm/": async (request: Request) => {
			const body = await request.json();
			requests.push(body);
			saved.unshift({ form_value_id: body.child_form.form_value_id, desc: body.child_form.form_fields[0].field_value, code: body.child_form.form_fields[1].field_value, created_at: "2026-10-23 09:00:00" });
			return new Response(null);
		},
	};
	return { answers, saved: requests, entries: saved, control };
}

function Harness({ treeRef }: { treeRef: TreeRef }) {
	return (
		<ProcessSelectionProvider value={useProcessSelectionOfAddress()}>
			<ProcessView treeRef={treeRef} />
		</ProcessSelectionProvider>
	);
}

async function renderProcess(backend: Backend = {}, form = "f-a") {
	const fake = fakeBackend(backend);
	const host = await renderWithPatient(<Harness treeRef={savedTreeRef} />, {
		location: `${withPatient}&process=p-1&form=${form}`,
		guard: true,
		answers: fake.answers,
		otherPlugins: [activePlugin("process-manager", plugin, ["processes"])],
	});
	await screen.findByTestId(form === "f-a" ? ids.subformRow("sub") : ids.formState);
	return { ...fake, requests: host.requests };
}

const where = () => screen.getByTestId(locationTestId).textContent!;
const newKey = () => new URLSearchParams(where().split("?")[1]).get("form")!;
const addButton = () => screen.getByTestId(ids.subformAddButton("sub"));
const state = () => screen.getByTestId(ids.formState).getAttribute("data-state");
const desc = () => screen.findByTestId(ids.formField("desc")) as Promise<HTMLInputElement>;
const older: SavedEntry = { form_value_id: "v-old", desc: "Diabetes", code: "A-1", created_at: "2026-10-12 14:03:00" };

describe("starting an entry of a subform field", () => {
	const alert = vi.spyOn(modals, "alert");
	const confirm = vi.spyOn(modals, "confirm");
	const show = vi.spyOn(banners, "show");

	beforeEach(() => {
		alert.mockReset().mockResolvedValue(undefined);
		confirm.mockReset().mockResolvedValue(true);
		show.mockReset().mockReturnValue({ update: vi.fn(), close: vi.fn() });
	});
	afterEach(cleanup);

	it("shows the field in the form with the number of its entries", async () => {
		await renderProcess({ entries: [older] });

		expect(screen.getByTestId(ids.subformCount("sub")).textContent).toBe("1 entry");
		expect(addButton().textContent).toBe("New entry");
	});

	it("starts a new entry from the button: it hangs in the tree as unsaved and its empty form opens", async () => {
		await renderProcess({ entries: [older] });

		fireEvent.click(addButton());

		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		const key = newKey();
		expect(screen.getByTestId(ids.treeNode(key)).textContent).toContain("Vorerkrankungen new");
		expect(screen.getByTestId(ids.treeUnsaved(key))).toBeTruthy();
		expect((await desc()).value).toBe("");
		expect(state()).toBe("unsaved");
		expect(screen.getByTestId(ids.formDiscardButton)).toBeTruthy();
		expect(screen.getByTestId(ids.treeSubformCount("f-a", "sub")).textContent).toBe("1");
	});

	it.each(["tree", "list"] as const)("starts a new entry from the „+“ in the bar of actions above the %s", async (place) => {
		await renderProcess({ entries: [older] });

		fireEvent.click(screen.getByTestId(ids.entryActionAdd(place)));

		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		expect(screen.getByTestId(ids.treeNode(newKey()))).toBeTruthy();
	});

	it("greys out „+“ and copying while the entry is not saved yet, and starts nothing", async () => {
		await renderProcess({ entries: [older] });
		fireEvent.click(addButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));

		expect((screen.getByTestId(ids.entryActionCopy("tree")) as HTMLButtonElement).disabled).toBe(true);
		expect((screen.getByTestId(ids.entryActionCopy("form")) as HTMLButtonElement).disabled).toBe(true);
		const key = newKey();
		fireEvent.click(screen.getByTestId(ids.entryActionCopy("tree")));
		expect(newKey()).toBe(key);
	});

	it("says in the tooltips what copying and „+“ will do", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		const copy = screen.getByTestId(ids.entryActionCopy("form")).parentElement!;
		fireEvent.mouseOver(copy);
		expect((await screen.findByRole("tooltip", {}, { timeout: 2000 })).textContent).toBe("Create a new entry with the values of this entry");
		fireEvent.mouseOut(copy);
		fireEvent.mouseOver(screen.getByTestId(ids.entryActionAdd("tree")).parentElement!);
		await waitFor(() => expect(screen.getByRole("tooltip").textContent).toBe("Add a new entry to “Befunde”"), { timeout: 2000 });
	});

	it("names the shown form above the form", async () => {
		await renderProcess({ entries: [older] });

		expect(screen.getByTestId(ids.formTitle).textContent).toBe("Aufnahme");
	});

	it("saves the new entry as an entry of the form, and it stays chosen in the reloaded tree", async () => {
		const { saved } = await renderProcess({ entries: [older] });
		fireEvent.click(addButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		const key = newKey();
		fireEvent.change(await desc(), { target: { value: "Asthma" } });

		fireEvent.click(screen.getByTestId(ids.formSaveButton));

		await waitFor(() => expect(saved).toHaveLength(1));
		expect(saved[0]).toMatchObject({ is_new: false, process_value_id: "p-1" });
		expect(saved[0]!.child_form).toMatchObject({ form_id: "f-child", form_value_id: key, parent_form_value_id: "v-f-a" });
		expect(saved[0]!.child_form.form_fields[0]!.field_value).toBe("Asthma");
		await waitFor(() => expect(screen.getByTestId(ids.treeSubformCount("f-a", "sub")).textContent).toBe("2"));
		await waitFor(() => expect(screen.queryByTestId(ids.treeUnsaved(key))).toBeNull());
		expect(screen.queryByTestId(ids.formDiscardButton)).toBeNull();
		expect(screen.getByTestId(ids.treeNode(key)).getAttribute("data-selected")).not.toBeNull();
		expect(newKey()).toBe(key);
		await waitFor(() => expect(state()).toBe("saved"));
		expect((await desc()).value).toBe("Asthma");
	});

	it("does not save an empty required field of the new entry", async () => {
		const { saved } = await renderProcess({ entries: [older] });
		fireEvent.click(addButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		await desc();

		fireEvent.click(screen.getByTestId(ids.formSaveButton));

		await waitFor(() => expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "warning" })));
		expect(saved).toEqual([]);
	});

	it("discards the new entry: it leaves the tree and the view goes back to the form", async () => {
		await renderProcess({ entries: [older] });
		fireEvent.click(addButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		const key = newKey();

		fireEvent.click(await screen.findByTestId(ids.formDiscardButton));

		await waitFor(() => expect(newKey()).toBe("f-a"));
		expect(screen.queryByTestId(ids.treeNode(key))).toBeNull();
		expect(screen.getByTestId(ids.subformCount("sub")).textContent).toBe("1 entry");
	});

	it("drops an untouched new entry silently when another node is chosen", async () => {
		await renderProcess({ entries: [older] });
		fireEvent.click(addButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		const key = newKey();

		fireEvent.click(screen.getByTestId(ids.treeNode("v-old")));

		await waitFor(() => expect(newKey()).toBe("v-old"));
		expect(screen.queryByTestId(ids.treeNode(key))).toBeNull();
		expect(confirm).not.toHaveBeenCalled();
	});

	it("asks before a new entry with typed text is left", async () => {
		confirm.mockResolvedValue(false);
		await renderProcess({ entries: [older] });
		fireEvent.click(addButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		const key = newKey();
		fireEvent.change(await desc(), { target: { value: "Asthma" } });

		fireEvent.click(screen.getByTestId(ids.treeNode("v-old")));

		await waitFor(() => expect(confirm).toHaveBeenCalled());
		expect(newKey()).toBe(key);
		expect(screen.getByTestId(ids.treeNode(key))).toBeTruthy();
	});

	it("offers only to open the entry of a field with only one entry, and goes there", async () => {
		await renderProcess({ single: true, entries: [older] });

		expect(addButton().textContent).toBe("Open entry");
		expect(screen.queryByTestId(ids.entryActionAdd("tree"))).toBeNull();
		fireEvent.click(addButton());

		await waitFor(() => expect(newKey()).toBe("v-old"));
		expect(screen.queryByTestId(ids.formDiscardButton)).toBeNull();
	});

	it("offers „New entry“ in a field with only one entry as long as it has none", async () => {
		await renderProcess({ single: true });

		expect(addButton().textContent).toBe("New entry");
		fireEvent.click(addButton());

		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
	});

	it("tells the user to save the form first when it is not saved yet, and starts nothing", async () => {
		await renderProcess({ mainSaved: false });

		fireEvent.click(addButton());

		await waitFor(() => expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "warning", title: "Save first" })));
		expect(where()).toBe(`${withPatient}&process=p-1&form=f-a`);
	});
});

describe("copying an entry", () => {
	const alert = vi.spyOn(modals, "alert");
	const confirm = vi.spyOn(modals, "confirm");
	const show = vi.spyOn(banners, "show");
	const copyButton = (place: "tree" | "form" = "tree") => screen.getByTestId(ids.entryActionCopy(place));
	const code = () => screen.findByTestId(ids.formField("code")) as Promise<HTMLInputElement>;
	const extensionRequests = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/getFieldExtension");

	beforeEach(() => {
		alert.mockReset().mockResolvedValue(undefined);
		confirm.mockReset().mockResolvedValue(true);
		show.mockReset().mockReturnValue({ update: vi.fn(), close: vi.fn() });
	});
	afterEach(cleanup);

	it("offers copying in the bar of the tree and of the form for a saved entry, and not for a main form", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		expect((copyButton("tree") as HTMLButtonElement).disabled).toBe(false);
		expect((copyButton("form") as HTMLButtonElement).disabled).toBe(false);
		cleanup();

		await renderProcess({ entries: [older] });
		expect(screen.queryByTestId(ids.entryActionCopy("tree"))).toBeNull();
		expect(screen.queryByTestId(ids.entryActionCopy("form"))).toBeNull();
	});

	it("has no „Copy“ button in the form any more", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		expect(screen.queryByRole("button", { name: "Copy" })).toBeNull();
	});

	it("has no copy symbol in a field with only one entry", async () => {
		await renderProcess({ single: true, entries: [older] }, "v-old");

		expect(screen.queryByTestId(ids.entryActionCopy("tree"))).toBeNull();
		expect(screen.queryByTestId(ids.entryActionCopy("form"))).toBeNull();
	});

	it("copies the shown entry from the bar in the head of the form as well: the view moves to the copy, which has the values of the original", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		fireEvent.click(copyButton("form"));

		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		expect(((await desc()) as HTMLInputElement).value).toBe("Diabetes");
	});

	it("tells the user when the entry cannot be loaded for the copy, and starts no copy", async () => {
		const { control } = await renderProcess({ entries: [older] }, "v-old");
		control.failEntries = true;

		fireEvent.click(copyButton());

		await waitFor(() => expect(alert).toHaveBeenCalledWith(expect.objectContaining({ severity: "error", title: "Cannot copy" })));
		expect(newKey()).toBe("v-old");
	});

	it("starts an unsaved copy with the values of the original, chosen and marked in the tree", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		fireEvent.click(copyButton());

		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		const key = newKey();
		expect(screen.getByTestId(ids.treeNode(key)).textContent).toContain("Vorerkrankungen new");
		expect(screen.getByTestId(ids.treeUnsaved(key))).toBeTruthy();
		expect(((await desc()) as HTMLInputElement).value).toBe("Diabetes");
		expect((await code()).value).toBe("A-1");
		expect(state()).toBe("unsaved");
		expect(screen.getByTestId(ids.formDiscardButton)).toBeTruthy();
		expect(copyButton()).toHaveProperty("disabled", true);
		expect(key).toMatch(/^[0-9a-f-]{36}$/);
		expect(screen.getByTestId(ids.treeSubformCount("f-a", "sub")).textContent).toBe("1");
	});

	it("loads the taken values of the copy at once and marks the value that the original already has", async () => {
		const { requests } = await renderProcess({ entries: [older] }, "v-old");

		fireEvent.click(copyButton());

		await waitFor(() => expect(screen.getByTestId(ids.formFieldError("code"))).toBeTruthy());
		const [asked] = extensionRequests(requests).slice(-1);
		expect(new URL(asked!.url).searchParams.get("param")).toBe("fieldId=code&formId=f-child&optionNames=unique_fieldvalue");
	});

	it("saves the copy as a new entry with its own id, with the values of the original and no entries of its own subforms", async () => {
		const { saved } = await renderProcess({ entries: [older] }, "v-old");
		fireEvent.click(copyButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		const key = newKey();
		fireEvent.change(await code(), { target: { value: "B-9" } });

		fireEvent.click(screen.getByTestId(ids.formSaveButton));

		await waitFor(() => expect(saved).toHaveLength(1));
		expect(saved[0]).toMatchObject({ is_new: false, process_value_id: "p-1" });
		expect(saved[0]!.child_form).toMatchObject({ form_id: "f-child", form_value_id: key, parent_form_value_id: "v-f-a" });
		const fields = Object.fromEntries(saved[0]!.child_form.form_fields.map((entry) => [entry.field_id, entry]));
		expect(fields.desc!.field_value).toBe("Diabetes");
		expect(fields.code!.field_value).toBe("B-9");
		expect(fields.deep!.child_forms).toEqual([]);
		await waitFor(() => expect(screen.getByTestId(ids.treeSubformCount("f-a", "sub")).textContent).toBe("2"));
		await waitFor(() => expect(screen.queryByTestId(ids.treeUnsaved(key))).toBeNull());
		expect(newKey()).toBe(key);
	});

	it("does not save the copy while it still has the value that is taken", async () => {
		const { saved } = await renderProcess({ entries: [older] }, "v-old");
		fireEvent.click(copyButton());
		await waitFor(() => expect(screen.getByTestId(ids.formFieldError("code"))).toBeTruthy());

		fireEvent.click(screen.getByTestId(ids.formSaveButton));

		await waitFor(() => expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "warning" })));
		expect(saved).toEqual([]);
	});

	it("discards the copy: it leaves the tree and the view goes back to the original", async () => {
		await renderProcess({ entries: [older] }, "v-old");
		fireEvent.click(copyButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		const key = newKey();

		fireEvent.click(await screen.findByTestId(ids.formDiscardButton));

		await waitFor(() => expect(newKey()).toBe("f-a"));
		expect(screen.queryByTestId(ids.treeNode(key))).toBeNull();
	});

	it("starts no copy and leaves nothing in the tree when the user declines to drop unsaved changes of the original", async () => {
		confirm.mockResolvedValue(false);
		await renderProcess({ entries: [older] }, "v-old");
		fireEvent.change(await desc(), { target: { value: "Diabetes Typ 2" } });

		fireEvent.click(copyButton());

		await waitFor(() => expect(confirm).toHaveBeenCalled());
		expect(newKey()).toBe("v-old");
		expect(screen.getByTestId(ids.treeSubformCount("f-a", "sub")).textContent).toBe("1");
		expect(screen.queryAllByTestId(/^process-manager\.tree-unsaved\./).length).toBe(1);
	});
});

describe("the tree panel", () => {
	afterEach(cleanup);
	const panelWidth = () => getComputedStyle(screen.getByTestId(ids.treePanel).parentElement!).width;

	it("changes its width with the bar between the tree and the form, within its limits", async () => {
		await renderProcess({ entries: [older] });
		expect(panelWidth()).toBe("320px");
		const handle = screen.getByTestId(ids.treeResizeHandle);

		fireEvent.keyDown(handle, { key: "ArrowRight" });
		await waitFor(() => expect(panelWidth()).toBe("336px"));
		for (let step = 0; step < 40; step++) fireEvent.keyDown(handle, { key: "ArrowLeft" });

		await waitFor(() => expect(panelWidth()).toBe("240px"));
	});

	it("keeps the head of the tree with its actions outside the part that scrolls", async () => {
		await renderProcess({ entries: [older] });

		const scroll = screen.getByTestId(ids.treeScroll);
		expect(scroll.contains(screen.getByTestId(ids.processTree))).toBe(true);
		expect(scroll.contains(screen.getByTestId(ids.entryActions("tree")))).toBe(false);
		expect(screen.getByTestId(ids.treePanel).contains(screen.getByTestId(ids.entryActions("tree")))).toBe(true);
		expect(getComputedStyle(screen.getByTestId(ids.treePanel)).overflow).toBe("hidden");
		expect(getComputedStyle(scroll).overflowY).toBe("auto");
	});

	it("has the „+“ for a new entry in the bars above the tree and the list of the processes, but not in the head of the form, where the field has its own button", async () => {
		await renderProcess({ entries: [older] });

		expect(screen.getByTestId(ids.entryActionAdd("tree"))).toBeTruthy();
		expect(screen.getByTestId(ids.entryActionAdd("list"))).toBeTruthy();
		expect(screen.queryByTestId(ids.entryActionAdd("form"))).toBeNull();
		expect(screen.getByTestId(ids.subformAddButton("sub"))).toBeTruthy();
	});

	it("labels the two rows of buttons in the list of the processes: „Prozesse“ with the buttons for processes, below it „Formulare“ with the actions for the form", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		const processes = screen.getByTestId(ids.processListHeading);
		const forms = screen.getByTestId(ids.processListFormsHeading);
		const actions = screen.getByTestId(ids.entryActions("list"));
		const newProcess = screen.getByTestId(ids.templatePickerButton);
		const collapse = screen.getByTestId(ids.collapseAllButton);
		const follows = (first: HTMLElement, second: HTMLElement) => (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
		expect(processes.textContent).toBe("Processes");
		expect(forms.textContent).toBe("Forms");
		// Each row has its heading, then its buttons; the rows stand one below the other.
		expect(follows(processes, newProcess)).toBe(true);
		expect(processes.parentElement!.contains(newProcess)).toBe(true);
		expect(processes.parentElement!.contains(collapse)).toBe(true);
		expect(forms.parentElement!.contains(actions)).toBe(true);
		expect(follows(processes, forms)).toBe(true);
		expect(follows(newProcess, forms)).toBe(true);
		expect(screen.getByTestId(ids.processListPanel).contains(actions)).toBe(true);
		expect(screen.getByTestId(ids.entryActionCopy("list"))).toBeTruthy();
	});

	it("keeps the head of the list with its buttons outside the part that scrolls", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		const scroll = screen.getByTestId(ids.processListScroll);
		expect(scroll.contains(screen.getByTestId(ids.treeRoot("p-1")))).toBe(true);
		expect(scroll.contains(screen.getByTestId(ids.entryActions("list")))).toBe(false);
		expect(scroll.contains(screen.getByTestId(ids.templatePickerButton))).toBe(false);
		expect(getComputedStyle(screen.getByTestId(ids.processListPanel)).overflow).toBe("hidden");
		expect(getComputedStyle(scroll).overflowY).toBe("auto");
	});

	it("copies from the bar above the list of the processes as well", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		fireEvent.click(screen.getByTestId(ids.entryActionCopy("list")));

		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		expect(((await desc()) as HTMLInputElement).value).toBe("Diabetes");
	});
});

