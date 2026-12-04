# Catalog: shared

<!-- Reusable building blocks of `src/shared` (no domain knowledge). Check
before building something new; what belongs here is decided in
../architecture/shared.md. -->

| Building block | Purpose | Use when | Details |
|---|---|---|---|
| `DataTable`, `Table`, `createStandardAdapter` | table with paging, sorting, filters; backend format in a replaceable adapter | any list of rows, also with own cell content | [table](shared/table.md) |
| `treeStyle`, `TreeRow`, `TreeRowText` | common look of trees on `@mui/x-tree-view` | any tree | [tree look](shared/tree.md) |
| `LoadingState` | spinner with text while loading; retry button after a failed load | a page area that loads data | [loading](shared/loading.md) |
| `useViewportMaxHeight` | height of an element from its top edge to the lower edge of the window | a panel or sidebar that fills the rest of the window and scrolls inside | [layout](shared/layout.md) |
