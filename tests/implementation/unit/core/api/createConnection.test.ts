import type { BaseQueryApi } from "@reduxjs/toolkit/query";
import { describe, expect, it, vi } from "vitest";
import { createConnection } from "../../../../../src/core/api/createConnection";
import { fakeBackendUrl, fakeConnection, fakeFetch } from "../../../../helpers/fakeBackend";

/** What RTK Query hands to the base query with each request. */
function baseQueryApi(signal: AbortSignal = new AbortController().signal): BaseQueryApi {
	return { signal, abort: () => {}, dispatch: vi.fn(), getState: () => ({}), extra: undefined, endpoint: "getVersion", type: "query" };
}

const text = { url: "version", responseHandler: "text" as const };

describe("createConnection: the request", () => {
	it("asks <url>/<endpoint> with the cookies", async () => {
		const { connection, requests } = fakeConnection({ "/version": new Response("1.2.3") });

		await connection.baseQuery(text, baseQueryApi(), {});

		expect(requests).toHaveLength(1);
		expect(requests[0]!.url).toBe(`${fakeBackendUrl}/version`);
		expect(requests[0]!.method).toBe("GET");
		expect(requests[0]!.credentials).toBe("include");
	});

	it("takes an endpoint written as a plain string", async () => {
		const { connection, requests } = fakeConnection({ "/ping": new Response("{}") });

		await connection.baseQuery("ping", baseQueryApi(), {});

		expect(requests[0]!.url).toBe(`${fakeBackendUrl}/ping`);
	});

	it("returns the data of a successful answer", async () => {
		const { connection, onFailure } = fakeConnection({ "/version": new Response("1.2.3") });

		const result = await connection.baseQuery(text, baseQueryApi(), {});

		expect(result).toMatchObject({ data: "1.2.3" });
		expect(result.error).toBeUndefined();
		expect(onFailure).not.toHaveBeenCalled();
	});
});

describe("createConnection: UUIDs in the answer", () => {
	const json = (body: unknown) => () => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });

	it("hands out every UUID of a successful answer in lower case", async () => {
		const answer = { form_id: "51A8D23F-DD77-4FC7-BB6C-63C4CD612EBA", form_fields: [{ field_id: "EE3B8185-C50D-4F2B-AECA-F04F0FB14941", label: "Aliquots" }] };
		const { connection } = fakeConnection({ "/tree": json(answer) });

		const result = await connection.baseQuery("tree", baseQueryApi(), {});

		expect(result.data).toEqual({ form_id: "51a8d23f-dd77-4fc7-bb6c-63c4cd612eba", form_fields: [{ field_id: "ee3b8185-c50d-4f2b-aeca-f04f0fb14941", label: "Aliquots" }] });
	});

	it("gives the same id of two endpoints the same spelling", async () => {
		const { connection } = fakeConnection({ "/tree": json({ id: "EE3B8185-C50D-4F2B-AECA-F04F0FB14941" }), "/form": json({ id: "ee3b8185-c50d-4f2b-aeca-f04f0fb14941" }) });

		const fromTree = await connection.baseQuery("tree", baseQueryApi(), {});
		const fromForm = await connection.baseQuery("form", baseQueryApi(), {});

		expect(fromTree.data).toEqual(fromForm.data);
	});

	it("leaves the data of an answer that is no JSON as it is", async () => {
		const { connection } = fakeConnection({ "/version": new Response("1.2.3") });

		const result = await connection.baseQuery(text, baseQueryApi(), {});

		expect(result.data).toBe("1.2.3");
	});
});

describe("createConnection: not logged in", () => {
	it.each([401, 407])("ends the request with kind 'unauthorized' and reports it once for the status %i", async (status) => {
		const { connection, onFailure } = fakeConnection({ "/version": new Response(null, { status }) });

		const result = await connection.baseQuery(text, baseQueryApi(), {});

		expect(result.error).toMatchObject({ status, kind: "unauthorized" });
		expect(onFailure).toHaveBeenCalledExactlyOnceWith("unauthorized");
	});

	it("also recognises the status when the answer is no JSON", async () => {
		const html = () => new Response("<html>login</html>", { status: 401, headers: { "content-type": "text/html" } });
		const { connection, onFailure } = fakeConnection({ "/data": html });

		const result = await connection.baseQuery("data", baseQueryApi(), {});

		expect(result.error).toMatchObject({ status: "PARSING_ERROR", originalStatus: 401, kind: "unauthorized" });
		expect(onFailure).toHaveBeenCalledExactlyOnceWith("unauthorized");
	});
});

describe("createConnection: no answer from the backend", () => {
	it.each([500, 503])("ends the request with kind 'unreachable' and reports it once for the status %i", async (status) => {
		const { connection, onFailure } = fakeConnection({ "/version": new Response(null, { status }) });

		const result = await connection.baseQuery(text, baseQueryApi(), {});

		expect(result.error).toMatchObject({ status, kind: "unreachable" });
		expect(onFailure).toHaveBeenCalledExactlyOnceWith("unreachable");
	});

	it("also recognises the status when the answer is no JSON (a gateway page)", async () => {
		const html = () => new Response("<html>Bad Gateway</html>", { status: 502, headers: { "content-type": "text/html" } });
		const { connection, onFailure } = fakeConnection({ "/data": html });

		const result = await connection.baseQuery("data", baseQueryApi(), {});

		expect(result.error).toMatchObject({ status: "PARSING_ERROR", originalStatus: 502, kind: "unreachable" });
		expect(onFailure).toHaveBeenCalledExactlyOnceWith("unreachable");
	});

	describe("an error answer with a user message", () => {
		const jsonError = (status: number, body: unknown) => () => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

		it("is no failure of the connection for the status 500 with the error contract (snake_case)", async () => {
			const body = { status: 500, code: "duplicate_piz", user_message: "Die PIZ gibt es schon.", detailed_message: "unique violation" };
			const { connection, onFailure } = fakeConnection({ "/patient": jsonError(500, body) });

			const result = await connection.baseQuery("patient", baseQueryApi(), {});

			expect(result.error).toMatchObject({ status: 500, data: body });
			expect(result.error).not.toHaveProperty("kind");
			expect(onFailure).not.toHaveBeenCalled();
		});

		it("is no failure of the connection for the status 500 with a camelCase userMessage", async () => {
			const body = { userMessage: "Die PIZ gibt es schon." };
			const { connection, onFailure } = fakeConnection({ "/patient": jsonError(500, body) });

			const result = await connection.baseQuery("patient", baseQueryApi(), {});

			expect(result.error).toMatchObject({ status: 500, data: body });
			expect(result.error).not.toHaveProperty("kind");
			expect(onFailure).not.toHaveBeenCalled();
		});

		it("is still 'unreachable' for the status 500 without a user message", async () => {
			const { connection, onFailure } = fakeConnection({ "/patient": jsonError(500, { user_message: "", error: "boom" }) });

			const result = await connection.baseQuery("patient", baseQueryApi(), {});

			expect(result.error).toMatchObject({ status: 500, kind: "unreachable" });
			expect(onFailure).toHaveBeenCalledExactlyOnceWith("unreachable");
		});
	});

	it("treats a network error as 'unreachable'", async () => {
		const { connection, onFailure } = fakeConnection({ "/version": new TypeError("Failed to fetch") });

		const result = await connection.baseQuery(text, baseQueryApi(), {});

		expect(result.error).toMatchObject({ status: "FETCH_ERROR", kind: "unreachable" });
		expect(onFailure).toHaveBeenCalledExactlyOnceWith("unreachable");
	});

	it("treats a timeout as 'unreachable'", async () => {
		const { connection, onFailure } = fakeConnection({ "/version": new DOMException("too slow", "TimeoutError") });

		const result = await connection.baseQuery(text, baseQueryApi(), {});

		expect(result.error).toMatchObject({ status: "TIMEOUT_ERROR", kind: "unreachable" });
		expect(onFailure).toHaveBeenCalledExactlyOnceWith("unreachable");
	});
});

describe("createConnection: failures the caller handles", () => {
	it.each([400, 404, 409])("returns the error for the status %i without a kind and without a report", async (status) => {
		const body = () => new Response(JSON.stringify({ message: "no" }), { status, headers: { "content-type": "application/json" } });
		const { connection, onFailure } = fakeConnection({ "/data": body });

		const result = await connection.baseQuery("data", baseQueryApi(), {});

		expect(result.error).toEqual({ status, data: { message: "no" } });
		expect(onFailure).not.toHaveBeenCalled();
	});

	it("returns an answer that cannot be read as an error without a kind and without a report", async () => {
		const { connection, onFailure } = fakeConnection({ "/data": new Response("not json", { status: 200 }) });

		const result = await connection.baseQuery("data", baseQueryApi(), {});

		expect(result.error).toMatchObject({ status: "PARSING_ERROR", originalStatus: 200 });
		expect(result.error).not.toHaveProperty("kind");
		expect(onFailure).not.toHaveBeenCalled();
	});

	it("does not report a request that the caller aborted", async () => {
		const { connection, onFailure } = fakeConnection({ "/version": new Response("1.2.3") });
		const controller = new AbortController();
		controller.abort();

		const result = await connection.baseQuery(text, baseQueryApi(controller.signal), {});

		expect(result.error).toMatchObject({ status: "FETCH_ERROR" });
		expect(result.error).not.toHaveProperty("kind");
		expect(onFailure).not.toHaveBeenCalled();
	});
});

describe("createConnection: the fetch", () => {
	it("uses the global fetch when none is given", async () => {
		const backend = fakeFetch({ "/version": new Response("1.2.3") });
		const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (request) => backend.fetch(request as Request));
		try {
			const connection = createConnection({ url: fakeBackendUrl, onFailure: () => {} });

			const result = await connection.baseQuery(text, baseQueryApi(), {});

			expect(result).toMatchObject({ data: "1.2.3" });
		} finally {
			spy.mockRestore();
		}
	});
});
