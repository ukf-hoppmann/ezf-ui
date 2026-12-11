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
  `template: false` with the `process_value_id` of a saved process (one call
  of `getTreeByProcessValueId`, inactive forms, fields, and entries left
  out); `template: true` with the `process_id` of a template (forms without
  `form_value_id`, subform fields without entries; also a new process).
- Shape and names are those of the answer of `getTreeByProcessValueId`.
  `ProcessTree`: `process_id`, `process_value_id?`, `process_name`,
  `current_step`, `forms` (active main forms, in the order of the answer).
- `FormNode`: `form_id`, `form_value_id?`, `parent_form_value_id?` (entries),
  `form_position?` (main forms, from 0), `form_label`, `active`,
  `form_fields?`, `provisional?` (an unsaved entry, only on the page).
- `SubformNode`: `field_id`, `field_label`, `field_type`, `active`,
  `child_form_id?`, `field_options?`, `child_forms?` (entries, in the order of
  the answer). `entriesOf(subform)` gives `child_forms` or an empty list. The
  tree is for navigation only; the form never reads it to show a subform field
  (the backend delivers form fields without entries with `child_forms: null`
  or `[]`, see NEW-baum-leere-formfelder).
- `findFormNode(tree, key)`: main form by `form_id` or entry by
  `form_value_id`.
- `ProcessTreeView` props: `tree`, `selectedKey`, `unsavedKey?`,
  `onSelect(key)`. Starts fully expanded; the arrow expands and collapses, a
  click on a row selects; the selected node carries `data-selected`, the
  `unsavedKey` node a dot. Look from `src/shared` ([tree look](../../shared/tree.md)).

## Behavior

- Labels: the backend delivers `form_label` finished; the tree shows it as it
  is. A provisional entry shows its own text from the page, and stands above
  the entries of its field.
- Order: main forms and entries as the answer has them; nothing is sorted.
- Templates: one call of `getTreeByProcessId?pid=`; `skeletonOfTemplate`
  keeps the active main forms by position with their subform fields, without
  `child_forms` (a template has no entries); `form_fields: null` counts as
  none. `templateFormsOf` gives the same answer as main forms with all fields
  for `getTemplateForms`.
- Test ids: `processTree`, `treeNode(key)`, `treeSubform(parentKey, fieldId)`,
  `treeSubformCount(parentKey, fieldId)`, `treeIcon(itemId)`,
  `treeNameExpanded`, `treeUnsaved(key)`.

## Related

- [Catalog process-manager](../process-manager.md),
  [form engine](form-engine.md), [pages](pages.md).
