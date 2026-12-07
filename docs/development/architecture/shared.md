# Scope: shared

<!-- Rules for `src/shared`, the layer for building blocks without domain
knowledge that several owners use. Applies to all of `src/**`: whoever builds
UI must know what already exists here. Applies in addition to
../architecture.md. -->

## Responsibilities

| Concern | Owner | Others do | Others don't | Details |
|---|---|---|---|---|
| Tables with paging, sorting, and filters | shared (`DataTable`, `Table`, `createStandardAdapter`, `cellWidthFor`) | `DataTable` with a load function; an own `adapter` for another backend format | use ag-grid directly | [table](../interfaces/shared/table.md) |
| Look of trees | shared (`treeStyle`, `TreeRow`, `TreeRowText`) | build trees with `@mui/x-tree-view` and this look | own tree styles or row layouts | [tree look](../interfaces/shared/tree.md) |
| Loading state of a page area | shared (`LoadingState`) | `LoadingState` while loading and after a failed load | own spinners with text, own retry boxes | [loading](../interfaces/shared/loading.md) |
| Height of a panel down to the window edge | shared (`useViewportMaxHeight`) | `useViewportMaxHeight` for `maxHeight` of the panel | own `window.innerHeight` measuring, fixed `100vh` below a header | [layout](../interfaces/shared/layout.md) |

## Rules

### 1. What belongs here

1. `src/shared` holds building blocks without domain knowledge: no patients,
   processes, or forms, no backend format except behind a replaceable
   adapter, no import of `core` (rule 1.2 of `../architecture.md`) and no
   global state (rule 5.2).
2. A building block that two owners need and that has no domain knowledge
   moves here. One with domain knowledge goes into the plugin that owns the
   domain (rule 5.3).
3. A building block brings its own texts in de, en, and fr and takes its
   colours from the MUI theme. Test ids are passed in by the owner of the
   page (rule 7.2).
4. A third-party UI library wrapped here (ag-grid) is used only through the
   wrapper.
5. Texts of `shared` live in the namespace `shared` (`src/shared/locales`); `core` registers it at start.

## Required on use

| Uses | Read |
|---|---|
| `DataTable`, `Table`, `createStandardAdapter`, `cellWidthFor`, `AgGridReact` | `docs/development/interfaces/shared/table.md` |
| `treeStyle`, `TreeRow`, `TreeRowText`, `SimpleTreeView` | `docs/development/interfaces/shared/tree.md` |
| `LoadingState`, `CircularProgress`, `isError` | `docs/development/interfaces/shared/loading.md` |
| `useViewportMaxHeight` | `docs/development/interfaces/shared/layout.md` |
