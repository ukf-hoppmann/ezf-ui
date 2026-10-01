import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installBackendLogging } from "../../../../../src/app/logging/installBackendLogging";
import { mockLogBackend } from "../../../../../src/app/logging/mockLogBackend";
import { createLogging } from "../../../../../src/core/logging/createLogging";

function setup() {
	const logging = createLogging();
	const fetch = vi.fn(mockLogBackend);
	const backend = installBackendLogging({ logging, fetch });
	return { logging, fetch, backend, logger: logging.forOrigin("core") };
}

beforeEach(() => {
	vi.useFakeTimers();
});

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

describe("installBackendLogging", () => {
	it("registers the output backend with the minimum level warn", () => {
		const { logging } = setup();

		expect(logging.effectiveLevel("backend", "core")).toBe("warn");
	});

	it("lets the app config override the level", () => {
		const { logging } = setup();

		logging.configure({ outputs: { backend: { level: "error" } } });

		expect(logging.effectiveLevel("backend", "core")).toBe("error");
	});

	it("sends nothing before the login", async () => {
		const { logger, fetch } = setup();

		logger.error("before the login");
		await vi.runAllTimersAsync();

		expect(fetch).not.toHaveBeenCalled();
	});

	it("sends to the mock after the login, and the mock accepts the entry", async () => {
		const { logger, fetch, backend } = setup();

		backend.markLoggedIn();
		logger.error({ message: "after the login", error: new Error("boom"), data: { a: 1 } });
		await vi.runAllTimersAsync();

		expect(fetch).toHaveBeenCalledOnce();
		expect((await fetch.mock.results[0]!.value).status).toBe(204);
	});

	it("does not send entries remembered before the login when the config releases them", async () => {
		const { logging, logger, fetch, backend } = setup();

		logger.info("remembered before configure");
		logging.configure({ outputs: { backend: { level: "debug" } } });
		backend.markLoggedIn();
		await vi.runAllTimersAsync();

		expect(fetch).not.toHaveBeenCalled();
	});
});
