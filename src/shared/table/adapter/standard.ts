import type { AdapterColumn, JoinOperator, RowRange, TableAdapter, TableRequest } from "../types";
import { filterExpression } from "./expressions";

/** The two queries the backend needs for a request: the rows of a page and the number of all matching rows. */
export type StandardQuery = {
	rows: string;
	count: string;
};

/** How a column is addressed in the backend. */
export type BackendColumn = {
	/** `name` addresses a column of the table by its name, `id` a field by its id. Default `name`. */
	queryType?: "name" | "id";
	/** The table the column belongs to. Default: the table of the adapter. */
	queryTable?: string;
	/** The column or field name. Default: the id of the column. */
	queryPivot?: string;
};

export type StandardAdapterOptions = {
	/** The backend table the rows come from, e.g. `patients`. */
	table: string;
	/** Fixed parameters every query carries between the table and the filter, e.g. `{ pid: "<process_id>" }`; values are URL-encoded. */
	params?: Record<string, string>;
	/** Deviations from the default per column id. */
	columns?: Record<string, BackendColumn>;
};

/** The JSON text as UTF-8, then Base64; `btoa` alone fails on characters outside Latin-1. */
function toBase64(text: string): string {
	let binary = "";
	for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
	return btoa(binary);
}

function conjunctions(count: number, join: JoinOperator): JoinOperator[] {
	return Array.from({ length: Math.max(count - 1, 0) }, () => join);
}

function startRow(rows: RowRange | undefined) {
	if (!rows) return null;
	return { type: "integer", description: "", minimum: rows.startRow === 0 ? 0 : rows.startRow + 1 };
}

function endRow(rows: RowRange | undefined) {
	if (!rows) return null;
	return { type: "integer", description: "", maximum: rows.endRow };
}

/**
 * The adapter for the current backend: the JSON filter format, sent as
 * `table=<table>&filter=<Base64(JSON)>`. It can also be used without a table,
 * to turn a filter into that format (e.g. “field equals value”).
 */
export function createStandardAdapter(options: StandardAdapterOptions): TableAdapter<StandardQuery> {
	const { table } = options;
	const fixedParams = Object.entries(options.params ?? {}).map(([name, value]) => `${name}=${encodeURIComponent(value)}`);

	function backendColumn(column: AdapterColumn) {
		const override = options.columns?.[column.id];
		return {
			type: override?.queryType ?? "name",
			table: override?.queryTable ?? table,
			pivot: override?.queryPivot ?? column.id,
		};
	}

	function build(request: TableRequest, columns: readonly AdapterColumn[], forRows: boolean): string {
		const byId = new Map(columns.map((column) => [column.id, column]));

		const filterColumns = Object.entries(request.filters).flatMap(([columnId, filter]) => {
			const column = byId.get(columnId);
			return column ? [{ ...backendColumn(column), expression: filterExpression(filter, column.type) }] : [];
		});

		const firstSort = forRows ? request.sort[0] : undefined;
		const sortColumn = firstSort ? byId.get(firstSort.columnId) : undefined;
		const sorting = firstSort && sortColumn ? { type: backendColumn(sortColumn).type, column: backendColumn(sortColumn).pivot, order: firstSort.direction } : null;

		const query = {
			tablefilterquery: {
				type: "object",
				properties: {
					sorting,
					filtering: {
						type: "object",
						description: "",
						conjunctions: conjunctions(filterColumns.length, request.filterJoin ?? "AND"),
						columns: filterColumns,
					},
					startrow: forRows ? startRow(request.rows) : null,
					endrow: forRows ? endRow(request.rows) : null,
				},
				required: [],
			},
		};
		return [`table=${table}`, ...fixedParams, `filter=${toBase64(JSON.stringify(query))}`].join("&");
	}

	return {
		translate: (request, columns) => ({
			rows: build(request, columns, true),
			count: build(request, columns, false),
		}),
	};
}
