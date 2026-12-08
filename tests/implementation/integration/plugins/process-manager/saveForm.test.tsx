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
const template: Process = { process_id: "t-1", process_name: "Aufnahme", current_step: 1, changed_at: "", created_at: "" };
const savedProcess: Process = { ...template, process_value_id: "p-1", changed_at: "2026-10-12 14:03:00", created_at: "2026-10-12 14:03:00" };

const formHead = (form_id: string, extra: Record<string, unknown> = {}) => ({
	form_id,
	form_name: form_id,
	form_label: `Formular ${form_id}`,
	form_position: form_id === "f-a" ? 0 : 1,
	active: true,
	created_at: "2026-10-12 14:03:00",
	...extra,
});

/** The body of a request to `persistProcessForm/` as far as the tests read it. */
interface SavedRequest {
	is_new: boolean;
	process_value_id: string;
	process_form: { form_id: string; form_value_id?: string; form_fields: Array<{ field_value: string | null }> };
}

/** A fake backend that keeps what was saved: a process with the main forms `f-a` (filled) and `f-b` (empty), and a list of the patient's processes. */
function fakeProcessBackend() {
	const processes: Process[] = [savedProcess];
	const values: Record<string, string | null> = { "f-a": "alt", "f-b": null };
	const saved: SavedRequest[] = [];
	let rejectWith: Record<string, string> | undefined;
	const param = (request: Request, name: string) => new URLSearchParams(new URL(request.url).searchParams.get("param") ?? "").get(name);
	const formOf = (formId: string, withValueId: boolean) =>
		formHead(formId, {
			...(withValueId ? { form_value_id: `v-${formId}` } : {}),
			form_fields: [
				field("name", "str", { field_value: values[formId], field_label: "Name", field_options: [option("required_field")] }),
				field("code", "str", { field_value: null, field_label: "Kennung", field_order: 1, field_options: [option("unique_fieldvalue")] }),
			],
		});

	const answers = {
		"/getPatientList": () => jsonAnswer([anna]),
		"/getProcessListById": (request: Request) => jsonAnswer(param(request, "template") === "true" ? [template] : processes),
		"/getTreeByProcessId": () => jsonAnswer({ ...template, forms: [formHead("f-a"), formHead("f-b")] }),
		"/getTreeByProcessValueId": () =>
			jsonAnswer({
				process_id: savedProcess.process_id,
				process_value_id: savedProcess.process_value_id,
				process_name: savedProcess.process_name,
				current_step: 1,
				forms: [
					{ form_id: "f-a", form_label: "Formular f-a", form_position: 0, active: true, form_value_id: "v-f-a" },
					{ form_id: "f-b", form_label: "Formular f-b", form_position: 1, active: true, ...(values["f-b"] !== null ? { form_value_id: "v-f-b" } : {}) },
				],
			}),
		"/getProcessById": (request: Request) => {
			const isTemplate = param(request, "template") === "true";
			return jsonAnswer({ ...(isTemplate ? template : savedProcess), forms: [formHead("f-a", isTemplate ? {} : { form_value_id: "v-f-a" }), formHead("f-b", !isTemplate && values["f-b"] !== null ? { form_value_id: "v-f-b" } : {})] });
		},
		"/getFormById": (request: Request) => {
			const formId = param(request, "fid")!;
			return jsonAnswer(formOf(formId, param(request, "template") === "false" && (formId === "f-a" || values[formId] !== null)));
		},
		"/getFieldExtension": () => jsonAnswer({ unique_field_values: [["A-1"], "B-2"] }),
		"/persistProcessForm/": async (request: Request) => {
			const body = await request.json();
			if (rejectWith) return jsonAnswer(rejectWith);
			saved.push(body);
			values[body.process_form.form_id] = body.process_form.form_fields[0].field_value;
			if (body.is_new) processes.unshift({ ...template, process_value_id: body.process_value_id, changed_at: "2026-10-22 09:00:00", created_at: "2026-10-22 09:00:00" });
			return new Response(null);
		},
	};
	return { answers, saved, reject: (message: Record<string, string> | undefined) => (rejectWith = message) };
}

function Harness({ treeRef }: { treeRef: TreeRef }) {
	return (
		<ProcessSelectionProvider value={useProcessSelectionOfAddress()}>
			<ProcessView treeRef={treeRef} />
		</ProcessSelectionProvider>
	);
}

async function renderProcess(location: string, treeRef: TreeRef) {
	const backend = fakeProcessBackend();
	const host = await renderWithPatient(<Harness treeRef={treeRef} />, { location, guard: true, answers: backend.answers, otherPlugins: [activePlugin("process-manager", plugin, ["processes"])] });
	return { ...backend, requests: host.requests };
}
const savedTreeRef: TreeRef = { template: false, pid: "p-1" };
const where = () => screen.getByTestId(locationTestId).textContent;
const input = () => screen.findByTestId(ids.formField("name")) as Promise<HTMLInputElement>;
const type = async (value: string) => fireEvent.change(await input(), { target: { value } });
const saveButton = () => screen.getByTestId(ids.formSaveButton) as HTMLButtonElement;
const state = () => screen.getByTestId(ids.formState).getAttribute("data-state");

describe("saving a form on the page", () => {
	const show = vi.spyOn(banners, "show");
	const confirm = vi.spyOn(modals, "confirm");

	beforeEach(() => {
		show.mockReset().mockReturnValue({ update: vi.fn(), close: vi.fn() });
		confirm.mockReset().mockResolvedValue(false);
	});
	afterEach(cleanup);

	it("shows a saved form as saved, with the save button off, until something is typed", async () => {
		await renderProcess(`${withPatient}&processValue=p-1&form=f-a`, savedTreeRef);

		await waitFor(() => expect(state()).toBe("saved"));
		expect(saveButton().disabled).toBe(true);
		expect(screen.queryByTestId(ids.treeUnsaved("f-a"))).toBeNull();

		await type("neu");

		expect(state()).toBe("unsaved");
		expect(saveButton().disabled).toBe(false);
		expect(screen.getByTestId(ids.treeUnsaved("f-a"))).toBeTruthy();
	});

	it("does not save a form with a wrong field: all wrong fields are marked and the warning appears", async () => {
		const { saved } = await renderProcess(`${withPatient}&processValue=p-1&form=f-a`, savedTreeRef);
		await type("");

		fireEvent.click(saveButton());

		await waitFor(() => expect(screen.getByTestId(ids.formFieldError("name"))).toBeTruthy());
		expect(saved).toEqual([]);
		expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "warning", message: "Please check the marked fields" }));
		expect(state()).toBe("unsaved");
	});

	it("saves the typed form, then shows it as saved and names the node in the address", async () => {
		const { saved } = await renderProcess(`${withPatient}&processValue=p-1`, savedTreeRef);
		await type("neu");

		fireEvent.click(saveButton());

		await waitFor(() => expect(state()).toBe("saved"));
		expect(saved).toHaveLength(1);
		expect(saved[0]).toMatchObject({ is_new: false, process_value_id: "p-1", patient_id: anna.id, process_id: "t-1" });
		expect(saved[0]!.process_form.form_fields[0].field_value).toBe("neu");
		expect(screen.queryByTestId(ids.treeUnsaved("f-a"))).toBeNull();
		expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "success", message: "Saved" }));
		await waitFor(() => expect(where()).toBe(`${withPatient}&processValue=p-1&form=f-a`));
		expect((await input()).value).toBe("neu");
	});

	it("keeps what was typed when the backend does not accept the form", async () => {
		const backend = await renderProcess(`${withPatient}&processValue=p-1&form=f-a`, savedTreeRef);
		const alert = vi.spyOn(modals, "alert").mockResolvedValue(undefined);
		backend.reject({ userMessage: "Nicht erlaubt" });
		await type("neu");

		fireEvent.click(saveButton());

		await waitFor(() => expect(alert).toHaveBeenCalledWith(expect.objectContaining({ message: "Nicht erlaubt" })));
		expect(state()).toBe("unsaved");
		expect((await input()).value).toBe("neu");
		expect(show).not.toHaveBeenCalledWith(expect.objectContaining({ severity: "success" }));
	});

	it("asks before another node is chosen while the form has unsaved changes, and stays when the user declines", async () => {
		await renderProcess(`${withPatient}&processValue=p-1&form=f-a`, savedTreeRef);
		await type("neu");

		fireEvent.click(screen.getByTestId(ids.treeNode("f-b")));

		await waitFor(() => expect(confirm).toHaveBeenCalled());
		expect(where()).toBe(`${withPatient}&processValue=p-1&form=f-a`);
		expect((await input()).value).toBe("neu");
	});

	it("does not ask when the changes are saved", async () => {
		await renderProcess(`${withPatient}&processValue=p-1&form=f-a`, savedTreeRef);
		await type("neu");
		fireEvent.click(saveButton());
		await waitFor(() => expect(state()).toBe("saved"));

		fireEvent.click(screen.getByTestId(ids.treeNode("f-b")));

		await waitFor(() => expect(where()).toBe(`${withPatient}&processValue=p-1&form=f-b`));
		expect(confirm).not.toHaveBeenCalled();
	});

	it("saves a form that was still empty and then loads it as a saved one without losing the view", async () => {
		const { saved } = await renderProcess(`${withPatient}&processValue=p-1&form=f-b`, savedTreeRef);
		await waitFor(() => expect(state()).toBe("unsaved"));
		await type("zweites");

		fireEvent.click(saveButton());

		await waitFor(() => expect(saved).toHaveLength(1));
		expect(saved[0]).toMatchObject({ is_new: false });
		expect(saved[0]!.process_form.form_value_id).toBeUndefined();
		await waitFor(() => expect(state()).toBe("saved"));
		await waitFor(() => expect(saveButton().disabled).toBe(true));
		expect((await input()).value).toBe("zweites");
		expect(where()).toBe(`${withPatient}&processValue=p-1&form=f-b`);
	});

	it("names a new process by its id after the first save and stays at the form", async () => {
		const { saved } = await renderProcess(`${withPatient}&processValue=new&processTemplate=t-1`, { template: true, pid: "t-1" });
		expect(await screen.findByTestId(ids.formState)).toBeTruthy();
		expect(state()).toBe("unsaved");
		await type("erster Eintrag");

		fireEvent.click(saveButton());

		await waitFor(() => expect(saved).toHaveLength(1));
		expect(saved[0]).toMatchObject({ is_new: true, process_id: "t-1" });
		const processValueId = saved[0]!.process_value_id as string;
		expect(processValueId).toMatch(/^[0-9a-f-]{36}$/);
		await waitFor(() => expect(where()).toBe(`${withPatient}&processValue=${processValueId}&form=f-a`));
		expect(confirm).not.toHaveBeenCalled();
	});

	describe("unique values", () => {
		const code = () => screen.findByTestId(ids.formField("code")) as Promise<HTMLInputElement>;
		const extensionRequests = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/getFieldExtension");
		const param = (request: Request) => new URL(request.url).searchParams.get("param");

		it("loads the taken values when the unique field is entered, once, and marks a taken value", async () => {
			const { requests } = await renderProcess(`${withPatient}&processValue=p-1&form=f-a`, savedTreeRef);
			const input = await code();

			fireEvent.focus(input);
			await waitFor(() => expect(extensionRequests(requests)).toHaveLength(1));
			fireEvent.focus(input);
			fireEvent.change(input, { target: { value: "A-1" } });

			expect(param(extensionRequests(requests)[0]!)).toBe("fieldId=code&formId=f-a&optionNames=unique_fieldvalue&formValueId=v-f-a");
			await waitFor(() => expect(screen.getByTestId(ids.formFieldError("code"))).toBeTruthy());
			expect(extensionRequests(requests)).toHaveLength(1);
		});

		it("does not save a taken value: nothing is sent and the warning appears", async () => {
			const { requests, saved } = await renderProcess(`${withPatient}&processValue=p-1&form=f-a`, savedTreeRef);
			const input = await code();
			fireEvent.focus(input);
			await waitFor(() => expect(extensionRequests(requests)).toHaveLength(1));
			fireEvent.change(input, { target: { value: "B-2" } });
			await waitFor(() => expect(screen.getByTestId(ids.formFieldError("code"))).toBeTruthy());

			fireEvent.click(saveButton());

			await waitFor(() => expect(show).toHaveBeenCalledWith(expect.objectContaining({ severity: "warning" })));
			expect(saved).toEqual([]);
			expect(state()).toBe("unsaved");
		});

		it("saves a free value, then drops the loaded values so the next entry loads them anew", async () => {
			const { requests, saved } = await renderProcess(`${withPatient}&processValue=p-1&form=f-a`, savedTreeRef);
			const input = await code();
			fireEvent.focus(input);
			await waitFor(() => expect(extensionRequests(requests)).toHaveLength(1));
			fireEvent.change(input, { target: { value: "C-3" } });

			fireEvent.click(saveButton());
			await waitFor(() => expect(saved).toHaveLength(1));
			await waitFor(() => expect(state()).toBe("saved"));
			fireEvent.focus(await code());

			await waitFor(() => expect(extensionRequests(requests)).toHaveLength(2));
		});

		it("loads the taken values of a form that is not saved yet, without formValueId", async () => {
			const { requests } = await renderProcess(`${withPatient}&processValue=new&processTemplate=t-1`, { template: true, pid: "t-1" });

			fireEvent.focus(await code());

			await waitFor(() => expect(extensionRequests(requests)).toHaveLength(1));
			expect(param(extensionRequests(requests)[0]!)).toBe("fieldId=code&formId=f-a&optionNames=unique_fieldvalue");
		});
	});
});
