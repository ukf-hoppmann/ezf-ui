# Interface: template editor

## Purpose

`process-builder` creates, opens, edits, and saves process templates. No tab
of its own: the entry `editor` ("Builder") hangs into the sidebar of the tab
"Prozesse" of `process-manager` (slot `process-manager.processes`), address
`/process-manager/processes/process-builder/editor`. Owner:
`process-builder`. Rules:
[process-builder scope](../../../architecture/plugins/process-builder.md)
and the form-engine rules of the
[process-manager scope](../../../architecture/plugins/process-manager.md).

## Use

- Public: `useProcessBuilderSettings()` (`nameSeparator`, schema in
  `settings.ts`), `processBuilderTestIds`.
- View parameters: `processTemplate` (`<process_id>` or `new`; without it a new
  template starts, replacing the address), `form` (`<form_id>`, read and set
  by `useFormSelection()`, default the first main form), `mode=preview`
  (`usePreviewMode()`). Changes of `form` and `mode` go through
  `useNavigateUnguarded` and never ask.
- Draft: `useTemplateDraft()` (provider `TemplateDraftProvider`) gives
  `template`, `dirty`, `actions` (all changes of `model/edit.ts` without the
  template argument; several calls in one handler build on each other),
  `update(change)`, `markSaved(sent)`, `problems`, `showProblems()`,
  `validate()`. It lives only in the page.
- Model (`model/`, pure functions without React, store, or backend):
  `formTree.ts`, `fieldInfo.ts`, `createTemplate.ts` (ids per `uuid`),
  `query.ts`, `edit.ts` (all changes; removing a saved element sets
  `active: false`, an element never saved is deleted), `removed.ts`
  (`removedElements`), `order.ts` (`numberForSave`), `names.ts`
  (`buildNames`), `validate.ts` (`validateTemplate`), `wire.ts`
  (`templateFromBackend`, `templateToRequest`).
- Own API `process-builder.api`: `getTemplate(processId)` (whole template,
  inactive elements included, one call of `getTreeByProcessId` with
  `includeInactives=true`; `null` if unknown: 404 `process_template_not_found`; reloaded on every open),
  `persistTemplate(request)` (`POST persistProcessTemplate`, result `saved` or
  `rejected`).
- Selection of a field: `FieldSelectionProvider` / `useFieldSelection()`
  (`selectedId`, `select`); view state only, ends on a change of form.
- Drag and drop (`dnd/`, `@dnd-kit`): one `DndContext` (`BuilderDnd`); typed
  `DragData` kinds `field`, `form`, `subform`, `option`, `newField`,
  `newForm`, `removedField`, `removedForm`, and targets `formTarget`,
  `fieldList`, `formGap`. `canDrop` decides targets for mouse and keyboard;
  `applyDrop(template, dragged, target)` applies a drop; the menu "Wiederherstellen
  in …" uses the same path (`useDrop`, `restoreTargets`).
- UI building blocks of the plugin: `EditorPanel` (paper, optional
  `accordion`), `EditableTitle`, `HintTooltip` (delayed hover text that stays
  away after a press), `TemplateCard`, `EditorFooter`, `FieldSettings`
  (needs only `fieldId`).

## Behavior

- Saving (`useTemplateSave()`): `validate()` fails → nothing sent, problems
  marked, event banner; saved → event banner, `markSaved`,
  `invalidateTemplateList()`; rejected → dialog with the backend's message,
  no log; failed request → `useReportRequestError` (an error answer with a
  message is shown like a rejection, `unauthorized` gets nothing, everything
  else is logged and shown). Changes stay in all failure cases.
- Opening: `LoadingState` ([loading](../../shared/loading.md)) while the
  template loads, and after a failed load only its retry button; the failure
  is reported as a banner with the text `notice.error`
  (`useReportRequestError`, `display: "banner"`, rule 4.3 of the core scope).
  "Template unknown" stays a hint.
- Unsaved changes: `useUnsavedChanges(dirty, { scope: "query" })`; only "Neu"
  on an already new template asks itself (`modals.confirm`).
- Preview: `PreviewPanel` shows the selected form with `FormView` of
  `process-manager`, filled from the draft (`previewForm`); test inputs stay
  in page memory only; "Prüfen" uses `validateForm`. Subform fields use
  `SubformOpenProvider` to open the subform of the draft.
- Layout: three columns of `EditorPanel`s; the page fills the content area
  (`flex: 1`, at least 780 px, a smaller window scrolls the content area);
  every paper scrolls inside.
- Response shapes are derived from the old code; not yet checked against the
  backend.

## Related

- [Catalog process-builder](../process-builder.md),
  [form engine](../process-manager/form-engine.md),
  [tree look](../../shared/tree.md).
