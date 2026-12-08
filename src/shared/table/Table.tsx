import { Box } from "@mui/material";
import { AllCommunityModule, ModuleRegistry, type GridApi } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { columnDefsFrom } from "./agGrid/columns";
import { createLiveDatasource } from "./agGrid/datasource";
import { useAgGridTheme } from "./agGrid/useAgGridTheme";
import type { Page, TableColumn, TableRequest } from "./types";

ModuleRegistry.registerModules([AllCommunityModule]);

/** Rows per request. */
const blockSize = 100;

/** The class of a muted row (`rowMuted`); an implementation detail, tests look at the colour. */
const mutedRowClass = "table-row-muted";

/** The least height of a table that fills its parent, so that a small window does not squeeze it to nothing. */
const minimumHeight = 240;

export type TableProps<T> = {
	columns: readonly TableColumn<T>[];
	/** Loads one page for a request; the table never fetches data itself. */
	load: (request: TableRequest) => Promise<Page<T>>;
	onRowClick?: (row: T) => void;
	/** Called with the row that was double clicked; a double click comes after two clicks, so `onRowClick` is called as well. */
	onRowDoubleClick?: (row: T) => void;
	/** The id of a row; needed for `selectedRowId`. */
	getRowId?: (row: T) => string;
	/** The row to mark as selected, also after it is loaded later or the table is built anew; none if missing. */
	selectedRowId?: string;
	/** Rows for which this is true are greyed out (the disabled text colour of the theme); they stay clickable. Asked when a row is drawn. */
	rowMuted?: (row: T) => boolean;
	/** Whenever this value changes (compared with `Object.is`), the rows are loaded anew, e.g. after the data behind them changed. */
	reloadKey?: unknown;
	/** Called when `load` fails; the grid shows the block as failed. */
	onLoadError?: (error: unknown) => void;
	/** Texts of the grid (filter menu, paging); English if not given. */
	localeText?: Record<string, string>;
	/** Test id of the element around the table (rule 7: defined by the user of the table). */
	testId?: string;
	/** A fixed height; without it the table fills the height of its parent (a column with `flex: 1` or a box of known height). */
	height?: string | number;
};

/** Columns fill the width when there is room; with too many columns the table scrolls sideways. */
function fillGap(api: GridApi, gridWidth: number | undefined) {
	if (!gridWidth) return;
	const used = (api.getColumns() ?? []).reduce((sum, column) => sum + column.getActualWidth(), 0);
	if (used < gridWidth) api.sizeColumnsToFit();
}

/** Marks the loaded row with this id and unmarks every other; rows not loaded yet are marked when they arrive. */
function markRow(api: GridApi, rowId: string | undefined) {
	api.forEachNode((node) => {
		const selected = rowId !== undefined && node.id === rowId;
		if (node.isSelected() !== selected) node.setSelected(selected);
	});
}

/**
 * A table of rows loaded page by page from the server, with sorting and
 * column filters. It knows neither a backend format nor the app: columns and
 * the loading function come from outside (see `DataTable` for the usual way).
 */
export function Table<T>({ columns, load, onRowClick, onRowDoubleClick, getRowId, selectedRowId, rowMuted, reloadKey, onLoadError, localeText, testId, height }: TableProps<T>) {
	const theme = useAgGridTheme();
	const columnDefs = useMemo(() => columnDefsFrom(columns), [columns]);
	const container = useRef<HTMLDivElement>(null);
	const gridApi = useRef<GridApi | null>(null);
	const selectedId = useRef(selectedRowId);
	// The grid reads its row rules once; the rule asks the current function.
	const muted = useRef(rowMuted);
	useEffect(() => {
		muted.current = rowMuted;
	});
	const rowClassRules = useMemo(() => ({ [mutedRowClass]: (params: { data?: T }) => params.data !== undefined && muted.current?.(params.data) === true }), []);

	// The grid is built once; it asks for the current functions when it needs them.
	const [live] = useState(() => createLiveDatasource<T>(load, onLoadError));
	useEffect(() => {
		live.update(load, onLoadError);
	});
	useEffect(() => {
		selectedId.current = selectedRowId;
		if (gridApi.current) markRow(gridApi.current, selectedRowId);
	}, [selectedRowId]);

	const shownReloadKey = useRef(reloadKey);
	useEffect(() => {
		if (Object.is(shownReloadKey.current, reloadKey)) return;
		shownReloadKey.current = reloadKey;
		gridApi.current?.refreshInfiniteCache();
	}, [reloadKey]);

	return (
		<Box ref={container} data-testid={testId} sx={{ ...(height === undefined ? { height: "100%", flex: "1 1 auto", minHeight: minimumHeight } : { height }), [`& .${mutedRowClass} .ag-cell`]: { color: "text.disabled" } }}>
			<AgGridReact<T>
				theme={theme}
				columnDefs={columnDefs}
				rowModelType="infinite"
				datasource={live.datasource}
				cacheBlockSize={blockSize}
				infiniteInitialRowCount={blockSize}
				pagination
				paginationPageSize={blockSize}
				rowSelection={{ mode: "singleRow", enableClickSelection: true, checkboxes: false }}
				enableCellTextSelection
				rowClassRules={rowClassRules}
				getRowId={getRowId ? (params) => getRowId(params.data) : undefined}
				onModelUpdated={(event) => markRow(event.api, selectedId.current)}
				localeText={localeText}
				onRowClicked={(event) => {
					// A button or link in a cell has its own meaning; it is no click on the row.
					const target = event.event?.target;
					if (target instanceof Element && target.closest("button, a")) return;
					if (event.data) onRowClick?.(event.data);
				}}
				onRowDoubleClicked={(event) => {
					const target = event.event?.target;
					if (target instanceof Element && target.closest("button, a")) return;
					if (event.data) onRowDoubleClick?.(event.data);
				}}
				onGridReady={(event) => {
					gridApi.current = event.api;
					fillGap(event.api, container.current?.clientWidth);
				}}
				onFirstDataRendered={(event) => fillGap(event.api, container.current?.clientWidth)}
				onGridSizeChanged={(event) => fillGap(event.api, event.clientWidth)}
			/>
		</Box>
	);
}
