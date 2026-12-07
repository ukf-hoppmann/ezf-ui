import type { ColDef, ICellRendererParams, ValueFormatterParams } from "ag-grid-community";
import type { ColumnType, TableColumn } from "../types";

const filterByType: Record<ColumnType, string> = {
	text: "agTextColumnFilter",
	number: "agNumberColumnFilter",
	date: "agDateColumnFilter",
	// The set filter is Enterprise only; a fixed set of values gets the text filter with fitting operators.
	choice: "agTextColumnFilter",
};

const cellDataTypeByType: Record<ColumnType, string> = {
	text: "text",
	number: "number",
	date: "dateString",
	choice: "text",
};

/** Padding of a cell on each side in pixels; the grid theme uses the same value (`useAgGridTheme`). */
export const cellHorizontalPadding = 24;

/** The width a column needs for cell content of `contentWidth` pixels: the content plus the padding on both sides. */
export function cellWidthFor(contentWidth: number): number {
	return contentWidth + 2 * cellHorizontalPadding;
}

/** Turns the columns of the table into the column definitions of the grid. */
export function columnDefsFrom<T>(columns: readonly TableColumn<T>[]): ColDef<T>[] {
	return columns.map((column) => {
		const { valueFormatter, renderCell, width, initialWidth } = column;
		const filterable = column.filterable !== false;
		return {
			colId: column.id,
			headerName: column.header,
			field: (column.field ?? column.id) as ColDef<T>["field"],
			cellDataType: cellDataTypeByType[column.type],
			sortable: column.sortable !== false,
			minWidth: width ?? column.minWidth,
			...(width !== undefined
				? { width, maxWidth: width, resizable: false }
				: initialWidth !== undefined
					? { width: initialWidth, resizable: true, suppressSizeToFit: true }
					: {}),
			cellRenderer: renderCell ? (params: ICellRendererParams<T>) => (params.data ? renderCell(params.data) : null) : undefined,
			filter: filterable ? filterByType[column.type] : false,
			// Applying by button: the server is asked once per filter, not per keystroke.
			filterParams: filterable
				? {
						buttons: ["reset", "apply"],
						...(column.type === "choice" ? { filterOptions: ["equals", "notEqual", "blank", "notBlank"] } : {}),
					}
				: undefined,
			valueFormatter: valueFormatter ? (params: ValueFormatterParams<T>) => valueFormatter(params.value, params.data as T) : undefined,
		};
	});
}
