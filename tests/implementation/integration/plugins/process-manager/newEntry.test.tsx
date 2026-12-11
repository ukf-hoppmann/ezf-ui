import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { banners, modals } from "../../../../../src/core";
import { plugin, processManagerTestIds } from "../../../../../src/plugins/process-manager";
import type { TreeRef } from "../../../../../src/plugins/process-manager/tree/processTree";
import { ProcessView } from "../../../../../src/plugins/process-manager/tree/ProcessView";
import type { Process } from "../../../../../src/plugins/process-manager/types";
import { ProcessSelectionProvider, useProcessSelectionOfAddress } from "../../../../../src/plugins/process-manager/tree/useProcessSelection";
import { activePlugin } from "../../../../helpers/fakePlugins";
import { anna, jsonAnswer, locationTestId, renderWithPatient } from "../../../../helpers/patientHost";
import { field, option } from "../../../../helpers/processManagerForms";

const page = "/process-manager/processes/process-manager/processes";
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
	/** What the tree says about the subform field: by default the saved entries, `null` as the backend gives a field without entries. */
	treeEntries?: SavedEntry[] | null;
}

const formHead = (extra: Record<string, unknown> = {}) => ({ form_id: "f-a", form_name: "f-a", form_label: "Aufnahme", form_position: 0, active: true, created_at: "2026-10-12 14:03:00", ...extra });

/** A fake backend with one main form `f-a` that has a subform field `sub` (entries `f-child`), and that keeps what is saved. */
function fakeBackend({ mainSaved = true, single = false, entries = [], treeEntries }: Backend = {}) {
	const saved = [...entries];
	/** Set to make the backend fail when an entry is asked for. */
	const control = { failEntries: false };
	const requests: SavedRequest[] = [];
	const param = (request: Request, name: string) => new URLSearchParams(new URL(request.url).searchParams.get("param") ?? "").get(name);
	const stub = (entry: SavedEntry) => ({ form_id: "f-child", form_value_id: entry.form_value_id, parent_form_value_id: "v-f-a", created_at: entry.created_at, active: true });
	const entryNode = (entry: SavedEntry) => ({
		form_id: "f-child",
		form_label: `Vorerkrankung : ${entry.created_at.slice(0, 16)}`,
		form_value_id: entry.form_value_id,
		parent_form_value_id: "v-f-a",
		active: true,
		form_fields: [
			{
				field_id: "deep",
				field_label: "Befunde",
				field_type: "form",
				active: true,
				child_form_id: "f-deep",
				child_forms: [{ form_id: "f-deep", form_label: "Befund", form_value_id: "v-deep", parent_form_value_id: entry.form_value_id, active: true }],
			},
		],
	});
	const treeAnswer = () => ({
		process_id: savedProcess.process_id,
		process_value_id: savedProcess.process_value_id,
		process_name: savedProcess.process_name,
		current_step: 1,
		forms: [
			{
				form_id: "f-a",
				form_label: "Aufnahme",
				form_position: 0,
				active: true,
				...(mainSaved ? { form_value_id: "v-f-a" } : {}),
				form_fields: [{ field_id: "sub", field_label: "Vorerkrankungen", field_type: "form", active: true, child_form_id: "f-child", field_options: single ? [option("single_child_formvalue")] : [], child_forms: treeEntries === undefined ? saved.map(entryNode) : treeEntries?.map(entryNode) ?? null }],
			},
		],
	});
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
		"/getTreeByProcessValueId": () => jsonAnswer(treeAnswer()),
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
		location: `${withPatient}&processValue=p-1&form=${form}`,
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

	it("greys out copying while the entry is not saved yet, and starts nothing", async () => {
		await renderProcess({ entries: [older] });
		fireEvent.click(addButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));

		expect((screen.getByTestId(ids.entryActionCopy) as HTMLButtonElement).disabled).toBe(true);
		const key = newKey();
		fireEvent.click(screen.getByTestId(ids.entryActionCopy));
		expect(newKey()).toBe(key);
	});

	it("says in the tooltip what copying will do", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		const copy = screen.getByTestId(ids.entryActionCopy).parentElement!;
		fireEvent.mouseOver(copy);
		expect((await screen.findByRole("tooltip", {}, { timeout: 2000 })).textContent).toBe("Create a new entry with the values of this entry");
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
		expect(where()).toBe(`${withPatient}&processValue=p-1&form=f-a`);
	});
});

describe("the subform field is built from the form alone", () => {
	const alert = vi.spyOn(modals, "alert");
	const confirm = vi.spyOn(modals, "confirm");

	beforeEach(() => {
		alert.mockReset().mockResolvedValue(undefined);
		confirm.mockReset().mockResolvedValue(true);
	});
	afterEach(cleanup);

	it("shows a field without entries of a saved form with 0 when the tree has it with child_forms null, and „New entry“ opens a new entry", async () => {
		await renderProcess({ treeEntries: null });

		expect(screen.getByTestId(ids.subformCount("sub")).textContent).toBe("0 entries");
		fireEvent.click(addButton());

		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		await desc();
		expect(state()).toBe("unsaved");
	});

	it("takes the number of entries from the form, not from the tree", async () => {
		await renderProcess({ entries: [older], treeEntries: [] });

		expect(screen.getByTestId(ids.subformCount("sub")).textContent).toBe("1 entry");
	});

	it("takes the button from the form: a field with only one entry shows „Open entry“ although the tree has none", async () => {
		await renderProcess({ single: true, entries: [older], treeEntries: [] });

		expect(addButton().textContent).toBe("Open entry");
	});

	it("shows the inner subform field of a new, unsaved entry with 0 entries", async () => {
		await renderProcess({ entries: [older] });
		fireEvent.click(addButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));

		expect((await screen.findByTestId(ids.subformCount("deep"))).textContent).toBe("0 entries");
		expect(screen.getByTestId(ids.subformAddButton("deep")).textContent).toBe("New entry");
	});

	it("shows the inner subform field of a copy with 0 entries, as its entries are not copied", async () => {
		await renderProcess({ entries: [older] }, "v-old");
		expect((await screen.findByTestId(ids.subformCount("deep"))).textContent).toBe("1 entry");

		fireEvent.click(screen.getByTestId(ids.entryActionCopy));

		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		await waitFor(() => expect(screen.getByTestId(ids.subformCount("deep")).textContent).toBe("0 entries"));
	});
});

describe("copying an entry", () => {
	const alert = vi.spyOn(modals, "alert");
	const confirm = vi.spyOn(modals, "confirm");
	const show = vi.spyOn(banners, "show");
	const copyButton = () => screen.getByTestId(ids.entryActionCopy);
	const code = () => screen.findByTestId(ids.formField("code")) as Promise<HTMLInputElement>;
	const extensionRequests = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/getFieldExtension");

	beforeEach(() => {
		alert.mockReset().mockResolvedValue(undefined);
		confirm.mockReset().mockResolvedValue(true);
		show.mockReset().mockReturnValue({ update: vi.fn(), close: vi.fn() });
	});
	afterEach(cleanup);

	it("offers copying in the head of the form for a saved entry, and not for a main form", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		expect((copyButton() as HTMLButtonElement).disabled).toBe(false);
		cleanup();

		await renderProcess({ entries: [older] });
		expect(screen.queryByTestId(ids.entryActionCopy)).toBeNull();
	});

	it("has no „Copy“ button in the form any more", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		expect(screen.queryByRole("button", { name: "Copy" })).toBeNull();
	});

	it("has no copy symbol in a field with only one entry", async () => {
		await renderProcess({ single: true, entries: [older] }, "v-old");

		expect(screen.queryByTestId(ids.entryActionCopy)).toBeNull();
	});

	it("copies the shown entry from the bar in the head of the form as well: the view moves to the copy, which has the values of the original", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		fireEvent.click(copyButton());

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
	const panel = () => getComputedStyle(screen.getByTestId(ids.processListPanel).parentElement!);

	it("sizes itself to its content, never narrower than 240 pixels and never wider than half of the page", async () => {
		await renderProcess({ entries: [older] });

		expect(panel().width).toBe("max-content");
		expect(panel().minWidth).toBe("240px");
		expect(panel().maxWidth).toBe("50%");
	});

	it("takes the width of the bar between the tree and the form, within the least width, and sizes itself again after a double click", async () => {
		await renderProcess({ entries: [older] });
		const handle = screen.getByTestId(ids.treeResizeHandle);

		fireEvent.keyDown(handle, { key: "ArrowRight" });
		await waitFor(() => expect(panel().width).toMatch(/^\d+px$/));
		for (let step = 0; step < 40; step++) fireEvent.keyDown(handle, { key: "ArrowLeft" });
		await waitFor(() => expect(panel().width).toBe("240px"));
		expect(panel().maxWidth).toBe("50%");

		fireEvent.doubleClick(handle);

		await waitFor(() => expect(panel().width).toBe("max-content"));
	});

	it("has no labels and no bar of actions above the cards, only the card for a new process and the sort button; the bar of actions stands in the head of the form", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		const panel = screen.getByTestId(ids.processListPanel);
		expect(panel.contains(screen.getByTestId(ids.newProcessCard))).toBe(true);
		expect(panel.contains(screen.getByTestId(ids.processSortButton))).toBe(true);
		expect(screen.queryByTestId("process-manager.process-list-heading")).toBeNull();
		expect(screen.queryByTestId("process-manager.process-list-forms-heading")).toBeNull();
		expect(panel.contains(screen.getByTestId(ids.entryActions))).toBe(false);
		expect(screen.getByTestId(ids.formPanel).contains(screen.getByTestId(ids.entryActions))).toBe(true);
		expect(screen.getAllByTestId(ids.entryActions)).toHaveLength(1);
	});

	it("keeps the head with its buttons outside the part that scrolls; the cards and the tree scroll", async () => {
		await renderProcess({ entries: [older] }, "v-old");

		const scroll = screen.getByTestId(ids.processListScroll);
		expect(scroll.contains(screen.getByTestId(ids.processCard("p-1")))).toBe(true);
		expect(scroll.contains(screen.getByTestId(ids.processTree))).toBe(true);
		expect(scroll.contains(screen.getByTestId(ids.newProcessCard))).toBe(false);
		expect(scroll.contains(screen.getByTestId(ids.processSortButton))).toBe(false);
		expect(getComputedStyle(screen.getByTestId(ids.processListPanel)).overflow).toBe("hidden");
		expect(getComputedStyle(scroll).overflowY).toBe("auto");
	});
});

