/**
 * Public API of `src/shared`: building blocks without domain, store, or
 * backend knowledge, that core and plugins use alike.
 */
export { DataTable, type DataTableProps } from "./table/DataTable";
export { Table, type TableProps } from "./table/Table";
export { cellWidthFor } from "./table/agGrid/columns";
export { LoadingState, type LoadingStateProps } from "./loading/LoadingState";
export { useViewportMaxHeight } from "./layout/useViewportMaxHeight";
export { default as sharedDe } from "./locales/de.json";
export { default as sharedEn } from "./locales/en.json";
export { default as sharedFr } from "./locales/fr.json";
export { TreeRow, type TreeRowProps } from "./tree/TreeRow";
export { TreeRowText, type TreeRowTextProps } from "./tree/TreeRowText";
export { treeStyle } from "./tree/treeStyle";
export { createStandardAdapter, type BackendColumn, type StandardAdapterOptions, type StandardQuery } from "./table/adapter/standard";
export type {
	AdapterColumn,
	ColumnFilter,
	ColumnType,
	CompoundFilter,
	FilterCondition,
	FilterOperator,
	JoinOperator,
	Page,
	RowRange,
	SortDirection,
	SortSpec,
	TableAdapter,
	TableColumn,
	TableRequest,
} from "./table/types";
