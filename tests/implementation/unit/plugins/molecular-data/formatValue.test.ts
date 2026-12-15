import { describe, expect, it } from "vitest";
import { formatValue } from "../../../../../src/plugins/molecular-data/variants/formatValue";
import type { SnvColumn } from "../../../../../src/plugins/molecular-data/types";

const column = (type: SnvColumn["type"]): SnvColumn => ({ path: ["general", "x"], group: "general", label: "x", type });
const yesNo = { yes: "ja", no: "nein" };

describe("formatValue", () => {
	it("writes numbers with the thousands separator of the language, positions too", () => {
		expect(formatValue(100001, column("number"), "de", yesNo)).toBe("100.001");
		expect(formatValue(100001, column("number"), "en", yesNo)).toBe("100,001");
		expect(formatValue(100001, column("number"), "fr", yesNo).replace(/\s/g, " ")).toBe("100 001");
	});

	it("writes small numbers and decimals in the format of the language", () => {
		expect(formatValue(52, column("number"), "de", yesNo)).toBe("52");
		expect(formatValue(0.25, column("number"), "de", yesNo)).toBe("0,25");
		expect(formatValue(0.25, column("number"), "en", yesNo)).toBe("0.25");
		expect(formatValue(0.00001, column("number"), "en", yesNo)).toBe("0.00001");
	});

	it("writes a boolean as the given words", () => {
		expect(formatValue(true, column("boolean"), "de", yesNo)).toBe("ja");
		expect(formatValue(false, column("boolean"), "de", yesNo)).toBe("nein");
	});

	it("writes text and enum values as they are", () => {
		expect(formatValue("TESTGENE1", column("text"), "de", yesNo)).toBe("TESTGENE1");
		expect(formatValue("hom", column("enum"), "de", yesNo)).toBe("hom");
		expect(formatValue("1", column("text"), "de", yesNo)).toBe("1");
	});

	it("joins a list with a comma and a space and formats every element", () => {
		expect(formatValue(["A", "B"], column("text"), "de", yesNo)).toBe("A, B");
		expect(formatValue([1000, 2000], column("number"), "en", yesNo)).toBe("1,000, 2,000");
		expect(formatValue([true, false], column("boolean"), "de", yesNo)).toBe("ja, nein");
		expect(formatValue(["only"], column("text"), "de", yesNo)).toBe("only");
	});

	it("gives an empty text for a missing value and an empty list", () => {
		expect(formatValue(undefined, column("text"), "de", yesNo)).toBe("");
		expect(formatValue([], column("text"), "de", yesNo)).toBe("");
	});
});
