import { describe, expect, it } from "vitest";
import { createStandardAdapter } from "../../../../../../src/shared/table/adapter/standard";
import type { AdapterColumn, TableRequest } from "../../../../../../src/shared/table/types";

const columns: AdapterColumn[] = [
	{ id: "primary_hospital_id", type: "text" },
	{ id: "first_name", type: "text" },
	{ id: "last_name", type: "text" },
	{ id: "birth_date", type: "date" },
	{ id: "age", type: "number" },
	{ id: "gender", type: "choice" },
];

type Part = { expression: string; type: string; table: string; pivot: string };

/** Splits `table=…&filter=<Base64>` and decodes the filter the way the backend does (UTF-8). */
function decode(query: string) {
	const filter = query.split("&")[1].replace("filter=", "");
	const bytes = Uint8Array.from(atob(filter), (c) => c.charCodeAt(0));
	const root = JSON.parse(new TextDecoder().decode(bytes));
	return root.tablefilterquery.properties;
}

function expressions(query: string): string[] {
	return decode(query).filtering.columns.map((c: Part) => c.expression);
}

const adapter = createStandardAdapter({ table: "patients" });
const empty: TableRequest = { sort: [], filters: {} };

describe("createStandardAdapter", () => {
	it("starts both queries with the table", () => {
		const query = adapter.translate(empty, columns);
		expect(query.rows.startsWith("table=patients&filter=")).toBe(true);
		expect(query.count.startsWith("table=patients&filter=")).toBe(true);
	});

	it("puts fixed parameters between the table and the filter, in the given order, in both queries", () => {
		const withParams = createStandardAdapter({ table: "patients", params: { pid: "p-1", view: "all" } });

		const query = withParams.translate(empty, columns);

		expect(query.rows.startsWith("table=patients&pid=p-1&view=all&filter=")).toBe(true);
		expect(query.count.startsWith("table=patients&pid=p-1&view=all&filter=")).toBe(true);
	});

	it("encodes the values of fixed parameters", () => {
		const withParams = createStandardAdapter({ table: "patients", params: { pid: "a b&c" } });

		expect(withParams.translate(empty, columns).rows.startsWith("table=patients&pid=a%20b%26c&filter=")).toBe(true);
	});

	it("leaves the query as it was without fixed parameters", () => {
		expect(createStandardAdapter({ table: "patients", params: {} }).translate(empty, columns).rows).toBe(adapter.translate(empty, columns).rows);
	});

	it("writes the row range as the backend expects it", () => {
		const first = decode(adapter.translate({ ...empty, rows: { startRow: 0, endRow: 100 } }, columns).rows);
		expect(first.startrow).toEqual({ type: "integer", description: "", minimum: 0 });
		expect(first.endrow).toEqual({ type: "integer", description: "", maximum: 100 });
		const second = decode(adapter.translate({ ...empty, rows: { startRow: 100, endRow: 200 } }, columns).rows);
		expect(second.startrow.minimum).toBe(101);
		expect(second.endrow.maximum).toBe(200);
	});

	it("leaves out sorting and rows in the count query", () => {
		const request: TableRequest = {
			rows: { startRow: 0, endRow: 100 },
			sort: [{ columnId: "last_name", direction: "asc" }],
			filters: { last_name: { operator: "contains", value: "mül" } },
		};
		const count = decode(adapter.translate(request, columns).count);
		expect(count.sorting).toBeNull();
		expect(count.startrow).toBeNull();
		expect(count.endrow).toBeNull();
		expect(count.filtering.columns).toHaveLength(1);
	});

	it("sorts by the first sort only, on the backend column", () => {
		const request: TableRequest = {
			sort: [
				{ columnId: "last_name", direction: "desc" },
				{ columnId: "first_name", direction: "asc" },
			],
			filters: {},
		};
		expect(decode(adapter.translate(request, columns).rows).sorting).toEqual({ type: "name", column: "last_name", order: "desc" });
	});

	it("ignores a sort or filter on an unknown column", () => {
		const request: TableRequest = {
			sort: [{ columnId: "nope", direction: "asc" }],
			filters: { nope: { operator: "equals", value: "x" } },
		};
		const parts = decode(adapter.translate(request, columns).rows);
		expect(parts.sorting).toBeNull();
		expect(parts.filtering.columns).toEqual([]);
	});

	it("filters “field equals value” without a table", () => {
		const request: TableRequest = {
			sort: [],
			filters: { primary_hospital_id: { operator: "equals", value: "05687261" } },
		};
		const { filtering } = decode(adapter.translate(request, columns).rows);
		expect(filtering.columns).toEqual([{ type: "name", table: "patients", pivot: "primary_hospital_id", expression: "equals+05687261" }]);
		expect(filtering.conjunctions).toEqual([]);
	});

	it("joins the filters of several columns with AND by default and with OR on request", () => {
		const filters: TableRequest["filters"] = {
			first_name: { operator: "contains", value: "ann" },
			last_name: { operator: "contains", value: "ann" },
			primary_hospital_id: { operator: "startsWith", value: "ann" },
		};
		expect(decode(adapter.translate({ sort: [], filters }, columns).rows).filtering.conjunctions).toEqual(["AND", "AND"]);
		expect(decode(adapter.translate({ sort: [], filters, filterJoin: "OR" }, columns).rows).filtering.conjunctions).toEqual(["OR", "OR"]);
	});

	it("writes text, blank, number and choice expressions", () => {
		const request: TableRequest = {
			sort: [],
			filters: {
				first_name: { operator: "notBlank" },
				last_name: { operator: "endsWith", value: "mann" },
				age: { operator: "greaterThanOrEqual", value: 18 },
				gender: { operator: "equals", value: "female" },
			},
		};
		expect(expressions(adapter.translate(request, columns).rows)).toEqual(["notBlank", "endsWith+mann", "greaterThanOrEqual+18", "equals+female"]);
	});

	it("writes ranges of numbers and dates as a pair of limits and strips the time of a date", () => {
		const request: TableRequest = {
			sort: [],
			filters: {
				age: { operator: "inRange", value: 18, valueTo: 65 },
				birth_date: { operator: "inRange", value: "2000-01-01 00:00:00", valueTo: "2010-12-31" },
			},
		};
		expect(expressions(adapter.translate(request, columns).rows)).toEqual([
			"greaterThanOrEqual+18+AND+lessThanOrEqual+65",
			"greaterThanOrEqual+2000-01-01+AND+lessThanOrEqual+2010-12-31",
		]);
	});

	it("writes a single date condition without time", () => {
		const request: TableRequest = { sort: [], filters: { birth_date: { operator: "lessThan", value: "2001-05-06 12:00" } } };
		expect(expressions(adapter.translate(request, columns).rows)).toEqual(["lessThan+2001-05-06"]);
	});

	it("joins the conditions of one column", () => {
		const request: TableRequest = {
			sort: [],
			filters: {
				last_name: {
					join: "OR",
					conditions: [
						{ operator: "equals", value: "Meier" },
						{ operator: "equals", value: "Mayer" },
					],
				},
			},
		};
		expect(expressions(adapter.translate(request, columns).rows)).toEqual(["equals+Meier+OR+equals+Mayer"]);
	});

	it("takes the backend column from the override of a column", () => {
		const custom = createStandardAdapter({
			table: "patients",
			columns: { age: { queryType: "id", queryTable: "integer", queryPivot: "patient_age" } },
		});
		const request: TableRequest = { sort: [{ columnId: "age", direction: "asc" }], filters: { age: { operator: "equals", value: 3 } } };
		const parts = decode(custom.translate(request, columns).rows);
		expect(parts.filtering.columns[0]).toEqual({ type: "id", table: "integer", pivot: "patient_age", expression: "equals+3" });
		expect(parts.sorting).toEqual({ type: "id", column: "patient_age", order: "asc" });
	});

	it("encodes characters outside Latin-1 as UTF-8", () => {
		const request: TableRequest = { sort: [], filters: { last_name: { operator: "equals", value: "Łukasz Müller" } } };
		expect(expressions(adapter.translate(request, columns).rows)).toEqual(["equals+Łukasz Müller"]);
	});
});
