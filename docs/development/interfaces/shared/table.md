# Interface: table

## Purpose

A table every list of the app can use: loads rows page by page through a
given function, sorts and filters per column, and knows neither patients nor
store, `core`, or a backend format; backend knowledge is in a replaceable
adapter. Owner: `shared`, `src/shared/table/` (ag-grid, infinite row model).

## Use

From `src/shared` (`index.ts`). `DataTable<T>` is the normal way; `Table<T>`
is the table without adapter and language choice.

```tsx
const columns: TableColumn<Patient>[] = [
  { id: "primary_hospital_id", header: t("piz"), type: "text" },
  { id: "birth_date", header: t("birthDate"), type: "date" },
];
<DataTable<Patient> table="patients" columns={columns}
  load={(query, request) => fetchPatients(query.rows, query.count)}
  onRowClick={(patient) => select(patient)} testId="patient.table" />
```

| Prop | Meaning |
|---|---|
| `columns` | required, stable between renders (constant or `useMemo`); `id`, `header`, `type` (`text`, `number`, `date`, `choice`), optional `field`, `valueFormatter`, `filterable`, `sortable`, `minWidth`, `width` (fixed, not resizable), `initialWidth` (start width, resizable, not stretched when the table fills its width), `renderCell(row)` |
| `load` | required; loads one block and returns `{ rows, total }`; may change on every render |
| `table` or `adapter` | backend table name for the standard adapter, or an own `TableAdapter<Q>` (`load` then gets `Q`) |
| `onRowClick`, `onRowDoubleClick`, `onLoadError` | a click on a button or link inside a cell never counts as a row click |
| `getRowId`, `selectedRowId` | marks the row with this id once loaded, also when the id changes from outside |
| `rowMuted` | `(row) => boolean`; rows for which it is true are greyed out (disabled text colour of the theme) and stay clickable; asked when a row is drawn |
| `reloadKey` | a changed value (`Object.is`) reloads the rows; filter and sort stay |
| `localeText` | overrides grid texts; default by app language (de, en, fr) |
| `testId`, `height` | test id from the owner of the page (rule 7.2); default: fills the height of its parent (`height: 100%`, `flex: 1 1 auto`, at least 240 px), so the parent must have a known height, e.g. a flex column with `flex: 1`; `height` is a fixed height instead |

- `load(query, request)`: `request` is the neutral `TableRequest` with `rows`
  (`startRow`, `endRow` exclusive, block size 100), `sort`, and `filters` per
  column (`FilterCondition` or `CompoundFilter`); dates `YYYY-MM-DD`.
- `createStandardAdapter({ table, params?, columns? })` → `translate(request,
  columns)` with `{ rows, count }`, both `table=<table>&filter=<Base64(JSON)>`
  (UTF-8); `params` are fixed extra parameters (e.g. `pid=<id>`). The adapter
  also works without a table, to translate a filter into the backend format.

## Behavior

- Fills the width when columns are narrower, scrolls sideways when wider.
  Columns with `width` or `initialWidth` are not stretched.
- `cellWidthFor(contentWidth)` gives the width a column needs for cell
  content of a known width (content plus the cell padding of 24 px on each
  side, which the grid theme sets); use it for `width` or `initialWidth` of
  columns with own content such as buttons.
  Colours from the MUI theme, light and dark.
- A language change rebuilds the grid (filter and sort start again), because
  ag-grid reads its texts only on creation.
- Tests select cells by ag-grid attributes (`col-id`, `row-index`) below the
  table's test id (rule 7.4).

## Related

- [Catalog shared](../shared.md), scope [shared](../../architecture/shared.md).
