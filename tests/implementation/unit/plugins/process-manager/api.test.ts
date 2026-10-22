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
