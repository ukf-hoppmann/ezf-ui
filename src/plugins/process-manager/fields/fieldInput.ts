import type { EnumOption, FieldType, FieldValue, FormField } from "../types";

const integerPattern = /^-?\d+$/;
const decimalPattern = /^-?(?:\d+\.?\d*|\.\d+)$/;

/**
 * Reads what was typed or chosen into the value of a field of this type.
 * Empty gives `null`. `undefined` means the input is no valid value of the
 * type (e.g. letters in a number) and is not taken over.
 */
export function parseInput(type: FieldType, raw: string): FieldValue | undefined {
	if (raw === "") return null;
	switch (type) {
		case "integer":
			return integerPattern.test(raw) ? Number(raw) : undefined;
		case "float":
			return decimalPattern.test(raw) ? Number(raw) : undefined;
		case "bool":
			return raw === "true" ? true : raw === "false" ? false : undefined;
		default:
			return raw;
	}
}

const pad = (value: number) => String(value).padStart(2, "0");

/** The latest allowed day of a date field as `YYYY-MM-DD`: the local day for `today`; none without a restriction. */
export function maxDate(field: FormField, today: Date = new Date()): string | undefined {
	const restriction = field.restriction_dateField_min_date;
	if (!restriction) return undefined;
	return restriction === "today" ? `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}` : restriction;
}

/** The options of an enum field that can be chosen: the active ones, sorted by position. */
export function enumChoices(field: FormField): EnumOption[] {
	return (field.enum_options ?? []).filter((choice) => choice.active).sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
}
