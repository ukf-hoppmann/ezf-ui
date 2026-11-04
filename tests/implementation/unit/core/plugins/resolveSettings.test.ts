import { describe, expect, it } from "vitest";
import { resolveSettings } from "../../../../../src/core/plugins/resolveSettings";

const schema = {
	type: "object",
	properties: {
		nameSeparator: { type: "string", minLength: 1, default: "|$|" },
		limit: { type: "integer", minimum: 1 },
	},
	additionalProperties: false,
};

describe("resolveSettings", () => {
	it("returns valid settings unchanged", () => {
		expect(resolveSettings(schema, { nameSeparator: "#", limit: 3 })).toEqual({ ok: true, settings: { nameSeparator: "#", limit: 3 } });
	});

	it("fills the defaults of the schema into missing settings", () => {
		expect(resolveSettings(schema, {})).toEqual({ ok: true, settings: { nameSeparator: "|$|" } });
	});

	it("uses the defaults when the config has no settings at all", () => {
		expect(resolveSettings(schema, undefined)).toEqual({ ok: true, settings: { nameSeparator: "|$|" } });
	});

	it("does not change the raw settings of the config", () => {
		const raw = {};

		resolveSettings(schema, raw);

		expect(raw).toEqual({});
	});

	it("returns a result that cannot be changed", () => {
		const result = resolveSettings(schema, {});

		expect(result.ok && Object.isFrozen(result.settings)).toBe(true);
	});

	it.each([
		["a wrong type", { limit: "x" }, "/limit: must be integer"],
		["a value out of range", { limit: 0 }, "/limit: must be >= 1"],
		["an empty text", { nameSeparator: "" }, "/nameSeparator: must NOT have fewer than 1 characters"],
		["an unknown setting", { colour: "red" }, "/: must NOT have additional properties: colour"],
	])("rejects %s and names the violation", (_name, raw, expected) => {
		const result = resolveSettings(schema, raw);

		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.message).toContain(expected);
	});

	it("collects every violation", () => {
		const result = resolveSettings(schema, { limit: 0, nameSeparator: "" });

		expect(result.ok === false && result.message.split("; ")).toHaveLength(2);
	});

	it("gives a plugin without a schema empty settings, whatever the config holds", () => {
		expect(resolveSettings(undefined, { anything: 1 })).toEqual({ ok: true, settings: {} });
		expect(resolveSettings(undefined, undefined)).toEqual({ ok: true, settings: {} });
	});
});
