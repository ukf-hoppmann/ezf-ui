import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validateAppConfig } from "../../../../../src/core/config/validateAppConfig";

describe("template configs/config.example.json", () => {
	it("is a valid app config, so that copying it gives a working config.json", () => {
		const template: unknown = JSON.parse(readFileSync("configs/config.example.json", "utf-8"));

		expect(() => validateAppConfig(template)).not.toThrow();
	});

	it("shows the optional section logging as well", () => {
		const template = validateAppConfig(JSON.parse(readFileSync("configs/config.example.json", "utf-8")));

		expect(template.logging?.outputs?.console?.level).toBeDefined();
		expect(Object.keys(template.plugins).length).toBeGreaterThan(0);
	});
});
