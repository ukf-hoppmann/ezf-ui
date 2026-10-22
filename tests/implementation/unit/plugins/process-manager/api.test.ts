import { configureStore } from "@reduxjs/toolkit";
import { describe, expect, it } from "vitest";
import { processManagerApi } from "../../../../../src/plugins/process-manager/api";
import type { Process } from "../../../../../src/plugins/process-manager/types";
import { fakeBackendUrl, fakeConnection, type FakeAnswer } from "../../../../helpers/fakeBackend";

const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });
const process = (id: string, created_at: string): Process => ({
	process_id: "template-1",
	process_name: "Aufnahme",
	process_value_id: id,
	current_step: 1,
	changed_at: created_at,
	created_at,
});

function storeOn(answers: Record<string, FakeAnswer>) {
	const { connection, requests } = fakeConnection(answers);
	const store = configureStore({
		reducer: { [processManagerApi.reducerPath]: processManagerApi.reducer },
		middleware: (getDefault) => getDefault({ thunk: { extraArgument: { connection } } }).concat(processManagerApi.middleware),
	});
	return { store, requests };
}

/** The decoded `param` of a request, e.g. `template=false&pid=id-1`. */
const param = (request: Request) => new URL(request.url).searchParams.get("param");

describe("the process manager API", () => {
	it("has its cache under process-manager.api", () => {
		expect(processManagerApi.reducerPath).toBe("process-manager.api");
	});

	it("asks getProcessListById for the processes of a patient by the patient's id, and lists the newest first", async () => {
		const { store, requests } = storeOn({ "/getProcessListById": json([process("old", "2026-01-01 08:00:00"), process("new", "2026-10-12 14:03:00")]) });

		const { data } = await store.dispatch(processManagerApi.endpoints.getProcesses.initiate("id-1"));

		const url = new URL(requests[0]!.url);
		expect(url.origin + url.pathname).toBe(`${fakeBackendUrl}/getProcessListById`);
		expect(param(requests[0]!)).toBe("template=false&pid=id-1");
		expect(data?.map((entry) => entry.process_value_id)).toEqual(["new", "old"]);
	});

	it("asks getProcessListById for the templates", async () => {
		const template = { ...process("x", "2026-01-01 08:00:00"), process_value_id: undefined };
		const { store, requests } = storeOn({ "/getProcessListById": json([template]) });

		const { data } = await store.dispatch(processManagerApi.endpoints.getTemplates.initiate());

		expect(param(requests[0]!)).toBe("template=true");
		expect(data).toEqual([template]);
	});
});

describe("getForm and getEntry", () => {
	it("getForm asks getFormById with template, process, and form", async () => {
		const form = { form_id: "f-1", form_name: "f", form_label: "F", form_position: 0, active: true, created_at: "", form_fields: [] };
		const { store, requests } = storeOn({ "/getFormById": () => json(form) });

		const { data } = await store.dispatch(processManagerApi.endpoints.getForm.initiate({ template: false, pid: "p-1", formId: "f-1" }));

		expect(param(requests[0]!)).toBe("template=false&pid=p-1&fid=f-1&includeInactives=false");
		expect(data).toEqual(form);
	});

	it("getEntry asks getRecursiveFormById and gives its first form, or null for an empty answer", async () => {
		const entry = { form_id: "f-c", form_value_id: "v-e", form_fields: [] };
		let answer: unknown[] = [entry];
		const { store, requests } = storeOn({ "/getRecursiveFormById": () => json(answer) });
		const args = { pid: "p-1", formId: "f-c", parentFormValueId: "v-1", formValueId: "v-e" };

		const first = await store.dispatch(processManagerApi.endpoints.getEntry.initiate(args));
		expect(param(requests[0]!)).toBe("template=false&pid=p-1&fid=f-c&pfvid=v-1&cfvid=v-e&includeInactives=false");
		expect(first.data).toEqual(entry);

		answer = [];
		const empty = await store.dispatch(processManagerApi.endpoints.getEntry.initiate(args, { forceRefetch: true }));
		expect(empty.data).toBeNull();
	});
});

// The answer shapes are derived from src_old; the OpenAPI description of the backend documents none.
describe("getProcessTree", () => {
	const formOf = (form_id: string, extra: Record<string, unknown> = {}) => ({
		form_id,
		form_name: form_id,
		form_label: `Formular ${form_id}`,
		form_position: 1,
		active: true,
		created_at: "2026-10-01 08:00:00",
		...extra,
	});
	const subField = (childForms: unknown[] = []) => ({
		field_id: "sub",
		field_name: "sub",
		field_label: "Vorerkrankungen",
		field_type: "form",
		field_order: 1,
		field_value: null,
		active: true,
		child_form_id: "f-child",
		child_forms: childForms,
	});
	const byPath = (path: string) => (request: Request) => (new URL(request.url).pathname.endsWith(path) ? param(request) : null);

	it("builds the tree of a template from getProcessById and getFormById", async () => {
		const { store, requests } = storeOn({
			"/getProcessById": () => json({ ...process("x", ""), process_value_id: undefined, process_id: "t-1", forms: [formOf("f-a")] }),
			"/getFormById": () => json({ ...formOf("f-a"), form_fields: [subField()] }),
		});

		const { data } = await store.dispatch(processManagerApi.endpoints.getProcessTree.initiate({ template: true, pid: "t-1" }));

		expect(requests.map(byPath("/getProcessById")).filter(Boolean)).toEqual(["template=true&pid=t-1&includeInactives=false"]);
		expect(requests.map(byPath("/getFormById")).filter(Boolean)).toEqual(["template=true&pid=t-1&fid=f-a&includeInactives=false"]);
		expect(data?.forms).toEqual([
			{ form_id: "f-a", form_value_id: undefined, parent_form_value_id: undefined, form_position: 1, label: "Formular f-a", active: true, subforms: [{ field_id: "sub", label: "Vorerkrankungen", options: [], entries: [] }] },
		]);
	});

	it("loads the entries of a saved process with getRecursiveFormById and takes its first form", async () => {
		const stub = { ...formOf("f-child"), form_value_id: "v-e", parent_form_value_id: "v-main", created_at: "2026-10-12 14:03:00" };
		const { store, requests } = storeOn({
			"/getProcessById": () => json({ ...process("p-1", ""), forms: [formOf("f-main", { form_value_id: "v-main" })] }),
			"/getFormById": () => json({ ...formOf("f-main", { form_value_id: "v-main" }), form_fields: [subField([stub])] }),
			"/getRecursiveFormById": () => json([{ ...stub, form_fields: [] }]),
		});

		const { data } = await store.dispatch(processManagerApi.endpoints.getProcessTree.initiate({ template: false, pid: "p-1" }));

		expect(requests.map(byPath("/getRecursiveFormById")).filter(Boolean)).toEqual(["template=false&pid=p-1&fid=f-child&pfvid=v-main&cfvid=v-e&includeInactives=false"]);
		expect(data?.process_value_id).toBe("p-1");
		expect(data?.forms[0]!.subforms[0]!.entries).toEqual([
			{ form_id: "f-child", form_value_id: "v-e", parent_form_value_id: "v-main", label: "Vorerkrankungen : 2026-10-12 14:03", active: true, subforms: [] },
		]);
	});

	it("reports the error of a failing request as the error of the tree", async () => {
		const { store } = storeOn({
			"/getProcessById": () => json({ ...process("x", ""), process_id: "t-1", forms: [formOf("f-a")] }),
			"/getFormById": () => new Response(JSON.stringify({ message: "gone" }), { status: 404, headers: { "Content-Type": "application/json" } }),
		});

		const result = await store.dispatch(processManagerApi.endpoints.getProcessTree.initiate({ template: true, pid: "t-1" }));

		expect(result.isError).toBe(true);
		expect(result.error).toMatchObject({ status: 404 });
	});
});
