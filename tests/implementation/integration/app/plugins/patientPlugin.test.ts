import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { definePlugin, initI18n, type PluginCatalogue } from "../../../../../src/core";
import { coreContributions } from "../../../../../src/app/coreContributions";

describe("the patient plugin: catalogue and activation", () => {
	it("is in the catalogue and switched on in public/plugins.json", () => {
		const selection = JSON.parse(readFileSync("public/plugins.json", "utf8")) as { plugins: Record<string, { enabled: boolean }> };

		expect(Object.keys(catalogue)).toContain("patient");
		expect(selection.plugins.patient).toEqual({ enabled: true });
	});

	it("starts active, declares the context parameter piz, and has its texts in de, en, and fr", async () => {
		const i18n = await initI18n({ lng: "en" });
		const registry = await startPlugins({ config: { plugins: { patient: { enabled: true } } }, catalogue, i18n, coreContributions });

		const patient = registry?.active().find((plugin) => plugin.id === "patient");
		expect(patient?.definition.contextParameters).toEqual(["piz"]);
		for (const lng of ["de", "en", "fr"]) {
			expect(i18n.getFixedT(lng, "patient")("requirePatient.none.title")).not.toBe("requirePatient.none.title");
		}
	});
});

describe("a plugin that requires the patient plugin", () => {
	const i18n = { de: {}, en: {}, fr: {} };
	function catalogueWithDependent() {
		const loadPatient = vi.fn(catalogue.patient!.load!);
		const dependent: PluginCatalogue = {
			"needs-patient": { manifest: { requires: ["patient"] }, load: async () => ({ plugin: definePlugin({ i18n }) }) },
			free: { manifest: { requires: [] }, load: async () => ({ plugin: definePlugin({ i18n }) }) },
		};
		return { catalogue: { ...dependent, patient: { ...catalogue.patient!, load: loadPatient } }, loadPatient };
	}
	const selection = (patient: boolean) => ({ plugins: { patient: { enabled: patient }, "needs-patient": { enabled: true }, free: { enabled: true } } });

	it("is inactive when the patient plugin is switched off, and the app keeps running", async () => {
		const { catalogue: withDependent, loadPatient } = catalogueWithDependent();

		const registry = await startPlugins({ config: selection(false), catalogue: withDependent, i18n: await initI18n({ lng: "en" }), coreContributions });

		expect(registry).toBeTruthy();
		const statuses = Object.fromEntries(registry!.statuses().map((status) => [status.id, status.status]));
		expect(statuses).toEqual({ free: "active", patient: "disabled", "needs-patient": "blocked" });
		expect(registry!.statuses().find((status) => status.id === "needs-patient")).toMatchObject({ code: "requires-disabled", cause: ["patient"] });
		expect(registry!.active().map((plugin) => plugin.id)).toEqual(["free"]);
		expect(loadPatient).not.toHaveBeenCalled();
	});

	it("is active when the patient plugin is switched on", async () => {
		const { catalogue: withDependent } = catalogueWithDependent();

		const registry = await startPlugins({ config: selection(true), catalogue: withDependent, i18n: await initI18n({ lng: "en" }), coreContributions });

		expect(registry!.active().map((plugin) => plugin.id)).toEqual(expect.arrayContaining(["patient", "needs-patient", "free"]));
	});
});
