import { describe, expect, it } from "vitest";
import { checkContributions } from "../../../../../src/core/plugins/checkContributions";

const tab = (name: string) => ({ slot: "core.main", name, title: "t", icon: () => null, page: async () => ({ default: () => null }) });

describe("checkContributions: feature", () => {
	it("accepts a contribution without a feature and one with a kebab-case feature", () => {
		expect(checkContributions([tab("a"), { ...tab("b"), feature: "entry-form" }])).toEqual([]);
	});

	it.each([
		["not kebab-case", "Entry_Form"],
		["empty", ""],
		["no string", 1],
	])("reports a feature that is %s", (_name, feature) => {
		expect(checkContributions([{ ...tab("a"), feature }])).toEqual([
			"contribution 'a': `feature` is not a kebab-case name",
		]);
	});
});

describe("checkContributions: reserved names", () => {
	it("reports a name that is reserved for the owner", () => {
		expect(checkContributions([tab("login"), tab("overview")], { reservedNames: ["link", "login"] })).toEqual([
			"contribution 'login': the name is reserved",
		]);
	});

	it("allows every name when nothing is reserved", () => {
		expect(checkContributions([tab("login")])).toEqual([]);
	});

	it("returns no problems for undefined", () => {
		expect(checkContributions(undefined)).toEqual([]);
	});
});
