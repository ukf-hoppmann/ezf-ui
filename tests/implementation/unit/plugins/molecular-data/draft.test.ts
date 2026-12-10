import { describe, expect, it } from "vitest";
import { addPatient, chooseAnalysis, emptyDraft, removePatient, resetPatient, restorePatient, type DraftPatient, type PatientDraft } from "../../../../../src/plugins/molecular-data/selection/draft";

const patient = (patient_id: string): DraftPatient => ({ patient_id, first_name: "F" + patient_id, last_name: "L" + patient_id, primary_hospital_id: "PIZ" + patient_id });

describe("emptyDraft", () => {
	it("holds no differences", () => {
		expect(emptyDraft()).toEqual({ added: [], chosen: {}, removed: [] });
	});

	it("gives a new object each time", () => {
		expect(emptyDraft()).not.toBe(emptyDraft());
	});
});

describe("addPatient", () => {
	it("appends a new patient at the end of added", () => {
		const draft = addPatient(addPatient(emptyDraft(), patient("a")), patient("b"));

		expect(draft.added.map((p) => p.patient_id)).toEqual(["a", "b"]);
	});

	it("leaves the draft unchanged when the patient was already added", () => {
		const draft = addPatient(emptyDraft(), patient("a"));

		expect(addPatient(draft, patient("a"))).toEqual(draft);
	});

	it("restores a patient that is marked as removed instead of adding them", () => {
		const draft: PatientDraft = { added: [], chosen: {}, removed: ["a", "b"] };

		const result = addPatient(draft, patient("a"));

		expect(result).toEqual({ added: [], chosen: {}, removed: ["b"] });
	});

	it("does not change its argument", () => {
		const draft = emptyDraft();
		addPatient(draft, patient("a"));
		expect(draft).toEqual(emptyDraft());
	});
});

describe("removePatient", () => {
	it("drops an added patient and their choice", () => {
		const draft: PatientDraft = { added: [patient("a"), patient("b")], chosen: { a: "x", b: "y" }, removed: [] };

		expect(removePatient(draft, "a")).toEqual({ added: [patient("b")], chosen: { b: "y" }, removed: [] });
	});

	it("marks a loaded patient as removed and drops their choice", () => {
		const draft: PatientDraft = { added: [], chosen: { a: "x", b: "y" }, removed: [] };

		expect(removePatient(draft, "a")).toEqual({ added: [], chosen: { b: "y" }, removed: ["a"] });
	});

	it("marks a patient only once", () => {
		const draft: PatientDraft = { added: [], chosen: {}, removed: ["a"] };

		expect(removePatient(draft, "a").removed).toEqual(["a"]);
	});
});

describe("chooseAnalysis", () => {
	it("sets and replaces the choice of a patient", () => {
		const first = chooseAnalysis(emptyDraft(), "a", "x");
		const second = chooseAnalysis(first, "a", "y");

		expect(first.chosen).toEqual({ a: "x" });
		expect(second.chosen).toEqual({ a: "y" });
		expect(first.chosen).toEqual({ a: "x" });
	});
});

describe("resetPatient", () => {
	it("removes the choice of the patient only", () => {
		const draft: PatientDraft = { added: [], chosen: { a: "x", b: "y" }, removed: [] };

		expect(resetPatient(draft, "a").chosen).toEqual({ b: "y" });
	});

	it("leaves a draft without a choice alone", () => {
		expect(resetPatient(emptyDraft(), "a")).toEqual(emptyDraft());
	});
});

describe("restorePatient", () => {
	it("takes the patient out of removed", () => {
		const draft: PatientDraft = { added: [], chosen: {}, removed: ["a", "b"] };

		expect(restorePatient(draft, "a").removed).toEqual(["b"]);
	});
});
