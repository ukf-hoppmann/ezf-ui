import { describe, expect, it } from "vitest";
import type { PluginSelection } from "../../../../../src/core/config/types";
import { initI18n } from "../../../../../src/core/i18n/initI18n";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { MemorySink } from "../../../../../src/core/logging/MemorySink";
import { createPluginRegistry } from "../../../../../src/core/plugins/createPluginRegistry";
import type { Contribution, PluginCatalogue } from "../../../../../src/core/plugins/types";

const i18n = { de: {}, en: {}, fr: {} };
const icon = () => null;
const page = async () => ({ default: () => null });

function hub(feature?: string): Contribution {
	return { slot: "core.main", name: "hub", title: "t.hub", icon, layout: { sidebar: true }, ...(feature ? { feature } : {}) };
}

function tab(name: string, feature?: string): Contribution {
	return { slot: "core.main", name, title: `t.${name}`, icon, page, ...(feature ? { feature } : {}) };
}

function entry(slot: string, name: string, feature?: string): Contribution {
	return { slot, name, title: `t.${name}`, icon, page, ...(feature ? { feature } : {}) };
}

/** Catalogue entry with declared features whose definition has these contributions. */
function plugin(features: string[], requires: string[], ...contributions: Contribution[]) {
	return { manifest: { requires, features }, load: async () => ({ plugin: { i18n, contributions } }) };
}

async function setup(config: PluginSelection, catalogue: PluginCatalogue) {
	const logging = createLogging();
	const sink = new MemorySink();
	logging.addSink(sink, { level: "debug" });
	const registry = await createPluginRegistry({
		config,
		catalogue,
		i18n: await initI18n({ lng: "en" }),
		logger: logging.forOrigin("core"),
	});
	const statusOf = (id: string) => registry.statuses().find((status) => status.id === id);
	const names = (id: string) => registry.active().find((active) => active.id === id)?.definition.contributions?.map((c) => c.name);
	return { registry, sink, statusOf, names };
}

describe("createPluginRegistry: contributions of features", () => {
	it("keeps contributions without a feature and with an active feature, and drops the others", async () => {
		const catalogue = { host: plugin(["a", "b"], [], tab("plain"), tab("first", "a"), tab("second", "b")) };
		const { names } = await setup({ plugins: { host: { enabled: true, features: { a: true, b: false } } } }, catalogue);

		expect(names("host")).toEqual(["plain", "first"]);
	});

	it("keeps the rest of the definition as it is", async () => {
		const catalogue = { host: plugin(["a"], [], tab("first", "a")) };
		const { registry } = await setup({ plugins: { host: { enabled: true } } }, catalogue);

		expect(registry.active()[0]!.definition.i18n).toBe(i18n);
		expect(registry.active()[0]!.definition.contributions).toEqual([]);
	});

	it("marks a plugin as failed whose contribution names a feature the manifest does not declare", async () => {
		const catalogue = { host: plugin(["a"], [], tab("first", "typo")) };
		const { statusOf } = await setup({ plugins: { host: { enabled: true, features: { a: true } } } }, catalogue);

		expect(statusOf("host")).toMatchObject({
			status: "failed",
			code: "definition-invalid",
			message: expect.stringContaining("the feature 'typo' is not declared"),
		});
	});
});

describe("createPluginRegistry: entries for a sidebar of an inactive feature", () => {
	const catalogue = {
		host: plugin(["nav"], [], hub("nav"), entry("host.hub", "start", "nav")),
		addon: plugin([], ["host"], entry("host.hub", "panel"), tab("own")),
	};

	it("keeps the plugin active, drops only the entry and writes a warning", async () => {
		const { statusOf, names, sink } = await setup({ plugins: { host: { enabled: true }, addon: { enabled: true } } }, catalogue);

		expect(statusOf("addon")).toEqual({ id: "addon", status: "active" });
		expect(names("addon")).toEqual(["own"]);
		expect(names("host")).toEqual([]);
		const warnings = sink.entries.filter((e) => e.level === "warn");
		expect(warnings).toHaveLength(1);
		expect(warnings[0]).toMatchObject({ action: "activate-plugin" });
		expect(warnings[0]!.message).toContain("addon");
		expect(warnings[0]!.message).toContain("panel");
		expect(warnings[0]!.message).toContain("host.hub");
		expect(warnings[0]!.message).toContain("nav");
		expect(sink.entries.filter((e) => e.level === "error")).toEqual([]);
	});

	it("keeps the entry when the feature of the host is active", async () => {
		const { statusOf, names, sink } = await setup(
			{ plugins: { host: { enabled: true, features: { nav: true } }, addon: { enabled: true } } },
			catalogue,
		);

		expect(statusOf("addon")).toEqual({ id: "addon", status: "active" });
		expect(names("addon")).toEqual(["panel", "own"]);
		expect(names("host")).toEqual(["hub", "start"]);
		expect(sink.entries.filter((e) => e.level === "warn" || e.level === "error")).toEqual([]);
	});

	it("still fails a plugin whose entry hangs into a slot that exists nowhere", async () => {
		const broken = { host: catalogue.host, addon: plugin([], ["host"], entry("host.missing", "panel")) };
		const { statusOf } = await setup({ plugins: { host: { enabled: true }, addon: { enabled: true } } }, broken);

		expect(statusOf("addon")).toMatchObject({ status: "failed", code: "contribution-invalid" });
	});
});
