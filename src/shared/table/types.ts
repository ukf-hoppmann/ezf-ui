/**
 * The neutral vocabulary of the shared table: what the table asks for, how a
 * column is described, and what an adapter translates. Nothing here knows
 * ag-grid or a backend.
 */

import type { ReactNode } from "react";

/** The kind of data in a column; it decides the filter and the display. */
export type ColumnType = "text" | "number" | "date" | "choice";

export type JoinOperator = "AND" | "OR";

export type FilterOperator =
	| "contains"
	| "notContains"
	| "equals"
	| "notEqual"
	| "startsWith"
	| "endsWith"
	| "lessThan"
	| "lessThanOrEqual"
	| "greaterThan"
	| "greaterThanOrEqual"
	| "inRange"
	| "blank"
	| "notBlank";

/** One condition. Dates are `YYYY-MM-DD`; `valueTo` belongs to `inRange`. */
export type FilterCondition = {
	operator: FilterOperator;
	value?: string | number;
	valueTo?: string | number;
};

/** Several conditions on one column, joined by `join`. */
export type CompoundFilter = {
	join: JoinOperator;
	conditions: FilterCondition[];
};

export type ColumnFilter = FilterCondition | CompoundFilter;

export type SortDirection = "asc" | "desc";

export type SortSpec = {
	columnId: string;
	direction: SortDirection;
};

/** The rows asked for: `startRow` counts from 0, `endRow` is exclusive. */
export type RowRange = {
	startRow: number;
	endRow: number;
};

/**
 * What the table (or any other user of an adapter) asks the loading function
 * for. Without `rows` all rows are meant; `filterJoin` joins the filters of
 * different columns (default `AND`).
 */
export type TableRequest = {
	rows?: RowRange;
	sort: SortSpec[];
	filters: Record<string, ColumnFilter>;
	filterJoin?: JoinOperator;
};

export type TableColumn<T = unknown> = {
	id: string;
	header: string;
	type: ColumnType;
	/** Where to read the value in a row; defaults to `id`. */
	field?: string;
	valueFormatter?: (value: unknown, row: T) => string;
	/** Defaults to `true`. */
	filterable?: boolean;
	/** Defaults to `true`. */
	sortable?: boolean;
	minWidth?: number;
	/** A fixed width in pixels; the column cannot be resized then. */
	width?: number;
	/** The width in pixels the column starts with; the user can resize it (not below `minWidth`), and it is not stretched when the table fills its width. Ignored with `width`. See `cellWidthFor` for content of a known width. */
	initialWidth?: number;
	/** Own content of the cell (e.g. a button) instead of the value. A click on a button or link inside it is no click on the row. */
	renderCell?: (row: T) => ReactNode;
};

/** The part of a column an adapter needs. */
export type AdapterColumn = Pick<TableColumn, "id" | "type">;

/** One page of rows and the number of all rows that match. */
export type Page<T> = {
	rows: T[];
	total: number;
};

/** Translates a neutral request into whatever the loading function needs. */
export type TableAdapter<Q> = {
	translate(request: TableRequest, columns: readonly AdapterColumn[]): Q;
};
