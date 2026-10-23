import { configureStore } from "@reduxjs/toolkit";
import { describe, expect, it, vi } from "vitest";
import { processManagerApi } from "../../../../../src/plugins/process-manager/api";
import type { FormNode, ProcessTree } from "../../../../../src/plugins/process-manager/processTree";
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

describe("getFieldExtension", () => {
	const args = { fieldId: "fld-1", formId: "f-1", formValueId: "v-1" };

	it("asks getFieldExtension for the unique values of a field of a saved form", async () => {
		const { store, requests } = storeOn({ "/getFieldExtension": () => json({ unique_field_values: ["a", "b"] }) });

		const { data } = await store.dispatch(processManagerApi.endpoints.getFieldExtension.initiate(args));

		expect(param(requests[0]!)).toBe("fieldId=fld-1&formId=f-1&optionNames=unique_fieldvalue&formValueId=v-1");
		expect(data).toEqual(["a", "b"]);
	});

	it("leaves out formValueId for a form that is not saved yet", async () => {
		const { store, requests } = storeOn({ "/getFieldExtension": () => json({ unique_field_values: [] }) });

		await store.dispatch(processManagerApi.endpoints.getFieldExtension.initiate({ fieldId: "fld-1", formId: "f-1" }));

		expect(param(requests[0]!)).toBe("fieldId=fld-1&formId=f-1&optionNames=unique_fieldvalue");
	});

	it("flattens grouped values and gives none for an empty answer", async () => {
		let answer: unknown = { unique_field_values: [["a", "b"], "c"] };
		const { store } = storeOn({ "/getFieldExtension": () => json(answer) });

		expect((await store.dispatch(processManagerApi.endpoints.getFieldExtension.initiate(args))).data).toEqual(["a", "b", "c"]);

		answer = {};
		expect((await store.dispatch(processManagerApi.endpoints.getFieldExtension.initiate(args, { forceRefetch: true }))).data).toEqual([]);
	});

	it("keeps nothing once nobody uses the values, so values from before a save are never reused", async () => {
		const { store, requests } = storeOn({ "/getFieldExtension": () => json({ unique_field_values: ["a"] }) });

		const first = store.dispatch(processManagerApi.endpoints.getFieldExtension.initiate(args));
		await first;
		first.unsubscribe();
		await new Promise((resolve) => setTimeout(resolve, 20));
		await store.dispatch(processManagerApi.endpoints.getFieldExtension.initiate(args));

		expect(requests).toHaveLength(2);
	});
});

describe("the overview of a process", () => {
	const patientJson = { id: "id-1", first_name: "Anna", last_name: "Muster", date_of_birth: "1980-01-02", sex: "f", primary_hospital_id: "05687261", identifiers: [] };
	const query = "table=patients&pid=t-1&filter=abc";

	it("asks getViewByProcessId for the rows with the query as given and turns them into rows of patient and values", async () => {
		const { store, requests } = storeOn({ "/getViewByProcessId": () => json([{ patient: patientJson, fieldsByForms: [{ fields: [{ field_id: "a", field_value: "x" }] }] }]) });

		const { data } = await store.dispatch(processManagerApi.endpoints.getOverviewRows.initiate(query));

		expect(new URL(requests[0]!.url).searchParams.get("query")).toBe(query);
		expect(data).toEqual([{ patient: patientJson, values: { a: "x" } }]);
	});

	it("asks getViewByProcessIdRowCount for the number of rows", async () => {
		const { store, requests } = storeOn({ "/getViewByProcessIdRowCount": () => json(42) });

		const { data } = await store.dispatch(processManagerApi.endpoints.getOverviewCount.initiate(query));

		expect(new URL(requests[0]!.url).pathname).toBe("/getViewByProcessIdRowCount");
		expect(new URL(requests[0]!.url).searchParams.get("query")).toBe(query);
		expect(data).toBe(42);
	});

	describe("getTemplateForms", () => {
		const formHead = (form_id: string, form_position: number, extra: Record<string, unknown> = {}) => ({ form_id, form_name: form_id, form_label: form_id, form_position, active: true, created_at: "", ...extra });

		it("loads the main forms of the template with their fields, by position", async () => {
			const { store, requests } = storeOn({
				"/getProcessById": () => json({ ...process("x", ""), process_value_id: undefined, process_id: "t-1", forms: [formHead("f-b", 1), formHead("f-a", 0)] }),
				"/getFormById": (request: Request) => json({ ...formHead(param(request)!.split("fid=")[1]!.split("&")[0]!, 0), form_fields: [{ field_id: "fld", field_type: "str" }] }),
			});

			const { data } = await store.dispatch(processManagerApi.endpoints.getTemplateForms.initiate("t-1"));

			expect(requests.map(param)).toEqual(expect.arrayContaining(["template=true&pid=t-1&includeInactives=false", "template=true&pid=t-1&fid=f-a&includeInactives=false", "template=true&pid=t-1&fid=f-b&includeInactives=false"]));
			expect(data?.map((form) => form.form_id)).toEqual(["f-a", "f-b"]);
			expect(data?.[0]?.form_fields).toEqual([{ field_id: "fld", field_type: "str" }]);
		});

		it("leaves out inactive forms", async () => {
			const { store } = storeOn({
				"/getProcessById": () => json({ ...process("x", ""), process_id: "t-1", forms: [formHead("f-a", 0), formHead("f-off", 1, { active: false })] }),
				"/getFormById": () => json({ ...formHead("f-a", 0), form_fields: [] }),
			});

			const { data } = await store.dispatch(processManagerApi.endpoints.getTemplateForms.initiate("t-1"));

			expect(data?.map((form) => form.form_id)).toEqual(["f-a"]);
		});

		it("reports the error of a failing request", async () => {
			const { store } = storeOn({
				"/getProcessById": () => json({ ...process("x", ""), process_id: "t-1", forms: [formHead("f-a", 0)] }),
				"/getFormById": () => new Response(JSON.stringify({ message: "gone" }), { status: 404, headers: { "Content-Type": "application/json" } }),
			});

			const result = await store.dispatch(processManagerApi.endpoints.getTemplateForms.initiate("t-1"));

			expect(result.isError).toBe(true);
			expect(result.error).toMatchObject({ status: 404 });
		});
	});
});

describe("persistForm", () => {
	const tree: ProcessTree = { process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms: [] };
	const main: FormNode = { form_id: "f-1", form_value_id: "v-1", label: "F", active: true, subforms: [] };
	const entry: FormNode = { form_id: "f-c", form_value_id: "v-e", parent_form_value_id: "v-1", label: "E", active: true, subforms: [] };
	const form = { form_id: "f-1", form_name: "f", form_label: "F", form_position: 0, active: true, created_at: "", form_fields: [] };
	const args = (node: FormNode) => ({ tree, node, form, patientId: "pat", processValueId: "p-1" });

	it("posts a main form as JSON to persistProcessForm/ and reports an empty answer as saved", async () => {
		const { store, requests } = storeOn({ "/persistProcessForm/": new Response(null) });

		const { data } = await store.dispatch(processManagerApi.endpoints.persistForm.initiate(args(main)));

		expect(data).toEqual({ status: "saved" });
		expect(requests[0]!.method).toBe("POST");
		expect(await requests[0]!.json()).toEqual({ is_new: false, process_value_id: "p-1", patient_id: "pat", process_id: "t-1", process_form: form });
	});

	it("posts an entry to persistRecursiveProcessForm/", async () => {
		const { store, requests } = storeOn({ "/persistRecursiveProcessForm/": new Response(null) });

		await store.dispatch(processManagerApi.endpoints.persistForm.initiate(args(entry)));

		expect(new URL(requests[0]!.url).pathname).toBe("/persistRecursiveProcessForm/");
		expect(await requests[0]!.json()).toMatchObject({ child_form: form });
	});

	it("reports an answer with content as rejected, with the backend's messages", async () => {
		const { store } = storeOn({ "/persistProcessForm/": json({ userMessage: "Nicht gespeichert", detailedMessage: "Fehler 51005" }) });

		const { data } = await store.dispatch(processManagerApi.endpoints.persistForm.initiate(args(main)));

		expect(data).toEqual({ status: "rejected", message: "Nicht gespeichert", details: "Fehler 51005" });
	});

	it("loads the form, the tree, and the processes of the patient anew after a save, but not after a rejection", async () => {
		let saveAnswer = () => new Response(null);
		const { store, requests } = storeOn({
			"/getFormById": () => json(form),
			"/getProcessListById": () => json([]),
			"/persistProcessForm/": () => saveAnswer(),
		});
		const countOf = (path: string) => requests.filter((request) => new URL(request.url).pathname === path).length;
		const subscriptions = [
			store.dispatch(processManagerApi.endpoints.getForm.initiate({ template: false, pid: "p-1", formId: "f-1" })),
			store.dispatch(processManagerApi.endpoints.getProcesses.initiate("pat")),
		];
		await Promise.all(subscriptions);

		saveAnswer = () => new Response(JSON.stringify({ userMessage: "Nein" }), { headers: { "Content-Type": "application/json" } });
		await store.dispatch(processManagerApi.endpoints.persistForm.initiate(args(main)));
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect([countOf("/getFormById"), countOf("/getProcessListById")]).toEqual([1, 1]);

		saveAnswer = () => new Response(null);
		await store.dispatch(processManagerApi.endpoints.persistForm.initiate(args(main)));
		await vi.waitFor(() => expect([countOf("/getFormById"), countOf("/getProcessListById")]).toEqual([2, 2]));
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
			{ form_id: "f-a", form_value_id: undefined, parent_form_value_id: undefined, form_position: 1, label: "Formular f-a", active: true, subforms: [{ field_id: "sub", label: "Vorerkrankungen", child_form_id: "f-child", options: [], entries: [] }] },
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
