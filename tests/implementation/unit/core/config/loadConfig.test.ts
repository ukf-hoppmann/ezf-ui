import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfigError } from "../../../../../src/core/config/ConfigError";
import { FileConfigSource } from "../../../../../src/core/config/FileConfigSource";
import { loadConfig } from "../../../../../src/core/config/loadConfig";
import type { ConfigSource } from "../../../../../src/core/config/types";

function fakeSource(result: () => Promise<unknown>): ConfigSource {
	return { load: result };
}

async function failure(promise: Promise<unknown>): Promise<ConfigError> {
	try {
		await promise;
	} catch (error) {
		if (error instanceof ConfigError) return error;
		throw error;
	}
	throw new Error("did not throw");
}

function stubFetch(response: Response | Error) {
	const fetchMock = vi.fn(async () => {
		if (response instanceof Error) throw response;
		return response;
	});
	vi.stubGlobal("fetch", fetchMock);
	return fetchMock;
}

describe("loadConfig", () => {
	it("returns a valid config from the source", async () => {
		const config = { plugins: { example: { enabled: true } } };

		await expect(loadConfig(fakeSource(async () => config))).resolves.toEqual(config);
	});

	it("rejects data that do not match the schema with config-invalid", async () => {
		const error = await failure(loadConfig(fakeSource(async () => ({ plugins: 5 }))));

		expect(error.code).toBe("config-invalid");
		expect(error.details[0]?.path).toBe("/plugins");
	});

	it("passes on a ConfigError of the source unchanged", async () => {
		const original = new ConfigError("config-not-json", "no json");

		const error = await failure(loadConfig(fakeSource(async () => Promise.reject(original))));

		expect(error).toBe(original);
	});

	it("turns any other failure of the source into config-unreachable and keeps the cause", async () => {
		const cause = new Error("boom");

		const error = await failure(loadConfig(fakeSource(async () => Promise.reject(cause))));

		expect(error.code).toBe("config-unreachable");
		expect(error.cause).toBe(cause);
	});
});

describe("FileConfigSource", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("loads /config.json without using a cache and returns the parsed content", async () => {
		const fetchMock = stubFetch(new Response(JSON.stringify({ plugins: {} }), { status: 200 }));

		await expect(new FileConfigSource().load()).resolves.toEqual({ plugins: {} });

		expect(fetchMock).toHaveBeenCalledWith("/config.json", { cache: "no-store" });
	});

	it("reports a network error as config-unreachable with the cause", async () => {
		const cause = new TypeError("Failed to fetch");
		stubFetch(cause);

		const error = await failure(new FileConfigSource().load());

		expect(error.code).toBe("config-unreachable");
		expect(error.cause).toBe(cause);
	});

	it.each([404, 500, 204])("reports the HTTP status %i as config-unreachable and names it", async (status) => {
		stubFetch(new Response(status === 204 ? null : "x", { status }));

		const error = await failure(new FileConfigSource().load());

		expect(error.code).toBe("config-unreachable");
		expect(error.message).toContain(String(status));
	});

	it("reports content that is no JSON as config-not-json", async () => {
		stubFetch(new Response("{ not json", { status: 200 }));

		const error = await failure(new FileConfigSource().load());

		expect(error.code).toBe("config-not-json");
	});

	it("reports an empty file as config-not-json", async () => {
		stubFetch(new Response("", { status: 200 }));

		const error = await failure(new FileConfigSource().load());

		expect(error.code).toBe("config-not-json");
	});

	it("works together with loadConfig for a valid file", async () => {
		stubFetch(new Response(JSON.stringify({ plugins: { example: { enabled: false } } }), { status: 200 }));

		await expect(loadConfig(new FileConfigSource())).resolves.toEqual({ plugins: { example: { enabled: false } } });
	});
});
