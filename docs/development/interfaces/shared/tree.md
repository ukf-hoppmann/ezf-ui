# Interface: tree look

## Purpose

One look for trees built on `SimpleTreeView` (`@mui/x-tree-view`). Data,
selection, expanding, and dragging stay with each tree. Used by
`ProcessTreeView` (process-manager) and `FormTree` (process-builder). Owner:
`shared`, `src/shared/tree/`.

## Use

From `src/shared` (`index.ts`).

- `treeStyle(theme)`: value for `sx` of the tree: guide line per level, the
  selected row (`data-selected`) in the primary colour with a bar on the
  left, hover of the selected row. A tree adds own rules next to it (e.g. the
  builder's drop target `[data-drop-target]`).
- `TreeRow` (`icon`, `text`, `textSx`, `iconColor`, `expandedTestId`,
  `iconProps`, `left`, `right`, `rowRef`): label of a row with an optional
  element on the left (handle), icon, text, and an optional element on the
  right (the caller sets `ml: "auto"`). The icon follows the selected row
  unless `iconColor` is set.
- `TreeRowText` (`text`, `sx`, `expandedTestId`): cuts long names with "…"
  and, on hover, lays the full name over the row, also beyond the panel
  (`Popper`, only when really cut).

## Behavior

- Test ids come from the owner of the tree (`expandedTestId`); `shared` knows
  no plugin test ids.

## Related

- [Catalog shared](../shared.md), scope [shared](../../architecture/shared.md).
