# Scope: plugins/process-builder

<!-- Rules only for the template editor `process-builder`. Applies in
addition to ../../architecture.md, ../plugins.md, and process-manager.md. -->

## Rules

### 1. Draft of a template

1. Changes to a template are pure, tested functions on the template. One hook
   `useTemplateDraft()` with one context holds the draft, offers those
   functions as actions, and knows whether there are unsaved changes. The
   open form and the mode come from the URL; there is no working copy and no
   navigation stack.
2. Creating templates, forms, and fields lives in a module without React.
3. Every element keeps its order, inactive ones too; lists filter by `active`
   and sort by order; on save the active elements are numbered
   consecutively, so a restored element returns to its old place.

### 2. Saving

1. The save result is typed "saved" or "rejected"; success is a short
   banner, a rejection a dialog with the backend's message (rule 4 of
   `../core.md`).
2. `created_at` and `changed_at` are not sent; the backend sets them.
3. The template name starts empty; it is required and checked on save like
   empty labels.

### 3. Dragging

1. Drag data is typed (`data: { kind, … }` of `@dnd-kit`); ids are not parsed
   from strings. The delay is set per draggable element.
