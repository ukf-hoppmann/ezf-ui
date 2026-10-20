import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { catalogue } from "../../../../../src/app/plugins/catalogue";
import { startPlugins } from "../../../../../src/app/plugins/startPlugins";
import { initI18n } from "../../../../../src/core";

describe("the patient plugin: catalogue and activation", () => {
	it("is in the catalogue and switched on in public/plugins.json", () => {
		const selection = JSON.parse(readFileSync("public/plugins.json", "utf8")) as { plugins: Record<string, { enabled: boolean }> };

		expect(Object.keys(catalogue)).toContain("patient");
		expect(selection.plugins.patient).toEqual({ enabled: true });
	});

	it("starts active, declares the context parameter piz, and has its texts in de, en, and fr", async () => {
		const i18n = await initI18n({ lng: "en" });
		const registry = await startPlugins({ config: { plugins: { patient: { enabled: true } } }, catalogue, i18n });

		const patient = registry?.active().find((plugin) => plugin.id === "patient");
		expect(patient?.definition.contextParameters).toEqual(["piz"]);
		for (const lng of ["de", "en", "fr"]) {
			expect(i18n.getFixedT(lng, "patient")("requirePatient.none.title")).not.toBe("requirePatient.none.title");
		}
	});
});
