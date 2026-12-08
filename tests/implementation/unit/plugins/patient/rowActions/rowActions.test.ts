import { describe, expect, it } from "vitest";
import { isPatientRowAction } from "../../../../../../src/plugins/patient/rowActions/rowActions";

describe("isPatientRowAction", () => {
	it("accepts an action without additional fields", () => {
		expect(isPatientRowAction({})).toBe(true);
	});

	it("accepts a full action", () => {
		expect(isPatientRowAction({ target: { ownerId: "a", name: "b", host: { ownerId: "c", name: "d" } }, view: { edit: "1" }, primary: true, inline: true })).toBe(true);
		expect(isPatientRowAction({ primary: false, view: {} })).toBe(true);
	});

	it.each([
		["target is a string", { target: "x" }],
		["target is null", { target: null }],
		["target without name", { target: { ownerId: "a" } }],
		["target ownerId is no string", { target: { ownerId: 1, name: "b" } }],
		["host is incomplete", { target: { ownerId: "a", name: "b", host: { ownerId: "c" } } }],
		["host is no object", { target: { ownerId: "a", name: "b", host: "c" } }],
		["view is a string", { view: "edit=1" }],
		["view is null", { view: null }],
		["view has a non-string value", { view: { edit: 1 } }],
		["primary is a string", { primary: "true" }],
		["primary is a number", { primary: 1 }],
		["inline is a string", { inline: "true" }],
	])("rejects an action where %s", (_, fields) => {
		expect(isPatientRowAction(fields)).toBe(false);
	});
});
