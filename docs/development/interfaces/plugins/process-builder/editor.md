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
- JSON view (`json-view/`): `useTemplateJsonDialog(template)` returns the
  function that opens the dialog (`modals.confirmWithBody` with `height:
  "full"`, `maxWidth: "xl"`, own buttons `copy` and `close`). It shows
  `templateToRequest(template, nameSeparator)`, the body of
  `persistProcessTemplate`, at the moment of the call. Pure model without
  React: `buildJsonView(request)` (`text` = `JSON.stringify(request, null, 2)`,
  `lines` with tokens and anchors `form:<form_id>` / `field:<field_id>`, `counts`
  of all levels), `buildLines`, `elementJson`, `anchorOf`; `topAnchor`
  (`scrollSync.ts`) picks the top element of a scrolling list (for the mark in the navigation);
  `createCopyFeedback` is the short note „kopiert“ of one dialog. Components:
  `TemplateJsonView` (counts, switch, note), `JsonCardsView` (cards with details
  and raw data), `JsonNavigation` (navigation tree of the forms next to the cards, look of `shared` `treeStyle`, subforms nested, its own open/closed state, a click scrolls the cards to the form and opens the closed forms around it; its mark follows the list through the handle `select`), `JsonTextView` (the tab „JSON“: the whole JSON, `JsonTarget` marks and shows an element), `cardsStore.ts` (`CardsStore`: the open/closed state of all cards in one place that tells each card only about its own change, so only changed cards render again; `CardBit`), `cardsState.ts` (pure: `searchCards`, `toggleAll`, `allOpen`, `formAnchors`, `elementAnchors`, `ancestorForms`), `JsonSplitView` (tree and JSON with coupled scrolling),
  `JsonLines` (colored lines from theme colors, built as one HTML string; its handle `setActive(anchor)` marks lines without rendering). Test ids: `jsonButton`
  (`EditorFooter`, prop `onShowJson`), `jsonView`, `jsonViewMode(mode)`,
  `jsonCounts`, `jsonCopied`, `jsonCard(anchor)`, `jsonDetailsToggle`,
  `jsonDetails`, `jsonRawToggle`, `jsonRaw`, `jsonRawCopy`, `jsonNav`, `jsonNavItem(anchor)`, `jsonOnly`, `jsonJump(anchor)`, `jsonFormToggle(anchor)`, `jsonDetailsAll`, `jsonFormsAll`,
  `jsonBadge(anchor, badge)`, `jsonCardCopy(anchor)`, `jsonSearch`, `jsonSearchCount`, `jsonSearchClear`, `jsonNoHits`, `jsonShowRemoved`, `jsonTree`, `jsonText`; the buttons of the
  dialog are `core.modal-action.copy` and `core.modal-action.close`.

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
- JSON view: the button „JSON“ under „Speichern“ is always active (also in the
  preview and while saving). The dialog only displays; it does not touch the
  draft, `dirty`, or the protection against unsaved changes. While it is open
  the draft cannot change. „JSON kopieren“ (`closes: false`) copies the whole
  text and shows „kopiert“ for 2 s; without `navigator.clipboard` the button is
  missing. Views: „Karten“ (default; details and raw data per element, removed
  ones faint and dashed, switch „Entfernte anzeigen“; forms close to their head,
  fields are indented under their form, heads stay on top while scrolling and
  stack for nested forms; a search filters by label, name, and id and opens
  closed forms with a hit; two toggles open or close all details and all forms;
  „Im JSON zeigen“ jumps to the element in the tab „JSON“ and marks it),
  and „JSON“ (only the JSON). The raw data of a card show only the element itself,
  with a muted note in place of `form_fields` / `child_forms` (`buildLines` with
  `summarize`); „Kopieren“ and the copy button in the card head copy the element
  with everything below it. A view is built when first chosen
  and then kept hidden, so it is as it was left.
- Layout: three columns of `EditorPanel`s; the page fills the content area
  (`flex: 1`, at least 780 px, a smaller window scrolls the content area);
  every paper scrolls inside.
- Response shapes are derived from the old code; not yet checked against the
  backend.

## Related

- [Catalog process-builder](../process-builder.md),
  [form engine](../process-manager/form-engine.md),
  [tree look](../../shared/tree.md).
