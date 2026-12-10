import { describe, expect, it } from "vitest";
import { analysisDate, analysisPipeline, analysisReferenceGenome, analysisSamples } from "../../../../../src/plugins/molecular-data/selection/analysisDisplay";
import type { PatientAnalysis } from "../../../../../src/plugins/molecular-data/types";

const analysis = (overrides: Partial<PatientAnalysis> = {}): PatientAnalysis => ({
	analysis_id: "a1",
	created_at: "2026-11-03T10:12:00",
	start_of_analysis: "2026-11-01T08:00:00",
	date_of_report: "2026-11-05T00:00:00",
	pipeline: { name: "pipe", version: "1.2" },
	reference_genome: { name: "GRCh38" },
	samples: [],
	has_snv_data: true,
	...overrides,
});

const sample = (sample_type: string | null, tissue_type: string | null, tumor_cell_content: number | null) => ({ sample_id: "s", sample_type, tissue_type, tumor_cell_content });

describe("analysisDate", () => {
	it("formats start_of_analysis as a medium date in the language of the UI", () => {
		expect(analysisDate(analysis(), "de")).toBe(new Intl.DateTimeFormat("de", { dateStyle: "medium" }).format(new Date("2026-11-01T08:00:00")));
		expect(analysisDate(analysis(), "en")).toBe(new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date("2026-11-01T08:00:00")));
		expect(analysisDate(analysis(), "de")).toContain("2026");
	});

	it("shows a dash when start_of_analysis is missing, without a substitute date", () => {
		expect(analysisDate(analysis({ start_of_analysis: null }), "de")).toBe("–");
	});

	it("shows a dash for an invalid date", () => {
		expect(analysisDate(analysis({ start_of_analysis: "not a date" }), "de")).toBe("–");
		expect(analysisDate(analysis({ start_of_analysis: "" }), "de")).toBe("–");
	});
});

describe("analysisPipeline", () => {
	it("gives name and version", () => {
		expect(analysisPipeline(analysis())).toBe("pipe 1.2");
	});

	it("shows a dash when the pipeline or all its parts are null", () => {
		expect(analysisPipeline(analysis({ pipeline: null }))).toBe("–");
		expect(analysisPipeline(analysis({ pipeline: { name: null, version: null } }))).toBe("–");
	});

	it("shows only the part that exists", () => {
		expect(analysisPipeline(analysis({ pipeline: { name: "pipe", version: null } }))).toBe("pipe");
		expect(analysisPipeline(analysis({ pipeline: { name: null, version: "2.0" } }))).toBe("2.0");
	});
});

describe("analysisReferenceGenome", () => {
	it("gives the name, else a dash", () => {
		expect(analysisReferenceGenome(analysis())).toBe("GRCh38");
		expect(analysisReferenceGenome(analysis({ reference_genome: null }))).toBe("–");
		expect(analysisReferenceGenome(analysis({ reference_genome: { name: null } }))).toBe("–");
	});
});

describe("analysisSamples", () => {
	it("shows a dash without samples", () => {
		expect(analysisSamples(analysis({ samples: [] }))).toBe("–");
	});

	it("gives sample type with tissue type and tumor cell content, separated by ' · '", () => {
		const samples = [sample("tumor", "lung", 60), sample("germline", "blood", null)];
		expect(analysisSamples(analysis({ samples }))).toBe("tumor (lung, 60 %) · germline (blood)");
	});

	it("shows the content without decimals, also for 60.0 and fractions", () => {
		expect(analysisSamples(analysis({ samples: [sample("tumor", null, 60.0)] }))).toBe("tumor (60 %)");
		expect(analysisSamples(analysis({ samples: [sample("tumor", null, 33.6)] }))).toBe("tumor (34 %)");
		expect(analysisSamples(analysis({ samples: [sample("tumor", null, 0)] }))).toBe("tumor (0 %)");
	});

	it("shows only what is set", () => {
		expect(analysisSamples(analysis({ samples: [sample("tumor", null, null)] }))).toBe("tumor");
		expect(analysisSamples(analysis({ samples: [sample(null, "lung", 60)] }))).toBe("lung, 60 %");
		expect(analysisSamples(analysis({ samples: [sample("tumor", "lung", null), sample(null, null, null)] }))).toBe("tumor (lung)");
	});

	it("shows a dash when no sample has anything to show", () => {
		expect(analysisSamples(analysis({ samples: [sample(null, null, null)] }))).toBe("–");
	});

	it("does not translate sample_type and tissue_type", () => {
		expect(analysisSamples(analysis({ samples: [sample("Keimbahn", "Blut", null)] }))).toBe("Keimbahn (Blut)");
	});
});
