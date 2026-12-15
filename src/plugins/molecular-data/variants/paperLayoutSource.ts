import { useMemo } from "react";
import { usePluginSettings, type SettingsSchema } from "../../../core";

/** A text in the languages of the app; a missing language falls back to `de`. */
export type LocalizedText = { de?: string; en?: string; fr?: string };

/** How a field is shown in a paper. */
export type FieldDisplay = "text" | "strong" | "secondary" | "chip" | "flag";

/** A colour of the theme for a chip; `default` is the neutral grey. */
export type ChipColor = "default" | "primary" | "secondary" | "info" | "success" | "warning" | "error";

/** One field of a slot: the path of a column, as in `GET getSnvColumns`; `"*"` after `specific` means every loaded patient. */
export interface PaperField {
	path: string[];
	display?: FieldDisplay;
	/** Only shown for `display: "flag"`. */
	label?: LocalizedText;
	/** Continues the line of the previous field instead of starting a new one. */
	inline?: boolean;
	/** Text before the value (e.g. `chr`, `:`); left out with the value when it is empty. */
	prefix?: string;
	/** Text after the value; left out with the value when it is empty. */
	suffix?: string;
	/** Only for `display: "chip"`: the theme colour of a value (e.g. `{ "het": "primary" }`); a chip with a colour is filled, one without stays outlined. */
	colors?: Record<string, ChipColor>;
	/** Only for `display: "chip"`: an empty value is shown as a dashed empty box (e.g. a patient without the variant, wild type). */
	emptyDashed?: boolean;
}

/** One place of a paper (and one track of the header row). A slot with a `"*"` path is shown once per loaded patient. */
export interface PaperSlot {
	/** Unique, `a-z0-9-`; part of the test id. */
	id: string;
	label?: LocalizedText;
	/** CSS track width (`px` or `fr`); default `1fr`. */
	width?: string;
	fields: PaperField[];
}

/** What a variant paper shows. The only shape the page, the paper and the header know. */
export interface PaperLayout {
	slots: PaperSlot[];
}

const localized = {
	type: "object",
	properties: { de: { type: "string" }, en: { type: "string" }, fr: { type: "string" } },
	additionalProperties: false,
} as const;

/** The schema of `plugins.molecular-data.settings` (rule 3.2 of the scope `plugins`). */
export const paperSettingsSchema: SettingsSchema = {
	type: "object",
	properties: {
		variantPaper: {
			type: "object",
			properties: {
				slots: {
					type: "array",
					minItems: 1,
					items: {
						type: "object",
						properties: {
							id: { type: "string", pattern: "^[a-z0-9-]+$" },
							label: localized,
							width: { type: "string", pattern: "^[0-9]+(\\.[0-9]+)?(px|fr)$" },
							fields: {
								type: "array",
								minItems: 1,
								items: {
									type: "object",
									properties: {
										path: { type: "array", minItems: 2, items: { type: "string", minLength: 1 } },
										display: { enum: ["text", "strong", "secondary", "chip", "flag"] },
										label: localized,
										inline: { type: "boolean" },
										prefix: { type: "string" },
										suffix: { type: "string" },
										colors: { type: "object", additionalProperties: { enum: ["default", "primary", "secondary", "info", "success", "warning", "error"] } },
										emptyDashed: { type: "boolean" },
									},
									required: ["path"],
									additionalProperties: false,
								},
							},
						},
						required: ["id", "fields"],
						additionalProperties: false,
					},
				},
			},
			required: ["slots"],
			additionalProperties: false,
		},
	},
	additionalProperties: false,
};

/** The layout that applies without the setting `variantPaper`. */
export const defaultPaperLayout: PaperLayout = {
	slots: [
		{
			id: "variant",
			label: { de: "Variante", en: "Variant", fr: "Variant" },
			width: "180px",
			fields: [
				{ path: ["variant", "chromosome"], prefix: "chr" },
				{ path: ["variant", "start_position"], inline: true, prefix: ":" },
				{ path: ["variant", "reference_allele"], inline: true, prefix: " " },
				{ path: ["variant", "alt_allele"], inline: true, prefix: ">" },
				{ path: ["variant", "variant_type"], display: "secondary" },
			],
		},
		{
			id: "gene",
			label: { de: "Gen · HGVS", en: "Gene · HGVS", fr: "Gène · HGVS" },
			width: "1.4fr",
			fields: [
				{ path: ["general", "hugo_symbol"], display: "strong" },
				{ path: ["general", "CChange"] },
				{ path: ["general", "AAChange"], inline: true, prefix: " · " },
				{ path: ["general", "transcript"], display: "secondary" },
			],
		},
		{
			id: "consequence",
			label: { de: "Folge", en: "Consequence", fr: "Conséquence" },
			width: "1fr",
			fields: [
				{ path: ["general", "sequence_ontology"] },
				{ path: ["general", "is_gene_positive_list"], display: "flag", label: { de: "Positivliste", en: "Positive list", fr: "Liste positive" } },
				{ path: ["general", "is_tumorsuppressor"], display: "flag", inline: true, label: { de: "Tumorsuppressor", en: "Tumour suppressor", fr: "Suppresseur de tumeur" } },
				{ path: ["general", "is_oncogene"], display: "flag", inline: true, label: { de: "Onkogen", en: "Oncogene", fr: "Oncogène" } },
				{ path: ["general", "is_hotspot"], display: "flag", inline: true, label: { de: "Hotspot", en: "Hotspot", fr: "Hotspot" } },
			],
		},
		{ id: "patient", width: "120px", fields: [{ path: ["specific", "*", "zygosity"], display: "chip", colors: { hom: "primary", het: "info", loh: "warning" }, emptyDashed: true }] },
	],
};

interface PaperSettings {
	variantPaper?: PaperLayout;
}

/**
 * The layout of the variant papers. The only place that reads the setting
 * `variantPaper`; without an entry the default layout applies. A later
 * endpoint of the backend replaces this hook; its result has the same type.
 */
export function usePaperLayout(): PaperLayout {
	const { variantPaper } = usePluginSettings<PaperSettings>();
	return useMemo(() => variantPaper ?? defaultPaperLayout, [variantPaper]);
}
