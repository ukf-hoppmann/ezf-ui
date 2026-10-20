import { vi } from "vitest";
import { createConnection } from "../../src/core/api/createConnection";
import type { ConnectionFetch } from "../../src/core/api/types";

/** What the fake backend answers for a path: a response (read anew each time), an error to throw, or a function. */
export type FakeAnswer = Response | Error | DOMException | ((request: Request) => Response | Promise<Response>);

export const fakeBackendUrl = "https://backend.et.localhost";

/** The conditions of the filter in the `query` of a request to the backend, e.g. `{ pivot: "primary_hospital_id", expression: "equals+05687261" }`. */
export function filterConditions(request: Request): { pivot: string; expression: string }[] {
	const filter = new URL(request.url).searchParams.get("query")?.split("&filter=")[1];
	if (!filter) return [];
	const bytes = Uint8Array.from(atob(filter), (char) => char.charCodeAt(0));
	return JSON.parse(new TextDecoder().decode(bytes)).tablefilterquery.properties.filtering.columns;
}

/**
 * A `fetch` for the connection that answers by path (`"/version"`) and keeps
 * the requests it got. A path without an answer is 404. Like the real `fetch`,
 * it refuses a request whose signal was aborted.
 */
export function fakeFetch(answers: Record<string, FakeAnswer> = {}) {
	const requests: Request[] = [];
	const fetch = vi.fn<ConnectionFetch>(async (request) => {
		requests.push(request);
		if (request.signal.aborted) throw request.signal.reason;
		const answer = answers[new URL(request.url).pathname] ?? new Response(null, { status: 404 });
		if (typeof answer === "function") return answer(request);
		if (answer instanceof Response) return answer.clone();
		// jsdom's `DOMException` is no `Error` of Node, so anything else is thrown as it is.
		throw answer;
	});
	return { fetch, requests };
}

/** A connection on a fake backend; `onFailure` is a spy. */
export function fakeConnection(answers: Record<string, FakeAnswer> = {}, url = fakeBackendUrl) {
	const backend = fakeFetch(answers);
	const onFailure = vi.fn<(kind: "unauthorized" | "unreachable") => void>();
	const connection = createConnection({ url, fetch: backend.fetch, onFailure });
	return { connection, onFailure, ...backend };
}
