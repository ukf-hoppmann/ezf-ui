import { describe, expect, it } from "vitest";
import { addPatient, patientIds, removePatient } from "../../../../../src/plugins/molecular-data/selection/selection";
import type { Patient } from "../../../../../src/plugins/patient";

const patient = (id: string, piz = `piz-${id}`): Patient => ({
	id,
	first_name: "Vor",
	last_name: `Nach-${id}`,
	date_of_birth: "1980-01-01",
	sex: "u",
	primary_hospital_id: piz,
	identifiers: [],
});

describe("selection", () => {
	it("adds a patient at the end", () => {
		expect(addPatient([patient("a")], patient("b")).map((p) => p.id)).toEqual(["a", "b"]);
	});

	it("does not take the same patient twice and keeps the same list", () => {
		const list = [patient("a")];
		expect(addPatient(list, patient("a"))).toBe(list);
	});

	it("removes a patient by id and leaves the others in order", () => {
		expect(removePatient([patient("a"), patient("b"), patient("c")], "b").map((p) => p.id)).toEqual(["a", "c"]);
	});

	it("leaves the list as it is when the patient is not in it", () => {
		const list = [patient("a")];
		expect(removePatient(list, "x")).toBe(list);
	});

	it("gives the ids for the load in the order of the list", () => {
		expect(patientIds([patient("b"), patient("a")])).toEqual(["b", "a"]);
	});
});
