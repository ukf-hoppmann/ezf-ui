import { describe, expect, it, vi } from "vitest";
import type { PluginSelection } from "../../../../../src/core/config/types";
import { initI18n } from "../../../../../src/core/i18n/initI18n";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { createPluginRegistry } from "../../../../../src/core/plugins/createPluginRegistry";
import { definePlugin } from "../../../../../src/core/plugins/definePlugin";
import type { PluginCatalogue } from "../../../../../src/core/plugins/types";

function texts(id: string) {
	return { de: { title: `${id} de` }, en: { title: `${id} en` }, fr: { title: `${id} fr` } };
}

/** Catalogue entry whose loader returns a valid definition. */
function plugin(id: string, features: string[] = [], requires: string[] = []) {
	return {
		manifest: { requires, features },
		load: vi.fn(async () => ({ plugin: definePlugin({ i18n: texts(id) }) })),
	};
}

async function setup(config: PluginSelection, catalogue: PluginCatalogue) {
	const i18n = await initI18n({ lng: "en" });
	return createPluginRegistry({ config, catalogue, i18n, logger: createLogging().forOrigin("core") });
}

describe("createPluginRegistry: features", () => {
	it("gives an active plugin the features that are entered with true", async () => {
		const config = { plugins: { a: { enabled: true, features: { overview: true, "entry-form": false } } } };
		const registry = await setup(config, { a: plugin("a", ["overview", "entry-form"]) });

		expect([...registry.features("a")]).toEqual(["overview"]);
		expect([...registry.active()[0]!.features]).toEqual(["overview"]);
		expect(registry.featureFindings()).toEqual({ unknown: [], notEntered: [] });
	});

	it("reports unknown and not entered features of an active plugin", async () => {
		const config = { plugins: { a: { enabled: true, features: { overwiew: true } } } };
		const registry = await setup(config, { a: plugin("a", ["overview"]) });

		expect(registry.features("a").size).toBe(0);
		expect(registry.featureFindings()).toEqual({
			unknown: [{ plugin: "a", feature: "overwiew" }],
			notEntered: [{ plugin: "a", feature: "overview" }],
		});
	});

	it("gives a plugin without features an empty set and no findings", async () => {
		const registry = await setup({ plugins: { a: { enabled: true } } }, { a: plugin("a") });

		expect(registry.features("a").size).toBe(0);
		expect(registry.featureFindings()).toEqual({ unknown: [], notEntered: [] });
	});

	it("names the declared features of an active plugin, whether they are on or off", async () => {
		const config = { plugins: { a: { enabled: true, features: { overview: true } } } };
		const registry = await setup(config, { a: plugin("a", ["overview", "entry-form"]) });

		expect([...registry.declaredFeatures("a")].sort()).toEqual(["entry-form", "overview"]);
	});

	it("names no declared features of a plugin that is not active or does not exist", async () => {
		const config = { plugins: { a: { enabled: false } } };
		const registry = await setup(config, { a: plugin("a", ["overview"]) });

		expect(registry.declaredFeatures("a").size).toBe(0);
		expect(registry.declaredFeatures("ghost").size).toBe(0);
	});

	it("gives an unknown plugin an empty set", async () => {
		const registry = await setup({ plugins: {} }, {});

		expect(registry.features("ghost").size).toBe(0);
	});

	it("neither activates nor reports features of a plugin that is switched off", async () => {
		const config = { plugins: { a: { enabled: false, features: { typo: true } } } };
		const registry = await setup(config, { a: plugin("a", ["overview"]) });

		expect(registry.features("a").size).toBe(0);
		expect(registry.featureFindings()).toEqual({ unknown: [], notEntered: [] });
	});

	it("neither activates nor reports features of a plugin that is blocked by a switched-off plugin", async () => {
		const config = { plugins: { a: { enabled: true, features: { typo: true } }, b: { enabled: false } } };
		const registry = await setup(config, { a: plugin("a", ["overview"], ["b"]), b: plugin("b") });

		expect(registry.statuses().find((status) => status.id === "a")?.status).toBe("blocked");
		expect(registry.features("a").size).toBe(0);
		expect(registry.featureFindings()).toEqual({ unknown: [], notEntered: [] });
	});

	it("neither activates nor reports features of a plugin that failed", async () => {
		const failing = { manifest: { requires: [], features: ["overview"] }, load: vi.fn(async () => ({})) };
		const config = { plugins: { a: { enabled: true, features: { typo: true } } } };
		const registry = await setup(config, { a: failing });

		expect(registry.statuses().find((status) => status.id === "a")?.status).toBe("failed");
		expect(registry.features("a").size).toBe(0);
		expect(registry.featureFindings()).toEqual({ unknown: [], notEntered: [] });
	});
});
