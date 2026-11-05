# Scope: shared

<!-- Rules for `src/shared`, the layer for building blocks without domain
knowledge that several owners use. Applies to all of `src/**`: whoever builds
UI must know what already exists here. Applies in addition to
../architecture.md. -->

## Responsibilities

| Concern | Owner | Others do | Others don't | Details |
|---|---|---|---|---|
| Tables with paging, sorting, and filters | shared (`DataTable`, `Table`, `createStandardAdapter`) | `DataTable` with a load function; an own `adapter` for another backend format | use ag-grid directly | [Geteilte Tabelle](../../techdocs/interfaces.md#geteilte-tabelle-shared-api) |
| Look of trees | shared (`treeStyle`, `TreeRow`, `TreeRowText`) | build trees with `@mui/x-tree-view` and this look | own tree styles or row layouts | [Geteiltes Aussehen der Bäume](../../techdocs/interfaces.md#geteiltes-aussehen-der-bäume-shared-api) |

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

## Required on use

<!-- Filled when the interface docs below docs/development/interfaces/ exist
(TASK-086). -->

| Uses | Read |
|---|---|
