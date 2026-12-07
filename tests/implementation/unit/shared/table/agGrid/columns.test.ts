import { describe, expect, it } from "vitest";
import { cellWidthFor, columnDefsFrom } from "../../../../../../src/shared/table/agGrid/columns";
import type { TableColumn } from "../../../../../../src/shared/table/types";

type Row = { first_name: string; birth_date: string };

const columns: TableColumn<Row>[] = [
	{ id: "first_name", header: "Vorname", type: "text" },
	{ id: "age", header: "Alter", type: "number", sortable: false },
	{ id: "birth_date", header: "Geburtsdatum", type: "date", field: "birth_date", minWidth: 120, valueFormatter: (value) => `am ${String(value)}` },
	{ id: "gender", header: "Geschlecht", type: "choice", filterable: false },
];

describe("columnDefsFrom", () => {
	const defs = columnDefsFrom(columns);

	it("names id, header and field of each column", () => {
		expect(defs.map((d) => [d.colId, d.headerName, d.field])).toEqual([
			["first_name", "Vorname", "first_name"],
			["age", "Alter", "age"],
			["birth_date", "Geburtsdatum", "birth_date"],
			["gender", "Geschlecht", "gender"],
		]);
	});

	it("picks the filter by the type of the column and switches it off on request", () => {
		expect(defs.map((d) => d.filter)).toEqual(["agTextColumnFilter", "agNumberColumnFilter", "agDateColumnFilter", false]);
	});

	it("offers a choice column only the operators that fit a fixed set of values", () => {
		const [choice] = columnDefsFrom([{ id: "gender", header: "G", type: "choice" }]);
		expect(choice.filter).toBe("agTextColumnFilter");
		expect((choice.filterParams as { filterOptions: string[] }).filterOptions).toEqual(["equals", "notEqual", "blank", "notBlank"]);
	});

	it("asks for apply and reset in every filter, so the server is not asked per keystroke", () => {
		for (const def of defs.filter((d) => d.filter)) {
			expect((def.filterParams as { buttons: string[] }).buttons).toEqual(["reset", "apply"]);
		}
	});

	it("takes sortable and minWidth, and the cell data type from the column type", () => {
		expect(defs.map((d) => d.sortable)).toEqual([true, false, true, true]);
		expect(defs[2].minWidth).toBe(120);
		expect(defs.map((d) => d.cellDataType)).toEqual(["text", "number", "dateString", "text"]);
	});

	it("gives a column its own cell content and a fixed width when it asks for them", () => {
		const renderCell = () => null;
		const [plain, own] = columnDefsFrom<Row>([
			{ id: "first_name", header: "Vorname", type: "text" },
			{ id: "action", header: "", type: "text", width: 60, renderCell },
		]);

		expect(plain.cellRenderer).toBeUndefined();
		expect(plain.width).toBeUndefined();
		expect(own.cellRenderer).toBeTypeOf("function");
		expect([own.width, own.resizable]).toEqual([60, false]);
	});

	it("starts a column at its initial width, lets the user resize it, and keeps it out of filling the table", () => {
		const [own] = columnDefsFrom<Row>([{ id: "action", header: "", type: "text", initialWidth: 120, minWidth: 50 }]);

		expect([own.width, own.minWidth, own.maxWidth, own.resizable, own.suppressSizeToFit]).toEqual([120, 50, undefined, true, true]);
	});

	it("adds the padding of a cell on both sides to the width of its content", () => {
		expect(cellWidthFor(0)).toBe(48);
		expect(cellWidthFor(68)).toBe(116);
	});

	it("passes the value and the row to a value formatter", () => {
		const formatter = defs[2].valueFormatter as (p: { value: unknown; data: Row }) => string;
		expect(formatter({ value: "2000-01-01", data: { first_name: "A", birth_date: "2000-01-01" } })).toBe("am 2000-01-01");
	});
});
