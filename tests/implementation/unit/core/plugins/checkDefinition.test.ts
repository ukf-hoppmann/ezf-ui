import { describe, expect, it } from "vitest";
import { checkDefinition } from "../../../../../src/core/plugins/checkDefinition";
import { definePlugin } from "../../../../../src/core/plugins/definePlugin";

const i18n = { de: { title: "Beispiel" }, en: { title: "Example" }, fr: { title: "Exemple" } };

describe("definePlugin", () => {
	it("returns the definition unchanged", () => {
		const definition = { i18n };

		expect(definePlugin(definition)).toBe(definition);
	});
});

describe("checkDefinition: valid modules", () => {
	it("accepts a module with the export plugin and texts for every language", () => {
		const plugin = definePlugin({ i18n });

		expect(checkDefinition({ plugin, other: 1 })).toEqual({ ok: true, definition: plugin });
	});
});

describe("checkDefinition: invalid modules", () => {
	it.each([
		["no module object", undefined, "the module is no object"],
		["no export plugin", { default: { i18n } }, "the export `plugin` is missing"],
		["plugin is no object", { plugin: "x" }, "the export `plugin` is no object"],
		["i18n missing", { plugin: {} }, "`i18n` is missing"],
		["language missing", { plugin: { i18n: { de: {}, en: {} } } }, "`i18n.fr` is missing"],
		["language is no object", { plugin: { i18n: { ...i18n, en: "x" } } }, "`i18n.en` is no object"],
		["language is a list", { plugin: { i18n: { ...i18n, de: [] } } }, "`i18n.de` is no object"],
	])("rejects %s", (_name, module, expected) => {
		const result = checkDefinition(module);

		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.message).toContain(expected);
	});
});
