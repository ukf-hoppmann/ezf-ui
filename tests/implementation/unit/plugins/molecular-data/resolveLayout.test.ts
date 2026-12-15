import { describe, expect, it } from "vitest";
import type { SnvColumn, SnvPatientRef } from "../../../../../src/plugins/molecular-data/types";
import type { PaperLayout } from "../../../../../src/plugins/molecular-data/variants/paperLayoutSource";
import { resolveLayout, toLines } from "../../../../../src/plugins/molecular-data/variants/resolveLayout";

const col = (path: string[], type: SnvColumn["type"] = "text", label = path[path.length - 1]!): SnvColumn => ({ path, group: path[0] as SnvColumn["group"], label, type });
const patient = (id: string, extra: Partial<SnvPatientRef> = {}): SnvPatientRef => ({ patient_id: id, analysis_id: `a-${id}`, ...extra });

const columns: SnvColumn[] = [
	col(["variant", "chromosome"]),
	col(["variant", "start_position"], "number"),
	col(["general", "hugo_symbol"], "text", "hugo_label"),
	col(["general", "is_gene_positive_list"], "boolean"),
	col(["specific", "p-1", "zygosity"], "enum"),
	col(["specific", "p-1", "t_alt_count"], "number"),
	col(["specific", "p-2", "zygosity"], "enum"),
];

const layout: PaperLayout = {
	slots: [
		{ id: "variant", label: { de: "Variante", en: "Variant" }, width: "160px", fields: [{ path: ["variant", "chromosome"] }, { path: ["variant", "start_position"], display: "secondary" }] },
		{ id: "gene", fields: [{ path: ["general", "hugo_symbol"], display: "strong" }, { path: ["general", "is_gene_positive_list"], display: "flag", label: { de: "Positivliste", en: "Positive list" } }] },
		{ id: "patient", width: "96px", fields: [{ path: ["specific", "*", "zygosity"], display: "chip" }, { path: ["specific", "*", "t_alt_count"] }] },
	],
};

const patients = [patient("p-1", { first_name: "Anna", last_name: "Muster" }), patient("p-2", { primary_hospital_id: "0815" })];

describe("resolveLayout", () => {
	it("keeps the order of the slots and resolves widths, with 1fr as default", () => {
		const slots = resolveLayout(layout, columns, patients, "de");

		expect(slots.map((slot) => [slot.key, slot.width])).toEqual([
			["variant", "160px"],
			["gene", "1fr"],
			["patient.p-1", "96px"],
			["patient.p-2", "96px"],
		]);
	});

	it("gives the labels of the language, then de, then the label of the first column", () => {
		expect(resolveLayout(layout, columns, patients, "en")[0]!.label).toBe("Variant");
		expect(resolveLayout(layout, columns, patients, "fr")[0]!.label).toBe("Variante");
		expect(resolveLayout(layout, columns, patients, "de")[1]!.label).toBe("hugo_label");
	});

	it("resolves the label of a field the same way and keeps display and column", () => {
		const gene = resolveLayout(layout, columns, patients, "en")[1]!;

		expect(gene.fields.map((field) => [field.display, field.label])).toEqual([
			["strong", "hugo_label"],
			["flag", "Positive list"],
		]);
		expect(gene.fields[0]!.column).toBe(columns[2]);
		expect(resolveLayout(layout, columns, patients, "fr")[1]!.fields[1]!.label).toBe("Positivliste");
	});

	it("uses text as display when none is given", () => {
		expect(resolveLayout(layout, columns, patients, "de")[0]!.fields[0]!.display).toBe("text");
	});

	it("makes a slot with * once per loaded patient, in the order of the patients, with their own paths", () => {
		const slots = resolveLayout(layout, columns, patients, "de").filter((slot) => slot.patientId !== undefined);

		expect(slots.map((slot) => [slot.patientId, slot.label])).toEqual([
			["p-1", "Muster, Anna"],
			["p-2", "0815"],
		]);
		expect(slots[0]!.fields.map((field) => field.path)).toEqual([["specific", "p-1", "zygosity"], ["specific", "p-1", "t_alt_count"]]);
	});

	it("names a patient by the first eight characters of the id when there is no name and no PIZ", () => {
		const slots = resolveLayout(layout, [col(["specific", "0123456789ab", "zygosity"])], [patient("0123456789ab")], "de");

		expect(slots[0]!.label).toBe("01234567");
	});

	it("drops fields whose path the backend does not deliver", () => {
		const slots = resolveLayout(layout, columns, patients, "de");

		// p-2 has no t_alt_count column
		expect(slots[3]!.fields.map((field) => field.path)).toEqual([["specific", "p-2", "zygosity"]]);
		const withoutStart = resolveLayout(layout, columns.filter((c) => c.path[1] !== "start_position"), patients, "de");
		expect(withoutStart[0]!.fields).toHaveLength(1);
	});

	it("drops a slot without remaining fields, a patient without columns, and a patient slot without patients", () => {
		const onlyGene = resolveLayout(layout, columns.filter((c) => c.group === "general"), patients, "de");
		expect(onlyGene.map((slot) => slot.key)).toEqual(["gene"]);

		const patientWithoutColumns = resolveLayout(layout, columns, [...patients, patient("p-3")], "de");
		expect(patientWithoutColumns.map((slot) => slot.key)).not.toContain("patient.p-3");

		expect(resolveLayout(layout, columns, [], "de").map((slot) => slot.key)).toEqual(["variant", "gene"]);
	});

	it("shows only fields with * in a patient slot", () => {
		const mixed: PaperLayout = { slots: [{ id: "patient", fields: [{ path: ["general", "hugo_symbol"] }, { path: ["specific", "*", "zygosity"] }] }] };

		const slots = resolveLayout(mixed, columns, patients, "de");

		expect(slots[0]!.fields.map((field) => field.path)).toEqual([["specific", "p-1", "zygosity"]]);
	});

	it("gives nothing for an empty column list", () => {
		expect(resolveLayout(layout, [], patients, "de")).toEqual([]);
	});

	it("takes a prefix and a suffix per language like a label", () => {
		const own: PaperLayout = { slots: [{ id: "a", fields: [{ path: ["variant", "chromosome"], prefix: { de: "intern ", en: "in-house " }, suffix: { de: " Fälle" } }] }] };

		expect(resolveLayout(own, columns, patients, "en")[0]!.fields[0]).toMatchObject({ prefix: "in-house ", suffix: " Fälle" });
		expect(resolveLayout(own, columns, patients, "fr")[0]!.fields[0]).toMatchObject({ prefix: "intern ", suffix: " Fälle" });
	});

	it("keeps inline, prefix and suffix, with false and empty texts as default", () => {
		const joined: PaperLayout = {
			slots: [{ id: "variant", fields: [{ path: ["variant", "chromosome"], prefix: "chr" }, { path: ["variant", "start_position"], inline: true, prefix: ":", suffix: " bp" }] }],
		};
		const [variant] = resolveLayout(joined, columns, patients, "de");

		expect(variant!.fields.map((field) => [field.colors, field.emptyDashed])).toEqual([
			[{}, false],
			[{}, false],
		]);
		expect(variant!.fields.map((field) => [field.inline, field.prefix, field.suffix])).toEqual([
			[false, "chr", ""],
			[true, ":", " bp"],
		]);
	});
});

describe("toLines", () => {
	const field = (id: string, inline = false) => ({ id, inline }) as unknown as Parameters<typeof toLines>[0][number];

	it("starts a new line for each field without inline", () => {
		expect(toLines([field("a"), field("b")]).map((line) => line.length)).toEqual([1, 1]);
	});

	it("puts a field with inline on the line before it", () => {
		const lines = toLines([field("a"), field("b", true), field("c", true), field("d"), field("e", true)]);

		expect(lines.map((line) => line.map((f) => (f as unknown as { id: string }).id))).toEqual([["a", "b", "c"], ["d", "e"]]);
	});

	it("starts the first line also when the first field has inline", () => {
		expect(toLines([field("a", true)]).map((line) => line.length)).toEqual([1]);
		expect(toLines([])).toEqual([]);
	});
});
