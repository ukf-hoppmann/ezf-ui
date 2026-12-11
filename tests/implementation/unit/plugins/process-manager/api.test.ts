import { configureStore } from "@reduxjs/toolkit";
import { describe, expect, it, vi } from "vitest";
import { processManagerApi } from "../../../../../src/plugins/process-manager/api";
import type { FormNode, ProcessTree } from "../../../../../src/plugins/process-manager/tree/processTree";
import type { Process } from "../../../../../src/plugins/process-manager/types";
import { fakeBackendUrl, fakeConnection, type FakeAnswer } from "../../../../helpers/fakeBackend";
import { koordinationTemplate, organoidsTemplate } from "../../../../helpers/templateTreeAnswers";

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

	it("getForm is reloaded by the form_value_id of its answer, so a save of an entry below it loads the form anew", async () => {
		const form = { form_id: "f-1", form_value_id: "v-1", form_name: "f", form_label: "F", form_position: 0, active: true, created_at: "", form_fields: [] };
		const entry: FormNode = { form_id: "f-c", form_value_id: "v-e", parent_form_value_id: "v-1", form_label: "E", active: true, provisional: true };
		const tree: ProcessTree = { process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms: [] };
		const { store, requests } = storeOn({ "/getFormById": () => json(form), "/persistRecursiveProcessForm/": () => new Response(null) });
		const countForms = () => requests.filter((request) => new URL(request.url).pathname === "/getFormById").length;
		await store.dispatch(processManagerApi.endpoints.getForm.initiate({ template: false, pid: "p-1", formId: "f-1" }));

		await store.dispatch(processManagerApi.endpoints.persistForm.initiate({ tree, node: entry, form: { ...form, form_id: "f-c", form_value_id: "v-e" }, patientId: "pat", processValueId: "p-1" }));

		await vi.waitFor(() => expect(countForms()).toBe(2));
	});

	it("saving a saved entry does not load the form above it anew", async () => {
		const form = { form_id: "f-1", form_value_id: "v-1", form_name: "f", form_label: "F", form_position: 0, active: true, created_at: "", form_fields: [] };
		const entry: FormNode = { form_id: "f-c", form_value_id: "v-e", parent_form_value_id: "v-1", form_label: "E", active: true };
		const tree: ProcessTree = { process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms: [] };
		const { store, requests } = storeOn({ "/getFormById": () => json(form), "/persistRecursiveProcessForm/": () => new Response(null) });
		await store.dispatch(processManagerApi.endpoints.getForm.initiate({ template: false, pid: "p-1", formId: "f-1" }));

		await store.dispatch(processManagerApi.endpoints.persistForm.initiate({ tree, node: entry, form: { ...form, form_id: "f-c", form_value_id: "v-e" }, patientId: "pat", processValueId: "p-1" }));
		await new Promise((resolve) => setTimeout(resolve, 0));

		expect(requests.filter((request) => new URL(request.url).pathname === "/getFormById")).toHaveLength(1);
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
		expect(data).toEqual([{ process_value_id: undefined, active: true, patient: patientJson, values: { a: "x" } }]);
	});

	it("asks getViewByProcessIdRowCount for the number of rows", async () => {
		const { store, requests } = storeOn({ "/getViewByProcessIdRowCount": () => json(42) });

		const { data } = await store.dispatch(processManagerApi.endpoints.getOverviewCount.initiate(query));

		expect(new URL(requests[0]!.url).pathname).toBe("/getViewByProcessIdRowCount");
		expect(new URL(requests[0]!.url).searchParams.get("query")).toBe(query);
		expect(data).toBe(42);
	});

	describe("getTemplateForms", () => {
		it("loads the main forms of the template with their fields, by position, with one call of getTreeByProcessId", async () => {
			const { store, requests } = storeOn({ "/getTreeByProcessId": () => json(koordinationTemplate) });

			const { data } = await store.dispatch(processManagerApi.endpoints.getTemplateForms.initiate("T-KOORD"));

			expect(requests).toHaveLength(1);
			expect(new URL(requests[0]!.url).pathname.endsWith("/getTreeByProcessId")).toBe(true);
			expect(new URL(requests[0]!.url).searchParams.get("pid")).toBe("T-KOORD");
			expect(new URL(requests[0]!.url).searchParams.get("includeInactives")).toBeNull();
			expect(data?.map((form) => form.form_id)).toEqual(["f-koord", "f-patho"]);
			expect(data?.[0]?.form_fields?.map((field) => field.field_id)).toEqual(["s1", "e1"]);
		});

		it("leaves out inactive forms", async () => {
			const { store } = storeOn({ "/getTreeByProcessId": () => json({ ...koordinationTemplate, forms: [...koordinationTemplate.forms, { active: false, form_id: "f-off", form_label: "Weg", form_position: 2 }] }) });

			const { data } = await store.dispatch(processManagerApi.endpoints.getTemplateForms.initiate("T-KOORD"));

			expect(data?.map((form) => form.form_id)).toEqual(["f-koord", "f-patho"]);
		});

		it("reports the error of a failing request", async () => {
			const { store } = storeOn({ "/getTreeByProcessId": () => new Response(JSON.stringify({ message: "gone" }), { status: 404, headers: { "Content-Type": "application/json" } }) });

			const result = await store.dispatch(processManagerApi.endpoints.getTemplateForms.initiate("T-KOORD"));

			expect(result.isError).toBe(true);
			expect(result.error).toMatchObject({ status: 404 });
		});
	});
});

describe("persistForm", () => {
	const tree: ProcessTree = { process_id: "t-1", process_value_id: "p-1", process_name: null, current_step: 1, forms: [] };
	const main: FormNode = { form_id: "f-1", form_value_id: "v-1", form_label: "F", active: true };
	const entry: FormNode = { form_id: "f-c", form_value_id: "v-e", parent_form_value_id: "v-1", form_label: "E", active: true };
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

describe("setProcessValueActiveState", () => {
	it("posts the process_value_id and the wanted state as JSON and returns the answer of the backend", async () => {
		const { store, requests } = storeOn({ "/setProcessValueActiveState": json({ process_value_id: "p-1", active: false }) });

		const { data } = await store.dispatch(processManagerApi.endpoints.setProcessValueActiveState.initiate({ process_value_id: "p-1", active: false }));

		expect(data).toEqual({ process_value_id: "p-1", active: false });
		expect(requests[0]!.method).toBe("POST");
		expect(await requests[0]!.json()).toEqual({ process_value_id: "p-1", active: false });
	});

	it("loads the processes of the patient and the trees of the asked and of the answered process anew", async () => {
		// Restoring may activate another process than the one asked (the newest inactive of the same process).
		const { store, requests } = storeOn({
			"/getProcessListById": () => json([]),
			"/getTreeByProcessValueId": () => json({ process_id: "t-1", process_value_id: "x", process_name: null, current_step: 1, forms: [] }),
			"/setProcessValueActiveState": () => json({ process_value_id: "p-2", active: true }),
		});
		const countOf = (path: string) => requests.filter((request) => new URL(request.url).pathname === path).length;
		await Promise.all([
			store.dispatch(processManagerApi.endpoints.getProcesses.initiate("pat")),
			store.dispatch(processManagerApi.endpoints.getProcessTree.initiate({ template: false, pid: "p-1" })),
			store.dispatch(processManagerApi.endpoints.getProcessTree.initiate({ template: false, pid: "p-2" })),
			store.dispatch(processManagerApi.endpoints.getProcessTree.initiate({ template: false, pid: "p-3" })),
		]);
		expect([countOf("/getProcessListById"), countOf("/getTreeByProcessValueId")]).toEqual([1, 3]);

		await store.dispatch(processManagerApi.endpoints.setProcessValueActiveState.initiate({ process_value_id: "p-1", active: true }));

		// The list and the trees of p-1 and p-2 load again; the tree of p-3 stays.
		await vi.waitFor(() => expect([countOf("/getProcessListById"), countOf("/getTreeByProcessValueId")]).toEqual([2, 5]));
	});
});

// The answer shapes are derived from src_old; the OpenAPI description of the backend documents none.
describe("getProcessTree", () => {
	it("loads the tree of a template (a new process) with one call of getTreeByProcessId: main forms and subform fields, no entries", async () => {
		const { store, requests } = storeOn({ "/getTreeByProcessId": () => json(organoidsTemplate) });

		const { data } = await store.dispatch(processManagerApi.endpoints.getProcessTree.initiate({ template: true, pid: organoidsTemplate.process_id }));

		expect(requests).toHaveLength(1);
		expect(new URL(requests[0]!.url).searchParams.get("pid")).toBe(organoidsTemplate.process_id);
		expect(param(requests[0]!)).toBeNull();
		expect(data?.process_value_id).toBeUndefined();
		expect(data?.forms.map((form) => form.form_label)).toEqual(["Freeze Organoids"]);
		expect(data?.forms[0]!.form_fields!.map((field) => [field.field_label, field.child_forms ?? []])).toEqual([
			["Aliquots", []],
			["Another Form", []],
		]);
	});

	it("loads the tree of a saved process with one call of getTreeByProcessValueId, in the names of the backend", async () => {
		const answer = {
			active: true,
			current_step: 1,
			process_id: "t-1",
			process_name: "Organoids",
			process_value_id: "p-1",
			forms: [
				{
					active: true,
					form_id: "f-main",
					form_label: "Freeze Organoids",
					form_position: 0,
					form_value_id: "v-main",
					form_fields: [
						{
							active: true,
							field_id: "sub",
							field_label: "Aliquots",
							field_type: "form",
							child_form_id: "f-child",
							field_options: [{ id: "o-1", option: "single_child_formvalue", active: true }],
							child_forms: [{ active: true, form_id: "f-child", form_label: "Aliquots", form_value_id: "v-e", parent_form_value_id: "v-main" }],
						},
						{ active: true, field_id: "other", field_label: "Another Form", field_type: "form", child_form_id: "f-other" },
					],
				},
			],
		};
		const { store, requests } = storeOn({ "/getTreeByProcessValueId": () => json(answer) });

		const { data } = await store.dispatch(processManagerApi.endpoints.getProcessTree.initiate({ template: false, pid: "p-1" }));

		expect(requests).toHaveLength(1);
		expect(new URL(requests[0]!.url).searchParams.get("pid")).toBe("p-1");
		expect(param(requests[0]!)).toBeNull();
		expect(data?.process_id).toBe("t-1");
		expect(data?.process_value_id).toBe("p-1");
		expect(data?.forms[0]!.form_fields![0]!.child_forms).toEqual(answer.forms[0]!.form_fields[0]!.child_forms);
		expect(data?.forms[0]!.form_fields![1]!.child_forms).toBeUndefined();
	});

	it("leaves out what the backend marks inactive, in forms, fields, and entries", async () => {
		const entry = (id: string, active: boolean) => ({ active, form_id: "f-child", form_label: id, form_value_id: id, parent_form_value_id: "v-main" });
		const field = (id: string, active: boolean, child_forms: unknown[] = []) => ({ active, field_id: id, field_label: id, field_type: "form", child_forms });
		const { store } = storeOn({
			"/getTreeByProcessValueId": () =>
				json({
					current_step: 1,
					process_id: "t-1",
					process_name: null,
					forms: [
						{ active: true, form_id: "f-main", form_label: "A", form_value_id: "v-main", form_fields: [field("on", true, [entry("v-1", true), entry("v-2", false)]), field("off", false)] },
						{ active: false, form_id: "f-off", form_label: "B" },
					],
				}),
		});

		const { data } = await store.dispatch(processManagerApi.endpoints.getProcessTree.initiate({ template: false, pid: "p-1" }));

		expect(data?.forms.map((form) => form.form_id)).toEqual(["f-main"]);
		expect(data?.forms[0]!.form_fields!.map((f) => f.field_id)).toEqual(["on"]);
		expect(data?.forms[0]!.form_fields![0]!.child_forms!.map((e) => e.form_value_id)).toEqual(["v-1"]);
	});

	it("reports the error of getTreeByProcessValueId as the error of the tree", async () => {
		const { store } = storeOn({ "/getTreeByProcessValueId": () => new Response(JSON.stringify({ message: "gone" }), { status: 404, headers: { "Content-Type": "application/json" } }) });

		const result = await store.dispatch(processManagerApi.endpoints.getProcessTree.initiate({ template: false, pid: "p-1" }));

		expect(result.isError).toBe(true);
		expect(result.error).toMatchObject({ status: 404 });
	});

	it("reports the error of getTreeByProcessId as the error of the tree of a template", async () => {
		const { store } = storeOn({ "/getTreeByProcessId": () => new Response(JSON.stringify({ message: "gone" }), { status: 404, headers: { "Content-Type": "application/json" } }) });

		const result = await store.dispatch(processManagerApi.endpoints.getProcessTree.initiate({ template: true, pid: "t-1" }));

		expect(result.isError).toBe(true);
		expect(result.error).toMatchObject({ status: 404 });
	});
});
