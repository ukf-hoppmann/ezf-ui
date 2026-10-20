import { describe, expect, it } from "vitest";
import { requestFromAgGrid } from "../../../../../../src/shared/table/agGrid/requestFromAgGrid";

describe("requestFromAgGrid", () => {
	it("takes the row range and the sort order", () => {
		const request = requestFromAgGrid({
			startRow: 100,
			endRow: 200,
			sortModel: [
				{ colId: "last_name", sort: "desc" },
				{ colId: "first_name", sort: "asc" },
			],
			filterModel: {},
		});
		expect(request.rows).toEqual({ startRow: 100, endRow: 200 });
		expect(request.sort).toEqual([
			{ columnId: "last_name", direction: "desc" },
			{ columnId: "first_name", direction: "asc" },
		]);
		expect(request.filters).toEqual({});
	});

	it("turns text and number filters into conditions", () => {
		const request = requestFromAgGrid({
			startRow: 0,
			endRow: 100,
			sortModel: [],
			filterModel: {
				last_name: { filterType: "text", type: "contains", filter: "mül" },
				age: { filterType: "number", type: "inRange", filter: 18, filterTo: 65 },
				first_name: { filterType: "text", type: "blank" },
			},
		});
		expect(request.filters).toEqual({
			last_name: { operator: "contains", value: "mül" },
			age: { operator: "inRange", value: 18, valueTo: 65 },
			first_name: { operator: "blank" },
		});
	});

	it("turns date filters into conditions with the date only", () => {
		const request = requestFromAgGrid({
			startRow: 0,
			endRow: 100,
			sortModel: [],
			filterModel: {
				birth_date: { filterType: "date", type: "inRange", dateFrom: "2000-01-01 00:00:00", dateTo: "2010-12-31 00:00:00" },
				other: { filterType: "date", type: "equals", dateFrom: "2001-02-03 00:00:00", dateTo: null },
			},
		});
		expect(request.filters).toEqual({
			birth_date: { operator: "inRange", value: "2000-01-01", valueTo: "2010-12-31" },
			other: { operator: "equals", value: "2001-02-03" },
		});
	});

	it("keeps the join of a filter with two conditions", () => {
		const request = requestFromAgGrid({
			startRow: 0,
			endRow: 100,
			sortModel: [],
			filterModel: {
				last_name: {
					filterType: "text",
					operator: "OR",
					conditions: [
						{ filterType: "text", type: "equals", filter: "Meier" },
						{ filterType: "text", type: "equals", filter: "Mayer" },
					],
				},
			},
		});
		expect(request.filters).toEqual({
			last_name: {
				join: "OR",
				conditions: [
					{ operator: "equals", value: "Meier" },
					{ operator: "equals", value: "Mayer" },
				],
			},
		});
	});

	it("skips an empty filter entry", () => {
		const request = requestFromAgGrid({ startRow: 0, endRow: 100, sortModel: [], filterModel: { last_name: null } });
		expect(request.filters).toEqual({});
	});
});
