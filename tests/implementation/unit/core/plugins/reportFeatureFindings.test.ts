import { describe, expect, it } from "vitest";
import { createBanners } from "../../../../../src/core/banners/createBanners";
import { createLogging } from "../../../../../src/core/logging/createLogging";
import { MemorySink } from "../../../../../src/core/logging/MemorySink";
import { reportFeatureFindings } from "../../../../../src/core/plugins/reportFeatureFindings";
import type { FeatureFindings } from "../../../../../src/core/plugins/types";

function setup() {
	const logging = createLogging();
	const sink = new MemorySink();
	logging.addSink(sink, { level: "debug" });
	const banners = createBanners();
	const report = (findings: FeatureFindings) => reportFeatureFindings(findings, { logger: logging.forOrigin("core"), banners });
	return { report, banners, entries: () => sink.entries };
}

const none: FeatureFindings = { unknown: [], notEntered: [] };

describe("reportFeatureFindings", () => {
	it("reports nothing when there are no findings", () => {
		const { report, banners, entries } = setup();

		report(none);

		expect(banners.getSnapshot()).toEqual([]);
		expect(entries()).toEqual([]);
	});

	it("shows a banner and writes a warning for an unknown entry, naming plugin and entry", () => {
		const { report, banners, entries } = setup();

		report({ unknown: [{ plugin: "patient", feature: "tabel" }], notEntered: [] });

		const shown = banners.getSnapshot();
		expect(shown).toHaveLength(1);
		expect(shown[0]!.request).toMatchObject({
			severity: "warning",
			dismissible: true,
			title: { key: "plugins.featuresUnknown.title" },
			message: { key: "plugins.featuresUnknown.message", params: { entries: "patient: tabel" } },
		});
		expect(shown[0]!.request.autoHideMs).toBeUndefined();
		expect(entries()).toHaveLength(1);
		expect(entries()[0]).toMatchObject({ level: "warn", action: "resolve-features", data: { plugin: "patient", unknown: ["tabel"] } });
		expect(entries()[0]!.message).toContain("patient");
		expect(entries()[0]!.message).toContain("tabel");
	});

	it("writes only a warning, without a banner, for a declared feature that is not entered", () => {
		const { report, banners, entries } = setup();

		report({ unknown: [], notEntered: [{ plugin: "patient", feature: "table" }] });

		expect(banners.getSnapshot()).toEqual([]);
		expect(entries()).toHaveLength(1);
		expect(entries()[0]).toMatchObject({ level: "warn", action: "resolve-features", data: { plugin: "patient", notEntered: ["table"] } });
		expect(entries()[0]!.message).toContain("table");
	});

	it("shows one common banner for several plugins and writes one warning per plugin and kind", () => {
		const { report, banners, entries } = setup();

		report({
			unknown: [
				{ plugin: "a", feature: "x" },
				{ plugin: "a", feature: "y" },
				{ plugin: "b", feature: "z" },
			],
			notEntered: [
				{ plugin: "a", feature: "p" },
				{ plugin: "c", feature: "q" },
			],
		});

		expect(banners.getSnapshot()).toHaveLength(1);
		expect(banners.getSnapshot()[0]!.request.message).toMatchObject({ params: { entries: "a: x, y; b: z" } });
		expect(entries().map((entry) => entry.data)).toEqual([
			{ plugin: "a", unknown: ["x", "y"] },
			{ plugin: "b", unknown: ["z"] },
			{ plugin: "a", notEntered: ["p"] },
			{ plugin: "c", notEntered: ["q"] },
		]);
	});
});
