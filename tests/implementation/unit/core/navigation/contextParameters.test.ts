import { describe, expect, it } from "vitest";
import { contextParameterNames, withContext } from "../../../../../src/core/navigation/contextParameters";
import type { ActivePlugin } from "../../../../../src/core/plugins/types";
import { activePlugin } from "../../../../helpers/fakePlugins";

function active(id: string, contextParameters?: string[]): ActivePlugin {
	return activePlugin(id, { contextParameters });
}

describe("contextParameterNames", () => {
	it("lists the context parameters of all active plugins", () => {
		expect(contextParameterNames([active("patient", ["piz"]), active("visit", ["visit-id", "ward"]), active("plain")])).toEqual([
			"piz",
			"visit-id",
			"ward",
		]);
	});

	it("is empty without any declaration", () => {
		expect(contextParameterNames([active("plain")])).toEqual([]);
		expect(contextParameterNames([])).toEqual([]);
	});
});

describe("withContext: carrying over", () => {
	it("keeps a declared parameter and drops the others (view parameters)", () => {
		expect(withContext("/example/overview", "?piz=7&formId=3&filter=a", ["piz"])).toBe("/example/overview?piz=7");
	});

	it("keeps several declared parameters in the order of the address", () => {
		expect(withContext("/a/b", "?ward=2&x=1&piz=7", ["piz", "ward"])).toBe("/a/b?ward=2&piz=7");
	});

	it("gives a path without query when nothing is declared or present", () => {
		expect(withContext("/a/b", "?piz=7", [])).toBe("/a/b");
		expect(withContext("/a/b", "", ["piz"])).toBe("/a/b");
		expect(withContext("/a/b", "?formId=3", ["piz"])).toBe("/a/b");
	});

	it("drops the language parameter, which the core reads itself", () => {
		expect(withContext("/a/b", "?lng=de&piz=7", ["piz"])).toBe("/a/b?piz=7");
	});

	it("keeps every value of a repeated parameter and an empty value", () => {
		expect(withContext("/a/b", "?piz=1&piz=2", ["piz"])).toBe("/a/b?piz=1&piz=2");
		expect(withContext("/a/b", "?piz=", ["piz"])).toBe("/a/b?piz=");
	});

	it("keeps special characters of a value intact", () => {
		expect(withContext("/a/b", "?piz=a%20b%26c", ["piz"])).toBe("/a/b?piz=a+b%26c");
	});

	it("reads the search with or without the question mark", () => {
		expect(withContext("/a/b", "piz=7", ["piz"])).toBe("/a/b?piz=7");
	});
});

describe("withContext: changes", () => {
	it("sets a parameter that is not in the address", () => {
		expect(withContext("/a/b", "", ["piz"], { piz: "9" })).toBe("/a/b?piz=9");
	});

	it("replaces a parameter, all values of it", () => {
		expect(withContext("/a/b", "?piz=1&piz=2&ward=3", ["piz", "ward"], { piz: "9" })).toBe("/a/b?ward=3&piz=9");
	});

	it("removes a parameter with undefined and keeps the others", () => {
		expect(withContext("/a/b", "?piz=1&ward=3", ["piz", "ward"], { piz: undefined })).toBe("/a/b?ward=3");
	});

	it("throws for a name that no active plugin declares", () => {
		expect(() => withContext("/a/b", "", ["piz"], { pzi: "1" })).toThrow("context parameter 'pzi' is not declared by an active plugin");
		expect(() => withContext("/a/b", "", ["piz"], { lng: "de" })).toThrow("context parameter 'lng' is not declared by an active plugin");
	});
});

describe("withContext: view parameters", () => {
	it("appends them after the context parameters", () => {
		expect(withContext("/a/b", "?piz=7&x=1", ["piz"], {}, { edit: "1" })).toBe("/a/b?piz=7&edit=1");
		expect(withContext("/a/b", "", ["piz"], { piz: "9" }, { edit: "1", tab: "a b" })).toBe("/a/b?piz=9&edit=1&tab=a+b");
	});

	it("behaves as before without them, and with an empty list", () => {
		expect(withContext("/a/b", "?piz=7&x=1", ["piz"])).toBe("/a/b?piz=7");
		expect(withContext("/a/b", "?piz=7", ["piz"], {}, {})).toBe("/a/b?piz=7");
	});

	it("gives only the view parameters when there is no context", () => {
		expect(withContext("/a/b", "", [], {}, { edit: "1" })).toBe("/a/b?edit=1");
	});

	it("throws for a name that is a context parameter of an active plugin", () => {
		expect(() => withContext("/a/b", "", ["piz"], {}, { piz: "1" })).toThrow("view parameter 'piz' is a context parameter");
	});
});
