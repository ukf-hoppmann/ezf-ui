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

describe("validatePluginSelection: settingsFiles", () => {
	it("accepts a map from the name of a setting to a relative path", () => {
		const selection = { plugins: { example: { enabled: true, settingsFiles: { paper: "molecular-data/variantPaper.json", other: "o.json" } } } };

		expect(validatePluginSelection(selection)).toEqual(selection);
	});

	it.each([
		["a leading slash", "/a.json"],
		["a step up", "../a.json"],
		["a step up inside", "a/../b.json"],
		["a space", "a b.json"],
		["an empty path", ""],
		["a URL", "https://x.example/a.json"],
	])("rejects the path with %s", (_name, path) => {
		const error = failure({ plugins: { example: { enabled: true, settingsFiles: { paper: path } } } });

		expect(error.code).toBe("config-invalid");
		expect(error.details[0]!.path).toBe("/plugins/example/settingsFiles/paper");
	});

	it("rejects settingsFiles that is not an object of texts", () => {
		expect(failure({ plugins: { example: { enabled: true, settingsFiles: ["a.json"] } } }).code).toBe("config-invalid");
		expect(failure({ plugins: { example: { enabled: true, settingsFiles: { paper: 1 } } } }).code).toBe("config-invalid");
	});

	it("rejects the internal fields of the loaded selection in the file", () => {
		expect(failure({ plugins: { example: { enabled: true, settingsFrom: { a: "b.json" } } } }).code).toBe("config-invalid");
		expect(failure({ plugins: { example: { enabled: true, settingsProblem: { code: "x", message: "m" } } } }).code).toBe("config-invalid");
	});
});
