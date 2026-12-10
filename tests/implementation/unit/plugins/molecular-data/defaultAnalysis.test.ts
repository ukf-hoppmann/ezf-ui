import { describe, expect, it } from "vitest";
import { defaultAnalysis } from "../../../../../src/plugins/molecular-data/selection/defaultAnalysis";
import type { PatientAnalysis } from "../../../../../src/plugins/molecular-data/types";

const analysis = (analysis_id: string, has_snv_data: boolean): PatientAnalysis => ({
	analysis_id,
	created_at: null,
	start_of_analysis: null,
	date_of_report: null,
	pipeline: null,
	reference_genome: null,
	samples: [],
	has_snv_data,
});

describe("defaultAnalysis", () => {
	it("takes the first analysis with SNV data in the order of the backend", () => {
		expect(defaultAnalysis([analysis("a", false), analysis("b", true), analysis("c", true)])?.analysis_id).toBe("b");
	});

	it("takes the first one when it has SNV data", () => {
		expect(defaultAnalysis([analysis("a", true), analysis("b", true)])?.analysis_id).toBe("a");
	});

	it("is null without analyses or when none has SNV data", () => {
		expect(defaultAnalysis([])).toBeNull();
		expect(defaultAnalysis([analysis("a", false)])).toBeNull();
	});
});
