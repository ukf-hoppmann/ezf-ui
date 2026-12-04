import { describe, expect, it } from "vitest";
import { changedElsewhere, stateKey } from "../../../../../src/plugins/molecular-data/state/changedState";

const key = (generation: number, ...patientIds: string[]) => ({ generation, patientIds });

describe("changedElsewhere", () => {
	it("is false for the first answer, whatever it holds", () => {
		expect(changedElsewhere(undefined, key(1, "p1"), undefined)).toBe(false);
		expect(changedElsewhere(undefined, null, undefined)).toBe(false);
	});

	it("is false while nothing changed", () => {
		expect(changedElsewhere(key(2, "p1", "p2"), key(2, "p1", "p2"), undefined)).toBe(false);
	});

	it("is true for another generation", () => {
		expect(changedElsewhere(key(2, "p1"), key(3, "p1"), undefined)).toBe(true);
	});

	it("is true for other patients in the same generation", () => {
		expect(changedElsewhere(key(2, "p1"), key(2, "p2"), undefined)).toBe(true);
	});

	it("is true when data appears after an empty cache", () => {
		expect(changedElsewhere(null, key(1, "p1"), undefined)).toBe(true);
	});

	it("is false when the data expires: the display says that nothing is loaded", () => {
		expect(changedElsewhere(key(2, "p1"), null, undefined)).toBe(false);
		expect(changedElsewhere(null, null, undefined)).toBe(false);
	});

	it("is false for the load this tab started itself", () => {
		expect(changedElsewhere(key(2, "p1"), key(3, "p2"), 3)).toBe(false);
		expect(changedElsewhere(null, key(1, "p1"), 1)).toBe(false);
	});

	it("is true again when another tab loads after this tab's own load", () => {
		expect(changedElsewhere(key(3, "p2"), key(4, "p3"), 3)).toBe(true);
	});
});

describe("stateKey", () => {
	it("is null while nothing is loaded and sorts the patient ids", () => {
		expect(stateKey({ status: "none", loading: false })).toBeNull();
		expect(stateKey({ status: "loaded", loading: false, generation: 4, patients: [{ patient_id: "b", analysis_id: "x" }, { patient_id: "a", analysis_id: "y" }], variant_count: 1, annotation_names: [], loaded_at: "2026-12-03T10:00:00Z", warnings: [], filter: null })).toEqual({
			generation: 4,
			patientIds: ["a", "b"],
		});
	});

	it("is undefined while the first answer is missing or failed", () => {
		expect(stateKey({ status: "pending" })).toBeUndefined();
		expect(stateKey({ status: "error", error: new Error("x"), retry: () => undefined })).toBeUndefined();
	});
});
