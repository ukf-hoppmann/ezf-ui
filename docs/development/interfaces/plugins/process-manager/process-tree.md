# Interface: process tree

## Purpose

The skeleton of a process or template as a tree for navigation: main forms,
their subform fields, and the entries, any depth. It carries no field values,
only ids and finished labels; a node's data is loaded when it is opened.
Owner: `process-manager`. Rules: rule 2 of the
[process-manager scope](../../../architecture/plugins/process-manager.md).

## Use

From `src/plugins/process-manager` (`index.ts`).

- `useGetProcessTreeQuery(ref)`, `ref: TreeRef = { template, pid }`:
  `template: true` with the `process_id` of a template (forms without
  `form_value_id`, subforms without entries; also a new process),
  `template: false` with the `process_value_id` of a saved process.
- `ProcessTree`: `process_id`, `process_value_id?`, `process_name`,
  `current_step`, `forms` (active main forms by `form_position`).
- `FormNode`: `form_id`, `form_value_id?`, `parent_form_value_id?` (entries),
  `form_position?` (main forms, from 0), `label`, `active`, `subforms`,
  `provisional?` (an unsaved entry, only on the page).
- `SubformNode`: `field_id`, `label`, `child_form_id`, `options`, `entries`
  (newest first).
- `findFormNode(tree, key)`: main form by `form_id` or entry by
  `form_value_id`.
- `ProcessTreeView` props: `tree`, `selectedKey`, `unsavedKey?`,
  `onSelect(key)`. Starts fully expanded; the arrow expands and collapses, a
  click on a row selects; the selected node carries `data-selected`, the
  `unsavedKey` node a dot. Look from `src/shared` ([tree look](../../shared/tree.md)).

## Behavior

- Labels: main forms their `form_label` (else `form_name`); entries with the
  option `child_formvalue_label` the values of the named fields joined by
  " - " (choices as option text, booleans "Ja"/"Nein", `0` and `false` kept);
  otherwise "<field label> : <created_at without seconds>".
- Interim assembly (`buildProcessTree`): `getProcessById`, per main form
  `getFormById`, per entry `getRecursiveFormById`, in parallel; one failure
  makes the whole tree an error. A later backend endpoint replaces only the
  inside of `getProcessTree`. Response shapes are derived from the old code
  and not yet checked against the backend.
- Test ids: `processTree`, `treeNode(key)`, `treeSubform(parentKey, fieldId)`,
  `treeSubformCount(parentKey, fieldId)`, `treeIcon(itemId)`,
  `treeNameExpanded`, `treeUnsaved(key)`.

## Related

- [Catalog process-manager](../process-manager.md),
  [form engine](form-engine.md), [pages](pages.md).
