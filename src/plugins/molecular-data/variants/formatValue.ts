import type { SnvColumn, SnvValue } from "../types";

/** The words for a boolean, from the texts of the plugin. */
export interface YesNo {
	yes: string;
	no: string;
}

function formatOne(value: SnvValue, column: SnvColumn, language: string, { yes, no }: YesNo): string {
	if (typeof value === "number") return new Intl.NumberFormat(language, { maximumFractionDigits: 10 }).format(value);
	if (typeof value === "boolean") return value ? yes : no;
	return column.type === "number" && value !== "" && !Number.isNaN(Number(value)) ? new Intl.NumberFormat(language, { maximumFractionDigits: 10 }).format(Number(value)) : value;
}

/**
 * The text of a value of a column: numbers in the format of the language (also
 * positions, with the thousands separator), booleans as the given words, lists
 * joined with ", ", a missing value as an empty text. The `flag` display is the
 * caller's business (it shows a label, not this text).
 */
export function formatValue(value: SnvValue | SnvValue[] | undefined, column: SnvColumn, language: string, yesNo: YesNo): string {
	if (value === undefined) return "";
	const values = Array.isArray(value) ? value : [value];
	return values.map((item) => formatOne(item, column, language, yesNo)).join(", ");
}
