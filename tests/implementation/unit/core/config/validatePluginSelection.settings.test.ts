import { describe, expect, it } from "vitest";
import { ConfigError } from "../../../../../src/core/config/ConfigError";
import { validatePluginSelection } from "../../../../../src/core/config/validatePluginSelection";

function failure(raw: unknown): ConfigError {
	try {
		validatePluginSelection(raw);
	} catch (error) {
		if (error instanceof ConfigError) return error;
		throw error;
	}
	throw new Error("validatePluginSelection did not throw");
}

describe("validatePluginSelection: settings", () => {
	it.each([
		["an object with any content", { nameSeparator: "|$|", nested: { list: [1, 2] } }],
		["an empty object", {}],
	])("accepts %s", (_name, settings) => {
		const selection = { plugins: { example: { enabled: true, settings } } };

		expect(validatePluginSelection(selection)).toEqual(selection);
	});

	it("accepts settings of a switched-off plugin", () => {
		const selection = { plugins: { example: { enabled: false, settings: { a: 1 } } } };

		expect(validatePluginSelection(selection)).toEqual(selection);
	});

	it.each([
		["a text", "x"],
		["a number", 1],
		["a list", []],
		["null", null],
	])("rejects settings that are %s", (_name, settings) => {
		const error = failure({ plugins: { example: { enabled: true, settings } } });

		expect(error.code).toBe("config-invalid");
		expect(error.details[0]).toMatchObject({ path: "/plugins/example/settings", message: "must be object" });
	});
});
