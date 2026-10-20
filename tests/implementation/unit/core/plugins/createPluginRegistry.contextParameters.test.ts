import { describe, expect, it } from "vitest";
import type { PluginSelection } from "../../../../../src/core/config/types";
import { initI18n } from "../../../../../src/core/i18n/initI18n";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { MemorySink } from "../../../../../src/core/logging/MemorySink";
import { createPluginRegistry } from "../../../../../src/core/plugins/createPluginRegistry";
import type { PluginCatalogue } from "../../../../../src/core/plugins/types";

const i18n = { de: {}, en: {}, fr: {} };

function plugin(requires: string[], contextParameters?: unknown) {
	return { manifest: { requires }, load: async () => ({ plugin: { i18n, contextParameters } }) };
}

function enabled(...ids: string[]): PluginSelection {
	return { plugins: Object.fromEntries(ids.map((id) => [id, { enabled: true }])) };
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
	return { registry, sink, statusOf };
}

describe("createPluginRegistry: context parameters", () => {
	it("activates plugins whose context parameters differ", async () => {
		const catalogue = { patient: plugin([], ["piz"]), visit: plugin([], ["visit-id"]) };
		const { registry } = await setup(enabled("patient", "visit"), catalogue);

		expect(registry.active().map((active) => active.id)).toEqual(["patient", "visit"]);
	});

	it("marks a plugin with an invalid context parameter as failed (definition-invalid)", async () => {
		const { statusOf } = await setup(enabled("patient"), { patient: plugin([], ["lng"]) });

		expect(statusOf("patient")).toMatchObject({
			status: "failed",
			code: "definition-invalid",
			message: expect.stringContaining("context parameter 'lng' is reserved for the core"),
		});
	});

	it("fails every plugin that declares the same name, each with a message naming the name and all of them", async () => {
		const catalogue = { patient: plugin([], ["piz"]), visit: plugin([], ["piz"]), other: plugin([], ["other-id"]) };
		const { registry, statusOf, sink } = await setup(enabled("patient", "visit", "other"), catalogue);

		const message = "context parameter 'piz' is declared by several plugins: patient, visit; each name needs exactly one owner";
		expect(statusOf("patient")).toMatchObject({ status: "failed", code: "context-parameter-invalid", message: expect.stringContaining(message) });
		expect(statusOf("visit")).toMatchObject({ status: "failed", code: "context-parameter-invalid", message: expect.stringContaining(message) });
		expect(statusOf("other")).toEqual({ id: "other", status: "active" });
		expect(registry.active().map((active) => active.id)).toEqual(["other"]);

		// Reported as errors with the reason, so that the conflict is noticed.
		const errors = sink.entries.filter((entry) => entry.level === "error");
		expect(errors).toHaveLength(2);
		expect(errors.every((entry) => entry.message?.includes(message))).toBe(true);
		expect(statusOf("patient")?.logEntry).toBeDefined();
	});

	it("names all owners when three plugins declare one name", async () => {
		const catalogue = { a: plugin([], ["x"]), b: plugin([], ["x"]), c: plugin([], ["x"]) };
		const { statusOf } = await setup(enabled("a", "b", "c"), catalogue);

		for (const id of ["a", "b", "c"]) {
			expect(statusOf(id)?.message).toContain("declared by several plugins: a, b, c");
		}
	});

	it("blocks the plugins that require a plugin failed by a conflict", async () => {
		const catalogue = { patient: plugin([], ["piz"]), visit: plugin([], ["piz"]), report: plugin(["visit"]) };
		const { statusOf } = await setup(enabled("patient", "visit", "report"), catalogue);

		expect(statusOf("report")).toMatchObject({ status: "blocked", code: "requires-failed", cause: ["visit"] });
	});

	it("counts a plugin that is blocked by a failure, so that the conflict stays visible", async () => {
		const broken = { manifest: { requires: [] }, load: async () => ({}) };
		const catalogue = { broken, patient: plugin(["broken"], ["piz"]), visit: plugin([], ["piz"]) };
		const { statusOf } = await setup(enabled("broken", "patient", "visit"), catalogue);

		expect(statusOf("patient")).toMatchObject({ status: "blocked", code: "requires-failed" });
		expect(statusOf("visit")).toMatchObject({
			status: "failed",
			code: "context-parameter-invalid",
			message: expect.stringContaining("declared by several plugins: patient, visit"),
		});
	});

	it("does not count a plugin that is switched off", async () => {
		const catalogue = { patient: plugin([], ["piz"]), visit: plugin([], ["piz"]) };
		const { registry, statusOf } = await setup(enabled("patient"), catalogue);

		expect(statusOf("visit")).toEqual({ id: "visit", status: "disabled" });
		expect(registry.active().map((active) => active.id)).toEqual(["patient"]);
	});
});
