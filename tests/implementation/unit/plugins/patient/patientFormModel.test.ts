import { describe, expect, it } from "vitest";
import { applyFormValues, emptyPatientFormValues, isPatientFormChanged, patientFormValues, validatePatientForm, type PatientFormValues } from "../../../../../src/plugins/patient/patientFormModel";
import type { Patient } from "../../../../../src/plugins/patient/types";

const anna: Patient = {
	id: "id-1",
	first_name: "Anna",
	last_name: "Muster",
	date_of_birth: "1980-01-02",
	sex: "f",
	primary_hospital_id: "05687261",
	identifiers: [{ value: "x", type: "y" }],
};
const valid: PatientFormValues = patientFormValues(anna);
const today = new Date(2026, 9, 20);

describe("patientFormValues", () => {
	it("takes the five fields of the patient", () => {
		expect(patientFormValues(anna)).toEqual({ first_name: "Anna", last_name: "Muster", date_of_birth: "1980-01-02", sex: "f", primary_hospital_id: "05687261" });
	});

	it("is empty for no patient, with no sex chosen", () => {
		expect(patientFormValues()).toEqual({ first_name: "", last_name: "", date_of_birth: "", sex: "", primary_hospital_id: "" });
		expect(emptyPatientFormValues).toEqual(patientFormValues());
	});
});

describe("validatePatientForm", () => {
	it("finds no error in a complete form", () => {
		expect(validatePatientForm(valid, today)).toEqual({});
	});

	it.each(["first_name", "last_name", "date_of_birth", "sex", "primary_hospital_id"] as const)("requires %s", (field) => {
		expect(validatePatientForm({ ...valid, [field]: "" }, today)[field]).toBe("required");
	});

	it("counts a name of blanks only as missing", () => {
		expect(validatePatientForm({ ...valid, first_name: "   " }, today).first_name).toBe("required");
	});

	it.each(["1234567", "123456789", "1234567a", "0568 261"])("accepts only a PIZ of exactly 8 digits: not %s", (piz) => {
		expect(validatePatientForm({ ...valid, primary_hospital_id: piz }, today).primary_hospital_id).toBe("pizFormat");
	});

	it.each(["1980-13-01", "1980-02-30", "02.01.1980", "1980-1-2"])("rejects the date %s as invalid", (date) => {
		expect(validatePatientForm({ ...valid, date_of_birth: date }, today).date_of_birth).toBe("dateInvalid");
	});

	it("rejects a date of birth in the future, but accepts today", () => {
		expect(validatePatientForm({ ...valid, date_of_birth: "2026-10-21" }, today).date_of_birth).toBe("dateFuture");
		expect(validatePatientForm({ ...valid, date_of_birth: "2026-10-20" }, today).date_of_birth).toBeUndefined();
	});

	it("reports all errors at once", () => {
		expect(Object.keys(validatePatientForm(emptyPatientFormValues, today))).toHaveLength(5);
	});
});

describe("applyFormValues", () => {
	it("puts the values into the patient and keeps the id and the identifiers", () => {
		const result = applyFormValues(anna, { ...valid, first_name: "Anne", sex: "u" });

		expect(result).toEqual({ ...anna, first_name: "Anne", sex: "u" });
	});

	it("removes blanks around the names", () => {
		expect(applyFormValues(anna, { ...valid, first_name: "  Anne ", last_name: " Muster  " })).toMatchObject({ first_name: "Anne", last_name: "Muster" });
	});

	it("does not change the given patient", () => {
		applyFormValues(anna, { ...valid, first_name: "Anne" });

		expect(anna.first_name).toBe("Anna");
	});

	it("refuses a form without a sex", () => {
		expect(() => applyFormValues(anna, { ...valid, sex: "" })).toThrow();
	});
});

describe("isPatientFormChanged", () => {
	it("is false for equal values and true for any changed field", () => {
		expect(isPatientFormChanged(valid, { ...valid })).toBe(false);
		expect(isPatientFormChanged(valid, { ...valid, last_name: "Muster2" })).toBe(true);
	});
});
