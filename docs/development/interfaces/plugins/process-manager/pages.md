# Interface: process-manager pages

## Purpose

The views of `process-manager` and the parts others use: the page
"Prozesse" (processes of the current patient, tree and form, saving, subform
entries), the page "Prozessübersicht" (all patients of a template), and the
`TemplatePicker`. Owner: `process-manager`.

## Use

- Public: `TemplatePicker` (props `onSelect(template)`, optional `label`,
  `icon` (`null` for none), `endIcon`, `aria-label`, `variant`, `disabled`,
  `fullWidth`, `sx`, `buttonTestId`); its menu shows loading, empty, and error
  notices. `invalidateTemplateList()` (action for `dispatch`) reloads the
  template list. Type `Process` (`process_id`, `process_name`,
  `process_value_id?`, `current_step`, `changed_at`, `created_at`).
- Tab "Prozesse": `processes` at `core.main` with header and sidebar, slot
  `process-manager.processes`, no page of its own; the first entry is its
  start page. Plugins that require `process-manager` hang further entries
  into it (today the builder). Without entries it shows the notice for an
  empty sidebar.
- Page "Prozesse": entry `processes` in `process-manager.processes`
  (`/process-manager/processes/process-manager/processes`), feature
  `processes`. View parameters `processValue` (`process_value_id`, or `new`
  together with `processTemplate`) and `form` (node key). `useProcessSelectionOfAddress()`
  reads the address once per page; components get it through
  `useProcessSelection()` (`ProcessSelectionProvider`) and keep no own
  selection.
- Row action "In Prozessen öffnen": `open-processes` in
  `patient.row-actions` (action field `actions`, feature `processes`,
  `primary: true`, target = the page "Prozesse", `processesPage` in
  `targets/processesPage.ts`). It shows an icon in the patient table and is
  the double click there; without the feature the action is missing and the
  double click only selects. See [patient row actions](../patient/row-actions.md).
- Page "Prozessübersicht": entry `process-overview` in
  `process-manager.processes`, after "Prozesse",
  feature `process-overview`, view parameters `processTemplate`
  (`process_id`) and `processValue` (`process_value_id` of the marked row);
  `DataTable` with the standard adapter (table `patients`, `params:
  pid=<process_id>, includeInactives=true|false`), one column per active field
  of the active main forms, one row per process (`process_value_id` is the row
  id; `OverviewRow` has `process_value_id` and `active`). The chip
  `overviewInactiveToggle` in the header (local state, off by default,
  independent of the list in "Prozesse") asks for `includeInactives=true`:
  all active processes and the newest inactive one of each patient; inactive
  rows are greyed out (`rowMuted`). A click marks only the clicked row
  (`processValue`); the double click opens "Prozesse" of the patient with that
  process (`processValue`), as a click without the feature `processes`.

## Behavior

- Saving a node (`FormEditor`, `useFormSave().save(input, takenValues?)` →
  `saved`, `invalid`, `failed`): `validateForm` first (invalid: nothing sent,
  all errors shown, event banner); main forms to `persistProcessForm/`,
  entries to `persistRecursiveProcessForm/`; an answer with content is a
  rejection (dialog, no log); a failed request goes to
  `useReportRequestError` (rule 4 of the core scope). Success: event banner,
  form, tree, and process list reload; the view stays at the node.
- Loading and load failures: the pages and `ProcessView` show `LoadingState`
  ([loading](../../shared/loading.md)) while the tree, the form of a node, the
  process lists, or the templates load, and after a failure only its retry
  button. A failed load is reported where the placeholder stands
  (`useReportRequestError` with `display: "banner"`, rule 4.3 of the core
  scope); the former error texts (`page.treeError`, `page.formError`,
  `page.error`, `overview.templatesError`, `overview.formsError`) are the
  banner texts. `useNodeForm` and `useProcessSelection` give `error` (the
  error of the request, or an `Error` when the backend delivers no form) with
  the state `error`. Hints (empty, unknown process, template, or form, no
  forms, no template) stay page content.
- Unsaved changes: `useUnsavedChanges(dirty, { scope: "query" })` in the
  editor; the tree shows a dot at the node.
- Inactive processes: the list of the patient holds active and inactive
  processes (`Process.active`; a missing flag counts as active), one entry per
  `process_value_id`. An inactive card is greyed out (`data-active="false"`).
  Each card has a button next to it (`processActiveButton(id)`, `data-action`
  `inactivate` or `restore`) that calls `useSetProcessActive()`
  (`setProcessValueActiveState`); the toggle next to the sort button
  (`showInactiveToggle`, `aria-pressed`, on by default, local state of
  the page via `ShowInactiveProvider`/`useShowInactive()`, independent of the overview) hides the inactive cards, except the open one. An inactive
  process opens but is read only (`readOnly` of `ProcessView`: disabled
  fields, no save, discard, new entry, or copy). Inactivating the open process
  keeps it open and read only; with unsaved changes `useSetProcessActive` asks
  first (`modals.confirm`), otherwise there is no question and no check of
  rights. Restoring may activate another process of the same patient and
  template than the asked one; the selection follows when the asked one was
  open. Success shows a short banner (`banners.show`, 4 s: "Process
  inactivated" or "Process activated"), like saving a form.
- Unique values: `useUniqueValues` loads the taken values of a field with
  `unique_fieldvalue` when it is first entered (`getFieldExtension`) and drops
  them after saving.
- Form and tree are independent parts with their own queries: the form on
  the right (also its subform fields) is built only from `getFormById` /
  `getRecursiveFormById`, the tree only navigates. After saving a new entry
  the form above it (tag `Form` of its `form_value_id`) is loaded anew.
- Subform entries: "Neuer Eintrag" at the subform field creates a provisional
  node (UUID in the browser, parent `form_value_id`), only while it is the
  selected node; the parent form must be saved first. Copying a saved entry
  (`EntryActionsBar` in the form header) loads it fresh and creates a
  provisional copy without its own subform entries; if loading fails, the
  error goes to `useReportRequestError` and nothing is created. `single_child_formvalue`
  allows one entry and no copy.
- A new process gets its `process_value_id` in the browser; after the first
  save the address is replaced by the saved id.
- Own API (not public): `getProcesses`, `getTemplates`, `getProcessTree`,
  `getForm`, `getEntry`, `persistForm`, `getFieldExtension`,
  `getOverviewRows`, `getOverviewCount`, `getTemplateForms`; tags
  `ProcessList`, `TemplateList`, `ProcessTree`, `Form`.
- Sort choice of the process cards lives in the plugin's store slice
  (`processSort.ts`), not in the browser.
- Test ids: see `processManagerTestIds` (`processesPage`, `processCard(id)`,
  `processesNotice(notice)`, `formSaveButton`, `formState`, `entryActions`,
  `overviewPage`, `overviewTable`, `overviewFormChip(formId)`, …).

## Related

- [Catalog process-manager](../process-manager.md),
  [form engine](form-engine.md), [process tree](process-tree.md),
  [current patient](../patient/current-patient.md).
