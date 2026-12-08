import { describe, expect, it } from "vitest";
import type { Patient } from "../../../../../src/plugins/patient";
import { overviewRowOf } from "../../../../../src/plugins/process-manager/overview/overviewRows";

const pv = "pv-1";
const patient: Patient = { id: "id-1", first_name: "Anna", last_name: "Muster", date_of_birth: "1980-01-02", sex: "f", primary_hospital_id: "05687261", identifiers: [] };

describe("overviewRowOf", () => {
	it("collects the field values of all forms by field_id", () => {
		const row = overviewRowOf({
			process_value_id: pv,
			patient,
			fieldsByForms: [
				{ fields: [{ field_id: "a", field_value: "x" }, { field_id: "b", field_value: 3 }] },
				{ fields: [{ field_id: "c", field_value: true }] },
			],
		});

		expect(row).toEqual({ process_value_id: pv, active: true, patient, values: { a: "x", b: 3, c: true } });
	});

	it("gives empty values as null", () => {
		expect(overviewRowOf({ process_value_id: pv, patient, fieldsByForms: [{ fields: [{ field_id: "a" }, { field_id: "b", field_value: null }] }] }).values).toEqual({ a: null, b: null });
	});

	it("also reads the singular spelling of the spec, fieldsByForm", () => {
		expect(overviewRowOf({ process_value_id: pv, patient, fieldsByForm: [{ fields: [{ field_id: "a", field_value: "x" }] }] }).values).toEqual({ a: "x" });
	});

	it("takes the id of the process and whether it is active from the row: they belong to the process, not to a field", () => {
		const active = overviewRowOf({ process_value_id: "pv-a", active: true, patient, fieldsByForms: [{ fields: [{ field_id: "a", field_value: "x", active: false }] }] });
		const inactive = overviewRowOf({ process_value_id: "pv-b", active: false, patient });

		expect([active.process_value_id, active.active]).toEqual(["pv-a", true]);
		expect([inactive.process_value_id, inactive.active]).toEqual(["pv-b", false]);
	});

	it("counts a row without the flag as active", () => {
		expect(overviewRowOf({ process_value_id: pv, patient }).active).toBe(true);
	});

	it("has no values for a row without fields", () => {
		expect(overviewRowOf({ process_value_id: pv, patient }).values).toEqual({});
		expect(overviewRowOf({ process_value_id: pv, patient, fieldsByForms: [{}] }).values).toEqual({});
	});

	it("takes the first value of a field that appears in several forms", () => {
		expect(overviewRowOf({ process_value_id: pv, patient, fieldsByForms: [{ fields: [{ field_id: "a", field_value: "first" }] }, { fields: [{ field_id: "a", field_value: "second" }] }] }).values).toEqual({ a: "first" });
	});
});
