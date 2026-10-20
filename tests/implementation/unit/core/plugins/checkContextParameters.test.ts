import { describe, expect, it } from "vitest";
import { checkContextParameters, coreParameters } from "../../../../../src/core/plugins/checkContextParameters";
import { checkDefinition } from "../../../../../src/core/plugins/checkDefinition";

const i18n = { de: {}, en: {}, fr: {} };

describe("checkContextParameters", () => {
	it.each([
		["no field", undefined],
		["an empty list", []],
		["simple lowercase names", ["piz", "visit"]],
		["kebab-case names", ["patient-id", "case2"]],
	])("accepts %s", (_name, value) => {
		expect(checkContextParameters(value)).toEqual([]);
	});

	it.each([
		["no list", "piz", "`contextParameters` is no list"],
		["an entry that is no string", ["piz", 3], "context parameter #1 is no string"],
		["an empty name", [""], "context parameter #0 is empty"],
		["an uppercase name", ["Piz"], "context parameter 'Piz' is not kebab-case"],
		["a name with an underscore", ["patient_id"], "context parameter 'patient_id' is not kebab-case"],
		["a name of the core", ["lng"], "context parameter 'lng' is reserved for the core"],
		["a name twice", ["piz", "piz"], "context parameter 'piz' is declared twice"],
	])("reports %s", (_name, value, expected) => {
		expect(checkContextParameters(value)).toEqual([expected]);
	});

	it("knows the names of the core", () => {
		expect(coreParameters).toEqual(["lng"]);
	});
});

describe("checkDefinition: context parameters", () => {
	it("accepts a definition that declares context parameters", () => {
		const plugin = { i18n, contextParameters: ["piz"] };

		expect(checkDefinition({ plugin }, "patient")).toEqual({ ok: true, definition: plugin });
	});

	it("rejects a definition with an invalid context parameter and names the problem", () => {
		const result = checkDefinition({ plugin: { i18n, contextParameters: ["lng"] } }, "patient");

		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.message).toContain("context parameter 'lng' is reserved for the core");
	});
});
