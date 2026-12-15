import { describe, expect, it } from "vitest";
import { coreContributions } from "../../../../../src/app/coreContributions";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { backendMessageOf } from "../../../../../src/core/api/backendMessage";
import { createAppStore, initI18n, type PluginSelection } from "../../../../../src/core";
import { molecularDataApi } from "../../../../../src/plugins/molecular-data/api";
import type { PatientAnalyses, SnvColumns, SnvLoadResponse, SnvState, SnvTablePage } from "../../../../../src/plugins/molecular-data/types";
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
const loadResponse = (): SnvLoadResponse => ({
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

	it("sends the selections to POST loadSnvData as they are and returns the answer", async () => {
		const { store, backend } = await start({ "/loadSnvData": () => jsonAnswer(loadResponse()) });

		const result = await store.dispatch(molecularDataApi.endpoints.loadSnvData.initiate([
			{ patient_id: "a1b2", analysis_id: "c3d4" },
			{ patient_id: "e5f6", analysis_id: "g7h8" },
		]));

		expect(result).toEqual({ data: loadResponse() });
		const request = backend.requests[0]!;
		expect(request.method).toBe("POST");
		expect(await request.json()).toEqual({
			selections: [
				{ patient_id: "a1b2", analysis_id: "c3d4" },
				{ patient_id: "e5f6", analysis_id: "g7h8" },
			],
		});
	});

	it("asks for the state again after a successful load", async () => {
		const { store, backend } = await start({ "/getSnvState": () => jsonAnswer(none), "/loadSnvData": () => jsonAnswer(loadResponse()) });
		const subscription = store.dispatch(molecularDataApi.endpoints.getSnvState.initiate());
		await subscription;
		expect(stateCalls(backend.requests)).toHaveLength(1);

		await store.dispatch(molecularDataApi.endpoints.loadSnvData.initiate([{ patient_id: "a1b2", analysis_id: "c3d4" }]));

		await expect.poll(() => stateCalls(backend.requests).length).toBe(2);
		subscription.unsubscribe();
	});

	it("does not ask for the state again when the load failed", async () => {
		const { store, backend } = await start({ "/getSnvState": () => jsonAnswer(none), "/loadSnvData": () => new Response(null, { status: 403 }) });
		const subscription = store.dispatch(molecularDataApi.endpoints.getSnvState.initiate());
		await subscription;

		const result = await store.dispatch(molecularDataApi.endpoints.loadSnvData.initiate([{ patient_id: "a1b2", analysis_id: "c3d4" }]));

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
	describe("getPatientAnalyses", () => {
		const analyses: PatientAnalyses = {
			patient_id: "a1b2",
			analyses: [
				{
					analysis_id: "c3d4",
					created_at: "2026-11-03T10:12:00",
					start_of_analysis: "2026-11-01T08:00:00",
					date_of_report: null,
					pipeline: { name: "pipe", version: "1.0" },
					reference_genome: { name: "GRCh38" },
					samples: [{ sample_id: "s1", sample_type: "tumor", tissue_type: "lung", tumor_cell_content: 60 }],
					has_snv_data: true,
				},
			],
		};

		it("asks with GET getPatientAnalyses and the patient_id as query parameter and returns the answer", async () => {
			const { store, backend } = await start({ "/getPatientAnalyses": () => jsonAnswer(analyses) });

			const result = await store.dispatch(molecularDataApi.endpoints.getPatientAnalyses.initiate("a1b2"));

			expect(result.data).toEqual(analyses);
			const request = backend.requests[0]!;
			expect(request.method).toBe("GET");
			expect(new URL(request.url).searchParams.get("patient_id")).toBe("a1b2");
		});

		it("keeps one cache entry per patient", async () => {
			const { store, backend } = await start({ "/getPatientAnalyses": () => jsonAnswer(analyses) });

			await store.dispatch(molecularDataApi.endpoints.getPatientAnalyses.initiate("a1b2"));
			await store.dispatch(molecularDataApi.endpoints.getPatientAnalyses.initiate("a1b2"));
			await store.dispatch(molecularDataApi.endpoints.getPatientAnalyses.initiate("e5f6"));

			expect(backend.requests.map((request) => new URL(request.url).searchParams.get("patient_id"))).toEqual(["a1b2", "e5f6"]);
		});

		it("reports a 500 with the error contract as an error", async () => {
			const body = { status: 500, code: "variant_filter_analysis_list_failed", user_message: "Lesen fehlgeschlagen", display_handling: { severity: "error", behavior: "dismissable" } };
			const answer = new Response(JSON.stringify(body), { status: 500, headers: { "Content-Type": "application/json" } });
			const { store } = await start({ "/getPatientAnalyses": () => answer.clone() });

			const result = await store.dispatch(molecularDataApi.endpoints.getPatientAnalyses.initiate("a1b2"));

			expect(result.data).toBeUndefined();
			expect(result.error).toMatchObject({ status: 500 });
			expect(backendMessageOf(result.error)).toEqual({
				message: "Lesen fehlgeschlagen",
				code: "variant_filter_analysis_list_failed",
				display: { severity: "error", behavior: "dismissable" },
			});
		});
	});
	describe("getSnvColumns", () => {
		const columns: SnvColumns = {
			generation: 3,
			columns: [
				{ path: ["variant", "chromosome"], group: "variant", label: "chromosome", type: "text" },
				{ path: ["specific", "p-1", "zygosity"], group: "specific", label: "zygosity", type: "enum", values: ["het", "hom"] },
			],
		};

		it("asks with GET getSnvColumns, sends no generation and returns the answer", async () => {
			const { store, backend } = await start({ "/getSnvColumns": () => jsonAnswer(columns) });

			const result = await store.dispatch(molecularDataApi.endpoints.getSnvColumns.initiate(3));

			expect(result.data).toEqual(columns);
			const request = backend.requests[0]!;
			expect(request.method).toBe("GET");
			expect(new URL(request.url).search).toBe("");
		});

		it("keeps one cache entry per generation", async () => {
			const { store, backend } = await start({ "/getSnvColumns": () => jsonAnswer(columns) });

			await store.dispatch(molecularDataApi.endpoints.getSnvColumns.initiate(3));
			await store.dispatch(molecularDataApi.endpoints.getSnvColumns.initiate(3));
			await store.dispatch(molecularDataApi.endpoints.getSnvColumns.initiate(4));

			expect(backend.requests).toHaveLength(2);
		});

		it("reports 404 snv_cache_not_found as an error with its code", async () => {
			const body = { status: 404, code: "snv_cache_not_found", user_message: "Nichts geladen" };
			const { store } = await start({ "/getSnvColumns": () => new Response(JSON.stringify(body), { status: 404, headers: { "Content-Type": "application/json" } }) });

			const result = await store.dispatch(molecularDataApi.endpoints.getSnvColumns.initiate(3));

			expect(result.error).toMatchObject({ status: 404 });
			expect(backendMessageOf(result.error)?.code).toBe("snv_cache_not_found");
		});
	});

	describe("getSnvTable", () => {
		const page: SnvTablePage = {
			source: "loaded",
			total: 2,
			offset: 25,
			generation: 3,
			rows: [{ variant_id: "v-1", variant: { chromosome: "1" }, general: { hugo_symbol: ["TESTGENE1"] }, specific: { "p-1": { zygosity: "hom" } } }],
		};
		/** The row range the request carries in its Base64 `filter`. */
		const rangeOf = (request: Request) => {
			const url = new URL(request.url);
			const bytes = Uint8Array.from(atob(url.searchParams.get("filter")!), (char) => char.charCodeAt(0));
			const { startrow, endrow, filtering, sorting } = JSON.parse(new TextDecoder().decode(bytes)).tablefilterquery.properties;
			return { startrow, endrow, filtering, sorting };
		};

		it("asks with GET getSnvTable, table=snv and the row range in filter, and returns the answer", async () => {
			const { store, backend } = await start({ "/getSnvTable": () => jsonAnswer(page) });

			const result = await store.dispatch(molecularDataApi.endpoints.getSnvTable.initiate({ generation: 3, startRow: 25, endRow: 50 }));

			expect(result.data).toEqual(page);
			const request = backend.requests[0]!;
			expect(request.method).toBe("GET");
			expect(new URL(request.url).pathname).toBe("/getSnvTable");
			expect(new URL(request.url).searchParams.get("table")).toBe("snv");
			expect(new URL(request.url).searchParams.has("generation")).toBe(false);
			const range = rangeOf(request);
			expect(range.startrow).toMatchObject({ minimum: 26 });
			expect(range.endrow).toMatchObject({ maximum: 50 });
			expect(range.sorting).toBeNull();
			expect(range.filtering.columns).toEqual([]);
		});

		it("asks for the first page from row 0", async () => {
			const { store, backend } = await start({ "/getSnvTable": () => jsonAnswer(page) });

			await store.dispatch(molecularDataApi.endpoints.getSnvTable.initiate({ generation: 3, startRow: 0, endRow: 25 }));

			expect(rangeOf(backend.requests[0]!).startrow).toMatchObject({ minimum: 0 });
		});

		it("keeps one cache entry per generation and range", async () => {
			const { store, backend } = await start({ "/getSnvTable": () => jsonAnswer(page) });
			const ask = (generation: number, startRow: number) => store.dispatch(molecularDataApi.endpoints.getSnvTable.initiate({ generation, startRow, endRow: startRow + 25 }));

			await ask(3, 0);
			await ask(3, 0);
			await ask(3, 25);
			await ask(4, 0);

			expect(backend.requests).toHaveLength(3);
		});

		it("reports 404 snv_cache_not_found as an error with its code", async () => {
			const body = { status: 404, code: "snv_cache_not_found", user_message: "Nichts geladen" };
			const { store } = await start({ "/getSnvTable": () => new Response(JSON.stringify(body), { status: 404, headers: { "Content-Type": "application/json" } }) });

			const result = await store.dispatch(molecularDataApi.endpoints.getSnvTable.initiate({ generation: 3, startRow: 0, endRow: 25 }));

			expect(result.error).toMatchObject({ status: 404 });
			expect(backendMessageOf(result.error)?.code).toBe("snv_cache_not_found");
		});

		it("reports another error with the error contract", async () => {
			const body = { status: 503, code: "variant_filter_cache_capacity", user_message: "Voll", display_handling: { severity: "error", behavior: "dismissable" } };
			const { store } = await start({ "/getSnvTable": () => new Response(JSON.stringify(body), { status: 503, headers: { "Content-Type": "application/json" } }) });

			const result = await store.dispatch(molecularDataApi.endpoints.getSnvTable.initiate({ generation: 3, startRow: 0, endRow: 25 }));

			expect(result.data).toBeUndefined();
			expect(backendMessageOf(result.error)?.code).toBe("variant_filter_cache_capacity");
		});
	});
});
