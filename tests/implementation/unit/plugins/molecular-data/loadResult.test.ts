import { describe, expect, it } from "vitest";
import { toLoadResult } from "../../../../../src/plugins/molecular-data/loading/loadResult";
import type { SnvLoadResponse } from "../../../../../src/plugins/molecular-data/types";

const response = (overrides: Partial<SnvLoadResponse>): SnvLoadResponse => ({
	status: "loaded",
	load_id: "load-1",
	generation: 4,
	patients: [{ patient_id: "p1", analysis_id: "a1" }],
	variant_count: 10,
	annotation_names: [],
	duration_ms: 5,
	warnings: [],
	...overrides,
});

describe("toLoadResult", () => {
	it("names the generation of a load that happened", () => {
		expect(toLoadResult(response({}))).toEqual({ status: "loaded", generation: 4 });
	});

	it("names the patients without analysis when nothing was loaded", () => {
		const result = toLoadResult(
			response({
				status: "not_loaded",
				generation: 0,
				patients: [],
				warnings: [
					{ code: "NO_ANALYSIS_FOUND", patient_id: "p2", analysis_id: null, message: "m2" },
					{ code: "OTHER", patient_id: "p9", analysis_id: null, message: "m9" },
					{ code: "NO_ANALYSIS_FOUND", patient_id: "p3", analysis_id: null, message: "m3" },
				],
			}),
		);
		expect(result).toEqual({ status: "not_loaded", missingPatientIds: ["p2", "p3"] });
	});

	it("gives an empty list when the backend names nobody", () => {
		expect(toLoadResult(response({ status: "not_loaded", warnings: [] }))).toEqual({ status: "not_loaded", missingPatientIds: [] });
	});
});
