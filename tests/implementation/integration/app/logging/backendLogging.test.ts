import { describe, expect, it, vi } from "vitest";
import { installBackendLogging } from "../../../../../src/app/logging/installBackendLogging";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { initI18n, loadPluginSelection } from "../../../../../src/core";
import { loadAppConfig } from "../../../../../src/core/config/loadAppConfig";
import { createErrors } from "../../../../../src/core/errors/createErrors";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { MemorySink } from "../../../../../src/core/logging/MemorySink";
import { createModals } from "../../../../../src/core/modals/createModals";
import { backendLogProblems, bodyOf } from "../../../../helpers/backendLogRequest";

/** The start as `main.tsx` does it, with configs from memory and a fake `fetch` for the backend. */
async function start(rawSelection: unknown, rawConfig: unknown = { api: { url: "https://backend.et.localhost" } }) {
	const logging = createLogging();
	const console = new MemorySink("console");
	logging.addSink(console, { level: "debug" });
	const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => new Response(null, { status: 200 }));
	const backend = installBackendLogging({ logging, fetch });
	const errors = createErrors({ logging, modals: createModals() });

	const config = await loadAppConfig({ source: { load: async () => rawConfig }, logging, errors });
	if (config) backend.connect({ url: config.api.url, canSend: () => true, onFailure: () => {} });
	const selection = config ? await loadPluginSelection({ source: { load: async () => rawSelection }, errors }) : undefined;
	return { config, selection, logging, errors, fetch, console };
}

/** The bodies of the requests that were sent. */
function sent(fetch: ReturnType<typeof vi.fn<(url: string, init: RequestInit) => Promise<Response>>>) {
	return fetch.mock.calls.map(([, init]) => bodyOf(init) as Record<string, unknown>);
}

describe("logging to the backend at the start", () => {
	it("sends nothing when the config is invalid: that happens before the login", async () => {
		const { config, fetch, console } = await start({ plugins: {} }, { api: "wrong" });

		expect(config).toBeUndefined();
		expect(console.entries.some((entry) => entry.level === "error")).toBe(true);
		expect(fetch).not.toHaveBeenCalled();
	});

	it("sends a failed plugin after the login in the format of the backend", async () => {
		const { selection, logging, fetch } = await start({ plugins: { broken: { enabled: true } } });
		const catalogue = {
			broken: { manifest: { requires: [] }, load: async () => Promise.reject(new Error("chunk missing")) },
		};

		await startPlugins({ config: selection!, catalogue, i18n: await initI18n({ lng: "de" }), logging });

		await vi.waitFor(() => expect(fetch).toHaveBeenCalled());
		const bodies = sent(fetch);
		expect(bodies.flatMap(backendLogProblems)).toEqual([]);
		expect(bodies).toEqual([
			expect.objectContaining({
				logLevel: "error",
				action: "activate-plugin",
				logObject: expect.objectContaining({
					data: expect.objectContaining({ plugin: "broken", code: "import-failed" }),
					error: expect.objectContaining({ name: "Error", message: "chunk missing" }),
				}),
			}),
		]);
		expect(bodies[0]).toHaveProperty("element");
	});

	it("sends a reported error after the login in the format of the backend", async () => {
		const { errors, fetch } = await start({ plugins: {} });

		void errors.forOrigin("core")({ userMessage: { key: "errors.unexpected" }, action: "click", error: "a thrown text" });

		await vi.waitFor(() => expect(fetch).toHaveBeenCalled());
		const bodies = sent(fetch);
		expect(bodies.flatMap(backendLogProblems)).toEqual([]);
		expect(bodies[0]).toMatchObject({
			logLevel: "error",
			element: "core",
			action: "click",
			logObject: { error: { name: "NonError", message: "a thrown text" } },
		});
		expect(bodies[0]).not.toHaveProperty("userMessage");
	});

	it("does not send debug entries unless the config asks for it", async () => {
		const { logging, fetch } = await start({ plugins: {} });

		logging.forOrigin("core").debug("only for the console");
		await new Promise((resolve) => setTimeout(resolve, 0));

		expect(fetch).not.toHaveBeenCalled();
	});
});
