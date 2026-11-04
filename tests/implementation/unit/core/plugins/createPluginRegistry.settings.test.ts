import { describe, expect, it } from "vitest";
import type { PluginSelection } from "../../../../../src/core/config/types";
import { initI18n } from "../../../../../src/core/i18n/initI18n";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { createPluginRegistry } from "../../../../../src/core/plugins/createPluginRegistry";
import { definePlugin } from "../../../../../src/core/plugins/definePlugin";
import type { PluginCatalogue, PluginDefinition } from "../../../../../src/core/plugins/types";

const i18n = { de: { t: "de" }, en: { t: "en" }, fr: { t: "fr" } };

const settingsSchema = {
	type: "object",
	properties: { nameSeparator: { type: "string", minLength: 1, default: "|$|" } },
	additionalProperties: false,
};

function plugin(extra: Partial<PluginDefinition> = {}, requires: string[] = []) {
	return { manifest: { requires }, load: async () => ({ plugin: definePlugin({ i18n, ...extra }) }) };
}

async function setup(config: PluginSelection, catalogue: PluginCatalogue) {
	return createPluginRegistry({ config, catalogue, i18n: await initI18n({ lng: "en" }), logger: createLogging().forOrigin("core") });
}

describe("createPluginRegistry: settings", () => {
	it("gives an active plugin its checked settings", async () => {
		const config = { plugins: { a: { enabled: true, settings: { nameSeparator: "#" } } } };
		const registry = await setup(config, { a: plugin({ settingsSchema }) });

		expect(registry.active()[0]!.settings).toEqual({ nameSeparator: "#" });
	});

	it("fills the defaults when the config has no settings", async () => {
		const registry = await setup({ plugins: { a: { enabled: true } } }, { a: plugin({ settingsSchema }) });

		expect(registry.active()[0]!.settings).toEqual({ nameSeparator: "|$|" });
	});

	it("gives a plugin without a schema empty settings", async () => {
		const registry = await setup({ plugins: { a: { enabled: true } } }, { a: plugin() });

		expect(registry.active()[0]!.settings).toEqual({});
	});

	it("fails only the plugin with invalid settings; the others and the app keep running", async () => {
		const config = { plugins: { a: { enabled: true, settings: { nameSeparator: "" } }, b: { enabled: true } } };
		const registry = await setup(config, { a: plugin({ settingsSchema }), b: plugin() });

		expect(registry.active().map((p) => p.id)).toEqual(["b"]);
		const status = registry.statuses().find((s) => s.id === "a")!;
		expect(status).toMatchObject({ status: "failed", code: "settings-invalid" });
		expect(status.message).toContain("/nameSeparator");
		expect(status.logEntry).toBeDefined();
	});

	it("blocks a plugin that requires a plugin with invalid settings", async () => {
		const config = { plugins: { a: { enabled: true, settings: { x: 1 } }, b: { enabled: true } } };
		const registry = await setup(config, { a: plugin({ settingsSchema }), b: plugin({}, ["a"]) });

		expect(registry.active()).toHaveLength(0);
		expect(registry.statuses().find((s) => s.id === "b")).toMatchObject({ status: "blocked", code: "requires-failed", cause: ["a"] });
	});

	it("does not check the settings of a switched-off plugin", async () => {
		const config = { plugins: { a: { enabled: false, settings: { nameSeparator: "" } } } };
		const registry = await setup(config, { a: plugin({ settingsSchema }) });

		expect(registry.statuses().find((s) => s.id === "a")).toMatchObject({ status: "disabled" });
	});
});
