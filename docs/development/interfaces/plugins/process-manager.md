# Catalog: process-manager

<!-- Public API of `process-manager` (`src/plugins/process-manager`,
requires `patient`, features `processes` and `process-overview`). Others use
it only with `process-manager` in `requires`. Rules:
../../architecture/plugins/process-manager.md. -->

| Building block | Purpose | Use when | Details |
|---|---|---|---|
| `FormView`, `fieldRegister`, `SubformOpenProvider` | render and fill a form, field type → component | showing a form (capture, preview) | [form engine](process-manager/form-engine.md) |
| `validateForm`, `replaceFieldValue`, `applyBoolPresets` | check a form, convert an input, apply yes/no presets | checking or changing form data without UI | [form engine](process-manager/form-engine.md) |
| `useGetProcessTreeQuery`, `findFormNode`, types `ProcessTree`, `FormNode`, `SubformNode`, `TreeRef` | skeleton of a process or template as a tree | navigating the forms of a process | [process tree](process-manager/process-tree.md) |
| `ProcessTreeView` | tree of a process on `@mui/x-tree-view` | showing a process tree | [process tree](process-manager/process-tree.md) |
| action `open-processes` in `patient.row-actions` | icon and double click in the patient table open the processes of the patient | (nothing to do: contributed by the plugin) | [pages](process-manager/pages.md) |
| slot `process-manager.processes` | sidebar of the tab "Prozesse" | adding a view that works with processes or templates | [pages](process-manager/pages.md) |
| `TemplatePicker` | button with the menu of templates | choosing a template | [pages](process-manager/pages.md) |
| `invalidateTemplateList` | action that reloads the template list | after a template was saved | [pages](process-manager/pages.md) |
| `processManagerTestIds`, type `Process` | test ids; process as in the backend | tests, typing | [pages](process-manager/pages.md) |
