import { describe, expect, it } from "vitest";
import type { PluginConfig } from "../../../../../src/core/config/types";
import { resolveFeatures } from "../../../../../src/core/plugins/resolveFeatures";

function resolve(config: Record<string, PluginConfig>, declared: Record<string, string[]>) {
	return resolveFeatures(config, new Map(Object.entries(declared)));
}

describe("resolveFeatures: active features", () => {
	it("switches on a declared feature that is entered with true", () => {
		const { active, findings } = resolve({ a: { enabled: true, features: { overview: true } } }, { a: ["overview"] });

		expect([...active.get("a")!]).toEqual(["overview"]);
		expect(findings).toEqual({ unknown: [], notEntered: [] });
	});

	it("keeps a declared feature off that is entered with false, without a finding", () => {
		const { active, findings } = resolve({ a: { enabled: true, features: { overview: false } } }, { a: ["overview"] });

		expect(active.get("a")!.size).toBe(0);
		expect(findings).toEqual({ unknown: [], notEntered: [] });
	});

	it("decides each feature on its own", () => {
		const { active } = resolve(
			{ a: { enabled: true, features: { overview: true, "entry-form": false } } },
			{ a: ["overview", "entry-form"] },
		);

		expect([...active.get("a")!]).toEqual(["overview"]);
	});

	it("gives a plugin without declared features an empty set", () => {
		const { active, findings } = resolve({ a: { enabled: true } }, { a: [] });

		expect(active.get("a")!.size).toBe(0);
		expect(findings).toEqual({ unknown: [], notEntered: [] });
	});
});

describe("resolveFeatures: not entered", () => {
	it.each([
		["no features key", { enabled: true }],
		["an empty map", { enabled: true, features: {} }],
		["a map with only other features", { enabled: true, features: { other: true } }],
	])("keeps a declared feature off and reports it with %s", (_name, plugin) => {
		const { active, findings } = resolve({ a: plugin }, { a: ["overview"] });

		expect(active.get("a")!.size).toBe(0);
		expect(findings.notEntered).toEqual([{ plugin: "a", feature: "overview" }]);
	});

	it("reports a declared feature of a plugin that the config does not list", () => {
		const { active, findings } = resolve({}, { a: ["overview"] });

		expect(active.get("a")!.size).toBe(0);
		expect(findings.notEntered).toEqual([{ plugin: "a", feature: "overview" }]);
	});
});

describe("resolveFeatures: unknown entries", () => {
	it("treats an entry that the manifest does not declare as false and reports it", () => {
		const { active, findings } = resolve({ a: { enabled: true, features: { overwiew: true } } }, { a: ["overview"] });

		expect(active.get("a")!.size).toBe(0);
		expect(findings.unknown).toEqual([{ plugin: "a", feature: "overwiew" }]);
		expect(findings.notEntered).toEqual([{ plugin: "a", feature: "overview" }]);
	});

	it("reports entries of a plugin without declared features", () => {
		const { active, findings } = resolve({ a: { enabled: true, features: { overview: true } } }, { a: [] });

		expect(active.get("a")!.size).toBe(0);
		expect(findings.unknown).toEqual([{ plugin: "a", feature: "overview" }]);
	});

	it("does not mistake names of Object.prototype for declared features", () => {
		const { active, findings } = resolve({ a: { enabled: true, features: { constructor: true } } }, { a: ["overview"] });

		expect(active.get("a")!.size).toBe(0);
		expect(findings.unknown).toEqual([{ plugin: "a", feature: "constructor" }]);
	});
});

describe("resolveFeatures: several plugins", () => {
	it("resolves every declared plugin and sorts the findings by plugin and feature", () => {
		const { active, findings } = resolve(
			{ b: { enabled: true, features: { x: true, typo: true } }, a: { enabled: false, features: { y: true } } },
			{ b: ["x", "z"], a: ["y", "w"] },
		);

		expect([...active.keys()].sort()).toEqual(["a", "b"]);
		expect([...active.get("a")!]).toEqual(["y"]);
		expect([...active.get("b")!]).toEqual(["x"]);
		expect(findings.unknown).toEqual([{ plugin: "b", feature: "typo" }]);
		expect(findings.notEntered).toEqual([
			{ plugin: "a", feature: "w" },
			{ plugin: "b", feature: "z" },
		]);
	});
});
