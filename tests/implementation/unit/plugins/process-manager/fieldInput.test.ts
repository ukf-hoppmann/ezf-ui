import { describe, expect, it } from "vitest";
import { enumChoices, maxDate, parseInput } from "../../../../../src/plugins/process-manager/fields/fieldInput";
import type { EnumOption } from "../../../../../src/plugins/process-manager/types";
import { field } from "../../../../helpers/processManagerForms";

describe("parseInput", () => {
	it("turns an empty input into null for every type", () => {
		for (const type of ["str", "integer", "float", "date", "datetime", "enum", "bool"] as const) {
			expect(parseInput(type, "")).toBeNull();
		}
	});

	it("takes text, dates and choices over as they are", () => {
		expect(parseInput("str", "abc")).toBe("abc");
		expect(parseInput("date", "2026-10-22")).toBe("2026-10-22");
		expect(parseInput("datetime", "2026-10-22T14:03")).toBe("2026-10-22T14:03");
		expect(parseInput("enum", "opt-1")).toBe("opt-1");
	});

	it("reads an integer, also negative and 0, and rejects everything else", () => {
		expect(parseInput("integer", "42")).toBe(42);
		expect(parseInput("integer", "-7")).toBe(-7);
		expect(parseInput("integer", "0")).toBe(0);
		expect(parseInput("integer", "1.5")).toBeUndefined();
		expect(parseInput("integer", "4a")).toBeUndefined();
		expect(parseInput("integer", "-")).toBeUndefined();
	});

	it("reads a decimal number with a point, and rejects everything else", () => {
		expect(parseInput("float", "1.5")).toBe(1.5);
		expect(parseInput("float", "-0.25")).toBe(-0.25);
		expect(parseInput("float", ".5")).toBe(0.5);
		expect(parseInput("float", "3")).toBe(3);
		expect(parseInput("float", "3.")).toBe(3);
		expect(parseInput("float", "1,5")).toBeUndefined();
		expect(parseInput("float", "1.2.3")).toBeUndefined();
	});

	it("reads yes and no as booleans, and rejects other values", () => {
		expect(parseInput("bool", "true")).toBe(true);
		expect(parseInput("bool", "false")).toBe(false);
		expect(parseInput("bool", "maybe")).toBeUndefined();
	});
});

describe("maxDate", () => {
	const today = new Date(2026, 9, 5);

	it("is undefined without a restriction", () => {
		expect(maxDate(field("d", "date"), today)).toBeUndefined();
	});

	it("is the local day for today, with two digits for month and day", () => {
		expect(maxDate(field("d", "date", { restriction_dateField_min_date: "today" }), today)).toBe("2026-10-05");
	});

	it("is the given date otherwise", () => {
		expect(maxDate(field("d", "date", { restriction_dateField_min_date: "2026-01-31" }), today)).toBe("2026-01-31");
	});
});

describe("enumChoices", () => {
	const option = (id: string, position: number, active = true): EnumOption => ({ id, option: `Option ${id}`, position, active });

	it("lists the active options sorted by position", () => {
		const f = field("e", "enum", { enum_options: [option("c", 3), option("a", 1), option("x", 2, false), option("b", 2)] });
		expect(enumChoices(f).map((choice) => choice.id)).toEqual(["a", "b", "c"]);
	});

	it("is empty without options, and does not change the field", () => {
		expect(enumChoices(field("e", "enum"))).toEqual([]);
		const options = [option("b", 2), option("a", 1)];
		enumChoices(field("e", "enum", { enum_options: options }));
		expect(options.map((choice) => choice.id)).toEqual(["b", "a"]);
	});
});
