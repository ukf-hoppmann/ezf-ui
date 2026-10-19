import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { appVersion } from "../../../../src/app/appVersion";

describe("appVersion", () => {
	it("is the version of package.json, which the deployment raises", () => {
		const { version } = JSON.parse(readFileSync("package.json", "utf-8")) as { version: string };

		expect(appVersion).toBe(version);
	});
});
