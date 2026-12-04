import { describe, expect, it } from "vitest";
import { patientDisplay } from "../../../../../src/plugins/molecular-data/state/patientDisplay";

describe("patientDisplay", () => {
	it("gives name and PIZ when the backend sent them", () => {
		expect(patientDisplay({ patient_id: "0b9c1e52-aaaa", analysis_id: "a", first_name: "Anna", last_name: "Muster", primary_hospital_id: "123" })).toEqual({
			name: "Anna Muster",
			piz: "123",
			shortId: "0b9c1e52",
		});
	});

	it("falls back to the short id when the backend sent no name and PIZ", () => {
		expect(patientDisplay({ patient_id: "0b9c1e52-aaaa", analysis_id: "a" })).toEqual({ name: null, piz: null, shortId: "0b9c1e52" });
	});

	it("uses the part of the name that exists", () => {
		expect(patientDisplay({ patient_id: "p1", analysis_id: "a", last_name: "Muster" }).name).toBe("Muster");
		expect(patientDisplay({ patient_id: "p1", analysis_id: "a", first_name: "Anna", last_name: "" }).name).toBe("Anna");
	});
});
