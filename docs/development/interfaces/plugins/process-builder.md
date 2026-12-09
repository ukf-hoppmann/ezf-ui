# Catalog: process-builder

<!-- Public API of `process-builder` (`src/plugins/process-builder`, requires
`process-manager`, no features). Rules:
../../architecture/plugins/process-builder.md. -->

| Building block | Purpose | Use when | Details |
|---|---|---|---|
| `useProcessBuilderSettings`, `ProcessBuilderSettings` | settings of the plugin (`nameSeparator`) | reading the builder's settings | [editor](process-builder/editor.md) |
| `processBuilderTestIds` | test ids of the editor | tests | [editor](process-builder/editor.md) |

Inside the plugin, reuse before building: the template model (`model/`), the
draft (`useTemplateDraft`), `EditorPanel`, `EditableTitle`, `HintTooltip`,
the drag and drop of `dnd/`, and the JSON view of the template (`json-view/`, `useTemplateJsonDialog`) ([editor](process-builder/editor.md)).
