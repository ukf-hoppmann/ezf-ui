import { describe, expect, it } from "vitest";
import { coreContributions } from "../../../../../src/app/coreContributions";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { createAppStore, initI18n, type PluginSelection } from "../../../../../src/core";
import { molecularDataApi } from "../../../../../src/plugins/molecular-data/api";
import type { SnvLoadResponse, SnvState } from "../../../../../src/plugins/molecular-data/types";
import { fakeConnection } from "../../../../helpers/fakeBackend";
import { jsonAnswer } from "../../../../helpers/patientHost";

const config: PluginSelection = { plugins: { patient: { enabled: true }, "molecular-data": { enabled: true, features: { filter: true } } } };

const none: SnvState = { status: "none", loading: false };
const loadedState: SnvState = {
	status: "loaded",
	loading: false,
	load_id: "load-1",
	generation: 1,
	patients: [{ patient_id: "a1b2", analysis_id: "c3d4" }],
	variant_count: 10,
	annotation_names: ["gnomad"],
	loaded_at: "2026-12-03T10:00:00Z",
	warnings: [],
	filter: null,
};
const loadResponse = (status: SnvLoadResponse["status"]): SnvLoadResponse => ({
	status,
	load_id: "load-1",
	generation: 1,
	patients: [{ patient_id: "a1b2", analysis_id: "c3d4" }],
	variant_count: 10,
	annotation_names: ["gnomad"],
	duration_ms: 5,
	warnings: [{ code: "W", patient_id: null, analysis_id: null, message: "m" }],
});

/** The store of the app with the plugin `molecular-data` on a fake backend. */
async function start(answers: Parameters<typeof fakeConnection>[0]) {
	const i18n = await initI18n({ lng: "en" });
	const registry = await startPlugins({ config, catalogue, i18n, coreContributions });
	if (!registry) throw new Error("the plugins did not start");
	const backend = fakeConnection(answers);
	const store = createAppStore({ registry, connection: backend.connection });
	return { store, backend };
}

const stateCalls = (requests: Request[]) => requests.filter((request) => new URL(request.url).pathname === "/getSnvState");

describe("the API of molecular-data", () => {
	it("is registered under molecular-data.api", async () => {
		const { store } = await start({});

		expect(Object.keys(store.getState())).toContain("molecular-data.api");
	});

	it("asks the backend for the state with GET getSnvState", async () => {
		const { store, backend } = await start({ "/getSnvState": () => jsonAnswer(loadedState) });

		const result = await store.dispatch(molecularDataApi.endpoints.getSnvState.initiate());

		expect(result.data).toEqual(loadedState);
		expect(backend.requests[0]!.method).toBe("GET");
	});

	it("sends the patient ids to POST loadSnvData as they are and returns the answer", async () => {
		const { store, backend } = await start({ "/loadSnvData": () => jsonAnswer(loadResponse("loaded")) });

		const result = await store.dispatch(molecularDataApi.endpoints.loadSnvData.initiate(["a1b2", "e5f6"]));

		expect(result).toEqual({ data: loadResponse("loaded") });
		const request = backend.requests[0]!;
		expect(request.method).toBe("POST");
		expect(await request.json()).toEqual({ patient_ids: ["a1b2", "e5f6"] });
	});

	it.each(["loaded", "not_loaded"] as const)("asks for the state again after a load that answered %s", async (status) => {
		const { store, backend } = await start({ "/getSnvState": () => jsonAnswer(none), "/loadSnvData": () => jsonAnswer(loadResponse(status)) });
		const subscription = store.dispatch(molecularDataApi.endpoints.getSnvState.initiate());
		await subscription;
		expect(stateCalls(backend.requests)).toHaveLength(1);

		await store.dispatch(molecularDataApi.endpoints.loadSnvData.initiate(["a1b2"]));

		await expect.poll(() => stateCalls(backend.requests).length).toBe(2);
		subscription.unsubscribe();
	});

	it("does not ask for the state again when the load failed", async () => {
		const { store, backend } = await start({ "/getSnvState": () => jsonAnswer(none), "/loadSnvData": () => new Response(null, { status: 403 }) });
		const subscription = store.dispatch(molecularDataApi.endpoints.getSnvState.initiate());
		await subscription;

		const result = await store.dispatch(molecularDataApi.endpoints.loadSnvData.initiate(["a1b2"]));

		expect(result.error).toBeDefined();
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(stateCalls(backend.requests)).toHaveLength(1);
		subscription.unsubscribe();
	});

	it("reports a 403 on the state as an error", async () => {
		const { store } = await start({ "/getSnvState": () => new Response(null, { status: 403 }) });

		const result = await store.dispatch(molecularDataApi.endpoints.getSnvState.initiate());

		expect(result.error).toBeDefined();
		expect(result.data).toBeUndefined();
	});
});
