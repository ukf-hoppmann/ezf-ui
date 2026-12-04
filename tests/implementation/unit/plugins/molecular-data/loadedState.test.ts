import { describe, expect, it, vi } from "vitest";
import { toLoadedState } from "../../../../../src/plugins/molecular-data/state/loadedState";
import type { SnvState } from "../../../../../src/plugins/molecular-data/types";

const loaded: SnvState = {
	status: "loaded",
	loading: false,
	load_id: "load-1",
	generation: 3,
	patients: [{ patient_id: "p1", analysis_id: "a1" }],
	variant_count: 120,
	annotation_names: ["gnomad", "clinvar"],
	loaded_at: "2026-12-03T10:00:00Z",
	warnings: [],
	filter: null,
};

const refetch = vi.fn();
const query = (overrides: Partial<Parameters<typeof toLoadedState>[0]> = {}) => ({ data: undefined, isError: false, error: undefined, refetch, ...overrides });

describe("toLoadedState", () => {
	it("is pending while the first request runs", () => {
		expect(toLoadedState(query())).toEqual({ status: "pending" });
	});

	it("is none, with loading, when nothing is loaded", () => {
		expect(toLoadedState(query({ data: { status: "none", loading: false } }))).toEqual({ status: "none", loading: false });
		expect(toLoadedState(query({ data: { status: "none", loading: true } }))).toEqual({ status: "none", loading: true });
	});

	it("is loaded with the fields of the backend", () => {
		expect(toLoadedState(query({ data: loaded }))).toEqual({
			status: "loaded",
			loading: false,
			generation: 3,
			patients: [{ patient_id: "p1", analysis_id: "a1" }],
			variant_count: 120,
			annotation_names: ["gnomad", "clinvar"],
			loaded_at: "2026-12-03T10:00:00Z",
			warnings: [],
			filter: null,
		});
	});

	it("hands the applied filter and warnings without patient through", () => {
		const filter = { settings: { mode: "x" }, kept_variant_count: 7, applied_at: "2026-12-03T10:05:00Z" };
		const warnings = [{ code: "TEMPORARY_ANALYSIS_AUTO_SELECTION", patient_id: null, analysis_id: null, message: "m" }];
		const state = toLoadedState(query({ data: { ...loaded, loading: true, filter, warnings } }));

		expect(state).toMatchObject({ status: "loaded", loading: true, filter, warnings });
	});

	it("keeps the known state while it is only fetched again", () => {
		expect(toLoadedState(query({ data: loaded }))).toMatchObject({ status: "loaded" });
	});

	it("is error, with the caught error and a retry, when the request failed", () => {
		const failure = { status: 403 };
		const state = toLoadedState(query({ isError: true, error: failure }));

		expect(state).toMatchObject({ status: "error", error: failure });
		if (state.status !== "error") throw new Error("not an error");
		state.retry();
		expect(refetch).toHaveBeenCalledTimes(1);
	});

	it("is error, never none or loaded, when fetching again failed after a state was known", () => {
		expect(toLoadedState(query({ data: loaded, isError: true, error: new Error("x") })).status).toBe("error");
		expect(toLoadedState(query({ data: { status: "none", loading: false }, isError: true, error: new Error("x") })).status).toBe("error");
	});
});
