import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PluginRegistryProvider } from "../../../../../src/core";
import { PluginIdProvider } from "../../../../../src/core/plugins/PluginIdProvider";
import { resolveSettings } from "../../../../../src/core/plugins/resolveSettings";
import type { ActivePlugin, PluginRegistry } from "../../../../../src/core/plugins/types";
import { defaultPaperLayout, paperSettingsSchema, usePaperLayout, type PaperLayout } from "../../../../../src/plugins/molecular-data/variants/paperLayoutSource";

const check = (variantPaper: unknown) => resolveSettings(paperSettingsSchema, { variantPaper });

const custom: PaperLayout = {
	slots: [{ id: "gene", label: { de: "Gen", en: "Gene" }, width: "2fr", fields: [{ path: ["general", "hugo_symbol"], display: "strong" }] }],
};

describe("the settings schema of the variant papers", () => {
	it("accepts no entry, the default layout and a small layout", () => {
		expect(resolveSettings(paperSettingsSchema, {}).ok).toBe(true);
		expect(check(defaultPaperLayout).ok).toBe(true);
		expect(check(custom).ok).toBe(true);
	});

	it("accepts a patient slot and a flag with its own label", () => {
		const layout = {
			slots: [
				{ id: "flag", fields: [{ path: ["general", "is_gene_positive_list"], display: "flag", label: { de: "Positivliste" } }] },
				{ id: "patient", width: "96px", fields: [{ path: ["specific", "*", "zygosity"], display: "chip" }] },
			],
		};
		expect(check(layout).ok).toBe(true);
	});

	it("accepts inline, prefix and suffix of a field", () => {
		const layout = { slots: [{ id: "variant", fields: [{ path: ["variant", "chromosome"], prefix: "chr" }, { path: ["variant", "start_position"], inline: true, prefix: ":", suffix: "" }] }] };
		expect(check(layout).ok).toBe(true);
	});

	it("accepts a prefix and a suffix per language", () => {
		const layout = { slots: [{ id: "a", fields: [{ path: ["general", "internal_count"], prefix: { de: "intern ", en: "in-house " }, suffix: "x" }] }] };
		expect(check(layout).ok).toBe(true);
		expect(check({ slots: [{ id: "a", fields: [{ path: ["general", "x"], prefix: { es: "y" } }] }] }).ok).toBe(false);
	});

	it("accepts colours and a dashed empty value of a chip", () => {
		const layout = { slots: [{ id: "patient", fields: [{ path: ["specific", "*", "zygosity"], display: "chip", colors: { hom: "primary", het: "default" }, emptyDashed: true }] }] };
		expect(check(layout).ok).toBe(true);
	});

	it.each([
		["no slots", { slots: [] }],
		["a slot without fields", { slots: [{ id: "a", fields: [] }] }],
		["an id with capitals", { slots: [{ id: "Gene", fields: [{ path: ["general", "x"] }] }] }],
		["a slot without id", { slots: [{ fields: [{ path: ["general", "x"] }] }] }],
		["a width without unit", { slots: [{ id: "a", width: "12", fields: [{ path: ["general", "x"] }] }] }],
		["a path of one part", { slots: [{ id: "a", fields: [{ path: ["general"] }] }] }],
		["an unknown display", { slots: [{ id: "a", fields: [{ path: ["general", "x"], display: "big" }] }] }],
		["a label in an unknown language", { slots: [{ id: "a", label: { es: "x" }, fields: [{ path: ["general", "x"] }] }] }],
		["inline that is no boolean", { slots: [{ id: "a", fields: [{ path: ["general", "x"], inline: "yes" }] }] }],
		["a prefix that is no text", { slots: [{ id: "a", fields: [{ path: ["general", "x"], prefix: 1 }] }] }],
		["a colour that is not in the theme", { slots: [{ id: "a", fields: [{ path: ["general", "x"], colors: { hom: "#ff0000" } }] }] }],
		["emptyDashed that is no boolean", { slots: [{ id: "a", fields: [{ path: ["general", "x"], emptyDashed: "yes" }] }] }],
		["an unknown field of a slot", { slots: [{ id: "a", colour: "red", fields: [{ path: ["general", "x"] }] }] }],
	])("rejects %s", (_name, layout) => {
		expect(check(layout).ok).toBe(false);
	});

	it("rejects an unknown setting", () => {
		expect(resolveSettings(paperSettingsSchema, { variantPapers: {} }).ok).toBe(false);
	});
});

describe("the default layout", () => {
	it("has the slots variant, gene, consequence, frequency, clinvar, omim, classification and patient", () => {
		expect(defaultPaperLayout.slots.map((slot) => slot.id)).toEqual(["variant", "gene", "consequence", "frequency", "clinvar", "omim", "classification", "patient"]);
		expect(defaultPaperLayout.slots[7]!.fields[0]).toEqual({ path: ["specific", "*", "zygosity"], display: "chip", colors: { hom: "primary", het: "info", loh: "warning" }, emptyDashed: true });
	});

	it("writes the variant on one line: chromosome, position, ref and alt", () => {
		const [chromosome, ...rest] = defaultPaperLayout.slots[0]!.fields;
		expect(chromosome!.inline).toBeUndefined();
		expect(rest.slice(0, 3).every((field) => field.inline)).toBe(true);
	});
});

function registryOf(settings: Record<string, unknown>): PluginRegistry {
	const none = new Set<string>();
	const active: ActivePlugin[] = [{ id: "molecular-data", definition: { i18n: { de: {}, en: {}, fr: {} } }, features: none, settings }];
	return { active: () => active, statuses: () => [], features: () => none, declaredFeatures: () => none, featureFindings: () => ({ unknown: [], notEntered: [] }), actions: () => [] };
}

function Probe() {
	return <p data-testid="probe">{JSON.stringify(usePaperLayout())}</p>;
}

function show(settings: Record<string, unknown>) {
	render(
		<PluginRegistryProvider registry={registryOf(settings)}>
			<PluginIdProvider id="molecular-data">
				<Probe />
			</PluginIdProvider>
		</PluginRegistryProvider>,
	);
	return JSON.parse(screen.getByTestId("probe").textContent!) as PaperLayout;
}

describe("usePaperLayout", () => {
	afterEach(cleanup);

	it("gives the layout of the setting variantPaper", () => {
		expect(show({ variantPaper: custom })).toEqual(custom);
	});

	it("gives the default layout without a setting", () => {
		expect(show({})).toEqual(defaultPaperLayout);
	});
});
