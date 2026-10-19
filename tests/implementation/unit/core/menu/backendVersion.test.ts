import { describe, expect, it, vi } from "vitest";
import { createBackendVersion } from "../../../../../src/core/menu/backendVersion";

const url = "https://backend.et.localhost";

type Answer = Response | Error | (() => Promise<Response>);

function setup(...answers: Answer[]) {
	const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => {
		const answer = answers.length > 1 ? answers.shift()! : answers[0]!;
		if (answer instanceof Error) throw answer;
		if (typeof answer === "function") return answer();
		return answer;
	});
	return { fetch, version: createBackendVersion({ url, fetch }) };
}

describe("menu: backend version", () => {
	it("asks <url>/version with the cookies", async () => {
		const { version, fetch } = setup(new Response("2.3.1"));

		await version.get();

		expect(fetch).toHaveBeenCalledExactlyOnceWith(`${url}/version`, expect.objectContaining({ credentials: "include" }));
	});

	it("answers the text of the response without surrounding blanks", async () => {
		const { version } = setup(new Response(" 2.3.1\n"));

		await expect(version.get()).resolves.toBe("2.3.1");
	});

	it("keeps a version once it has one", async () => {
		const { version, fetch } = setup(new Response("2.3.1"));

		await version.get();
		await expect(version.get()).resolves.toBe("2.3.1");

		expect(fetch).toHaveBeenCalledOnce();
	});

	it.each([
		["an answer other than 2xx", new Response("oops", { status: 500 })],
		["an empty text", new Response("  ")],
		["no answer at all", new TypeError("Failed to fetch")],
	])("answers undefined for %s and asks again next time", async (_, failure) => {
		const { version, fetch } = setup(failure, new Response("2.3.1"));

		await expect(version.get()).resolves.toBeUndefined();
		await expect(version.get()).resolves.toBe("2.3.1");

		expect(fetch).toHaveBeenCalledTimes(2);
	});

	it("shares one request between calls that overlap", async () => {
		let answer!: (response: Response) => void;
		const { version, fetch } = setup(() => new Promise<Response>((resolve) => (answer = resolve)));

		const first = version.get();
		const second = version.get();
		answer(new Response("2.3.1"));

		await expect(Promise.all([first, second])).resolves.toEqual(["2.3.1", "2.3.1"]);
		expect(fetch).toHaveBeenCalledOnce();
	});
});
