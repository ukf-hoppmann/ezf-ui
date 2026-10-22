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
	created_at: string;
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
	const requests: Array<{ is_new: boolean; process_value_id: string; child_form: { form_id: string; form_value_id: string; parent_form_value_id: string; form_fields: Array<{ field_value: string | null }> } }> = [];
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
		form_fields: [field("desc", "str", { field_label: "Beschreibung", field_value: entry?.desc ?? null, field_options: [option("required_field")] })],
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
		"/getRecursiveFormById": (request: Request) => jsonAnswer([entryForm(saved.find((entry) => entry.form_value_id === param(request, "cfvid")))]),
		"/persistRecursiveProcessForm/": async (request: Request) => {
			const body = await request.json();
			requests.push(body);
			saved.unshift({ form_value_id: body.child_form.form_value_id, desc: body.child_form.form_fields[0].field_value, created_at: "2026-10-23 09:00:00" });
			return new Response(null);
		},
	};
	return { answers, requests, saved };
}

function Harness({ treeRef }: { treeRef: TreeRef }) {
	return (
		<ProcessSelectionProvider value={useProcessSelectionOfAddress()}>
			<ProcessView treeRef={treeRef} />
		</ProcessSelectionProvider>
	);
}

async function renderProcess(backend: Backend = {}) {
	const fake = fakeBackend(backend);
	await renderWithPatient(<Harness treeRef={savedTreeRef} />, {
		location: `${withPatient}&process=p-1&form=f-a`,
		guard: true,
		answers: fake.answers,
		otherPlugins: [activePlugin("process-manager", plugin, ["processes"])],
	});
	await screen.findByTestId(ids.subformRow("sub"));
	return fake;
}

const where = () => screen.getByTestId(locationTestId).textContent!;
const newKey = () => new URLSearchParams(where().split("?")[1]).get("form")!;
const addButton = () => screen.getByTestId(ids.subformAddButton("sub"));
const state = () => screen.getByTestId(ids.formState).getAttribute("data-state");
const desc = () => screen.findByTestId(ids.formField("desc")) as Promise<HTMLInputElement>;
const older: SavedEntry = { form_value_id: "v-old", desc: "Diabetes", created_at: "2026-10-12 14:03:00" };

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

	it("starts a new entry from the „+“ in the tree as well", async () => {
		await renderProcess({ entries: [older] });

		fireEvent.click(screen.getByTestId(ids.treeAddEntry("f-a", "sub")));

		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		expect(screen.getByTestId(ids.treeNode(newKey()))).toBeTruthy();
	});

	it("saves the new entry as an entry of the form, and it stays chosen in the reloaded tree", async () => {
		const { requests } = await renderProcess({ entries: [older] });
		fireEvent.click(addButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		const key = newKey();
		fireEvent.change(await desc(), { target: { value: "Asthma" } });

		fireEvent.click(screen.getByTestId(ids.formSaveButton));

		await waitFor(() => expect(requests).toHaveLength(1));
		expect(requests[0]).toMatchObject({ is_new: false, process_value_id: "p-1" });
		expect(requests[0]!.child_form).toMatchObject({ form_id: "f-child", form_value_id: key, parent_form_value_id: "v-f-a" });
		expect(requests[0]!.child_form.form_fields[0]!.field_value).toBe("Asthma");
		await waitFor(() => expect(screen.getByTestId(ids.treeSubformCount("f-a", "sub")).textContent).toBe("2"));
		await waitFor(() => expect(screen.queryByTestId(ids.treeUnsaved(key))).toBeNull());
		expect(screen.queryByTestId(ids.formDiscardButton)).toBeNull();
		expect(screen.getByTestId(ids.treeNode(key)).getAttribute("data-selected")).not.toBeNull();
		expect(newKey()).toBe(key);
		await waitFor(() => expect(state()).toBe("saved"));
		expect((await desc()).value).toBe("Asthma");
	});

	it("does not save an empty required field of the new entry", async () => {
		const { requests } = await renderProcess({ entries: [older] });
		fireEvent.click(addButton());
		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		await desc();

		fireEvent.click(screen.getByTestId(ids.formSaveButton));

		await waitFor(() => expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "warning" })));
		expect(requests).toEqual([]);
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
		expect(screen.queryByTestId(ids.treeAddEntry("f-a", "sub"))).toBeNull();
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
