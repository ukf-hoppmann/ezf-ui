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
import { field } from "../../../../helpers/processManagerForms";

/*
 * The case of the report: process „Organoids“, form „Freeze Organoids“ → field „Aliquots“ → entry form
 * „Aliquot“ → field „Passage Form“. The form on the right is built from getFormById / getRecursiveFormById
 * alone; the tree is the one of the backend after NEW-baum-leere-formfelder: a form field without entries
 * comes with `child_forms: null`.
 */

const ids = processManagerTestIds;
const withPatient = `/process-manager/processes/process-manager/processes?piz=${anna.primary_hospital_id}`;
const savedProcess: Process = { process_id: "t-1", process_name: "Organoids", process_value_id: "p-1", current_step: 1, changed_at: "2026-10-12 14:03:00", created_at: "2026-10-12 14:03:00" };
const savedRef: TreeRef = { template: false, pid: "p-1" };
const templateRef: TreeRef = { template: true, pid: "t-1" };

const head = (form_id: string, form_label: string, extra: Record<string, unknown> = {}) => ({ form_id, form_name: form_id, form_label, form_position: 0, active: true, created_at: "2026-10-12 14:03:00", ...extra });

/** A fake backend that keeps the saved aliquots; `freezeSaved` tells whether the form „Freeze Organoids“ has values. */
function fakeBackend({ freezeSaved }: { freezeSaved: boolean }) {
	const aliquots: Array<{ form_value_id: string; name: string }> = [];
	const saves: Array<{ path: string; body: { child_form?: { form_value_id: string } } }> = [];
	const param = (request: Request, name: string) => new URLSearchParams(new URL(request.url).searchParams.get("param") ?? "").get(name);
	const aliquotsField = (withEntries: boolean) =>
		field("aliquots", "form", {
			field_label: "Aliquots",
			field_order: 1,
			child_form_id: "f-aliquot",
			...(withEntries && aliquots.length > 0 ? { child_forms: aliquots.map((entry) => head("f-aliquot", "Aliquot", { form_value_id: entry.form_value_id, parent_form_value_id: "v-freeze" })) } : {}),
		});
	const passageField = field("passage", "form", { field_label: "Passage Form", field_order: 1, child_form_id: "f-passage" });
	const treeAnswer = () => ({
		process_id: savedProcess.process_id,
		process_value_id: savedProcess.process_value_id,
		process_name: savedProcess.process_name,
		current_step: 1,
		forms: [
			{
				form_id: "f-freeze",
				form_label: "Freeze Organoids",
				form_position: 0,
				active: true,
				...(freezeSaved ? { form_value_id: "v-freeze" } : {}),
				form_fields: [
					{
						field_id: "aliquots",
						field_label: "Aliquots",
						field_type: "form",
						active: true,
						child_form_id: "f-aliquot",
						child_forms: aliquots.length
							? aliquots.map((entry) => ({
									form_id: "f-aliquot",
									form_label: `Aliquot : ${entry.name}`,
									form_value_id: entry.form_value_id,
									parent_form_value_id: "v-freeze",
									active: true,
									form_fields: [{ field_id: "passage", field_label: "Passage Form", field_type: "form", active: true, child_form_id: "f-passage", child_forms: null }],
								}))
							: null,
					},
				],
			},
		],
	});
	const answers = {
		"/getPatientList": () => jsonAnswer([anna]),
		"/getProcessListById": () => jsonAnswer([savedProcess]),
		"/getTreeByProcessValueId": () => jsonAnswer(treeAnswer()),
		"/getTreeByProcessId": () => jsonAnswer({ ...savedProcess, process_value_id: undefined, forms: [{ ...head("f-freeze", "Freeze Organoids"), form_fields: [aliquotsField(false)] }] }),
		"/getProcessById": () => jsonAnswer({ ...savedProcess, forms: [head("f-freeze", "Freeze Organoids", freezeSaved ? { form_value_id: "v-freeze" } : {})] }),
		"/getFormById": (request: Request) => {
			if (param(request, "fid") === "f-aliquot") return jsonAnswer(head("f-aliquot", "Aliquot", { form_fields: [field("name", "str", { field_label: "Name" }), passageField] }));
			const saved = param(request, "template") === "false";
			return jsonAnswer(head("f-freeze", "Freeze Organoids", { ...(saved && freezeSaved ? { form_value_id: "v-freeze" } : {}), form_fields: [field("note", "str", { field_label: "Notiz" }), aliquotsField(saved)] }));
		},
		"/getRecursiveFormById": (request: Request) => {
			const entry = aliquots.find((candidate) => candidate.form_value_id === param(request, "cfvid"));
			return jsonAnswer([head("f-aliquot", "Aliquot", { form_value_id: entry?.form_value_id, parent_form_value_id: "v-freeze", form_fields: [field("name", "str", { field_label: "Name", field_value: entry?.name ?? null }), passageField] })]);
		},
		"/getFieldExtension": () => jsonAnswer({ unique_field_values: [] }),
		"/persistProcessForm/": async (request: Request) => {
			saves.push({ path: "persistProcessForm/", body: await request.json() });
			return new Response(null);
		},
		"/persistRecursiveProcessForm/": async (request: Request) => {
			const body = await request.json();
			saves.push({ path: "persistRecursiveProcessForm/", body });
			aliquots.unshift({ form_value_id: body.child_form.form_value_id, name: body.child_form.form_fields[0].field_value ?? "" });
			return new Response(null);
		},
	};
	return { answers, saves };
}

function Harness({ treeRef }: { treeRef: TreeRef }) {
	return (
		<ProcessSelectionProvider value={useProcessSelectionOfAddress()}>
			<ProcessView treeRef={treeRef} />
		</ProcessSelectionProvider>
	);
}

async function renderOrganoids(treeRef: TreeRef, backend: { freezeSaved: boolean }) {
	const fake = fakeBackend(backend);
	const host = await renderWithPatient(<Harness treeRef={treeRef} />, {
		location: `${withPatient}&processValue=${treeRef.template ? "new" : "p-1"}&form=f-freeze`,
		guard: true,
		answers: fake.answers,
		otherPlugins: [activePlugin("process-manager", plugin, ["processes"])],
	});
	await screen.findByTestId(ids.subformRow("aliquots"));
	return { ...fake, requests: host.requests };
}

const where = () => screen.getByTestId(locationTestId).textContent!;
const newKey = () => new URLSearchParams(where().split("?")[1]).get("form")!;
const formRequests = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/getFormById" && new URLSearchParams(new URL(request.url).searchParams.get("param") ?? "").get("fid") === "f-freeze");

describe("the form „Freeze Organoids“ with its field „Aliquots“", () => {
	const alert = vi.spyOn(modals, "alert");
	const show = vi.spyOn(banners, "show");

	beforeEach(() => {
		alert.mockReset().mockResolvedValue(undefined);
		show.mockReset().mockReturnValue({ update: vi.fn(), close: vi.fn() });
	});
	afterEach(cleanup);

	it("shows „Aliquots“ with 0 entries in a new process, from the template", async () => {
		await renderOrganoids(templateRef, { freezeSaved: false });

		expect(screen.getByTestId(ids.subformRow("aliquots")).textContent).toContain("Aliquots");
		expect(screen.getByTestId(ids.subformCount("aliquots")).textContent).toBe("0 entries");
		expect(screen.getByTestId(ids.subformAddButton("aliquots")).textContent).toBe("New entry");
	});

	it("keeps „Aliquots“ after the form is saved, although the tree has no entries", async () => {
		const { saves, requests } = await renderOrganoids(savedRef, { freezeSaved: true });
		fireEvent.change(await screen.findByTestId(ids.formField("note")), { target: { value: "Charge 7" } });

		fireEvent.click(screen.getByTestId(ids.formSaveButton));

		await waitFor(() => expect(saves).toHaveLength(1));
		await waitFor(() => expect(formRequests(requests).length).toBeGreaterThan(1));
		expect(screen.getByTestId(ids.subformCount("aliquots")).textContent).toBe("0 entries");
	});

	it("shows „Passage Form“ with 0 entries in a new aliquot, and asks for „Freeze Organoids“ anew after the aliquot is saved, which then shows 1 entry", async () => {
		const { saves, requests } = await renderOrganoids(savedRef, { freezeSaved: true });

		fireEvent.click(screen.getByTestId(ids.subformAddButton("aliquots")));

		await waitFor(() => expect(newKey()).toMatch(/^[0-9a-f-]{36}$/));
		expect((await screen.findByTestId(ids.subformCount("passage"))).textContent).toBe("0 entries");
		expect(screen.getByTestId(ids.subformRow("passage")).textContent).toContain("Passage Form");
		const before = formRequests(requests).length;

		fireEvent.change(await screen.findByTestId(ids.formField("name")), { target: { value: "A-1" } });
		fireEvent.click(screen.getByTestId(ids.formSaveButton));

		await waitFor(() => expect(saves).toHaveLength(1));
		expect(saves[0]!.path).toBe("persistRecursiveProcessForm/");
		fireEvent.click(await screen.findByTestId(ids.treeNode("f-freeze")));

		await waitFor(() => expect(formRequests(requests).length).toBeGreaterThan(before));
		expect((await screen.findByTestId(ids.subformCount("aliquots"))).textContent).toBe("1 entry");
	});
});
