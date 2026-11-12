import { describe, expect, it } from "vitest";
import { normalizeUuids } from "../../../../../src/core/api/normalizeUuids";

const upper = "EE3B8185-C50D-4F2B-AECA-F04F0FB14941";
const lower = "ee3b8185-c50d-4f2b-aeca-f04f0fb14941";

describe("normalizeUuids", () => {
	it("makes a UUID lower case, whatever the key is called", () => {
		expect(normalizeUuids({ field_id: upper, anything: upper })).toEqual({ field_id: lower, anything: lower });
	});

	it("goes through nested objects and lists, also lists of ids in an option", () => {
		const answer = {
			forms: [
				{
					form_id: upper,
					form_fields: [{ field_id: upper, child_forms: [{ form_value_id: upper }], field_options: [{ id: upper, value: { active: [upper, "e5bc4790-1c7b-41a4-9777-d9cfc68b156e"] } }] }],
				},
			],
		};

		expect(normalizeUuids(answer)).toEqual({
			forms: [
				{
					form_id: lower,
					form_fields: [{ field_id: lower, child_forms: [{ form_value_id: lower }], field_options: [{ id: lower, value: { active: [lower, "e5bc4790-1c7b-41a4-9777-d9cfc68b156e"] } }] }],
				},
			],
		});
	});

	it("leaves everything that is not a UUID as it is", () => {
		const answer = { label: "Freeze Organoids", primary_hospital_id: "A-1234", value: "1983-06-29", count: 3, flag: true, nothing: null, id: "ABC", text: `Id ${upper}` };

		expect(normalizeUuids(answer)).toEqual(answer);
	});

	it("leaves a value that only contains a UUID as it is", () => {
		expect(normalizeUuids(`${upper}x`)).toBe(`${upper}x`);
	});

	it("does not change its input", () => {
		const answer = { field_id: upper, list: [upper] };

		normalizeUuids(answer);

		expect(answer).toEqual({ field_id: upper, list: [upper] });
	});

	it.each([undefined, null, 5, true])("returns %s as it is", (value) => {
		expect(normalizeUuids(value)).toBe(value);
	});

	it("takes a UUID alone, as a text answer", () => {
		expect(normalizeUuids(upper)).toBe(lower);
	});
});
