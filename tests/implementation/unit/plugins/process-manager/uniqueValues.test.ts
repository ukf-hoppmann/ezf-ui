import { describe, expect, it } from "vitest";
import { flattenValues, takenValuesOf } from "../../../../../src/plugins/process-manager/form/uniqueValues";
import { field } from "../../../../helpers/processManagerForms";

describe("flattenValues", () => {
	it("gives the values of a flat list as they are", () => {
		expect(flattenValues(["a", 2, true])).toEqual(["a", 2, true]);
	});

	it("flattens lists inside the list, at any depth (the backend may group the values)", () => {
		expect(flattenValues([["a", "b"], "c", [["d"]]])).toEqual(["a", "b", "c", "d"]);
	});

	it("gives no values for anything that is no list", () => {
		expect(flattenValues(undefined)).toEqual([]);
		expect(flattenValues(null)).toEqual([]);
		expect(flattenValues("a")).toEqual([]);
	});
});

describe("takenValuesOf", () => {
	const loaded = { a: ["x", "y"], b: [3] };

	it("gives the loaded values of the field", () => {
		expect(takenValuesOf(loaded)(field("a", "str"))).toEqual(["x", "y"]);
		expect(takenValuesOf(loaded)(field("b", "integer"))).toEqual([3]);
	});

	it("gives none for a field that was not loaded", () => {
		expect(takenValuesOf(loaded)(field("c", "str"))).toEqual([]);
	});
});
