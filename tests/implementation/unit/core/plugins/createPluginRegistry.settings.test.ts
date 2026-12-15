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

describe("createPluginRegistry: settings from files", () => {
	it("fails only the plugin whose settings file could not be loaded, with the code of the problem", async () => {
		const config: PluginSelection = {
			plugins: { a: { enabled: true, settingsProblem: { code: "settings-file-unreachable", message: "settings file 'x.json' could not be loaded" } }, b: { enabled: true } },
		};
		const registry = await setup(config, { a: plugin({ settingsSchema }), b: plugin() });

		expect(registry.active().map((p) => p.id)).toEqual(["b"]);
		expect(registry.statuses().find((s) => s.id === "a")).toMatchObject({ status: "failed", code: "settings-file-unreachable", message: "settings file 'x.json' could not be loaded" });
	});

	it("blocks the plugins that require a plugin with a settings problem", async () => {
		const config: PluginSelection = { plugins: { a: { enabled: true, settingsProblem: { code: "settings-file-conflict", message: "m" } }, b: { enabled: true } } };
		const registry = await setup(config, { a: plugin(), b: plugin({}, ["a"]) });

		expect(registry.statuses().find((s) => s.id === "b")).toMatchObject({ status: "blocked", code: "requires-failed" });
	});

	it("names the file in the message of invalid settings that came from a file", async () => {
		const config: PluginSelection = { plugins: { a: { enabled: true, settings: { nameSeparator: "" }, settingsFrom: { nameSeparator: "a/sep.json" } } } };
		const registry = await setup(config, { a: plugin({ settingsSchema }) });

		const status = registry.statuses().find((s) => s.id === "a")!;
		expect(status).toMatchObject({ status: "failed", code: "settings-invalid" });
		expect(status.message).toContain("nameSeparator");
		expect(status.message).toContain("a/sep.json");
	});

	it("does not mention a file for invalid inline settings", async () => {
		const registry = await setup({ plugins: { a: { enabled: true, settings: { nameSeparator: "" } } } }, { a: plugin({ settingsSchema }) });

		expect(registry.statuses().find((s) => s.id === "a")!.message).not.toContain("file");
	});
});
