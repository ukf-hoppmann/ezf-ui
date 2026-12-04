# Interfaces

<!-- Index of the interface docs for the AI: how things are done. One line
per file below interfaces/. What is mandatory is decided in architecture.md
and its scopes. -->

| File | Covers |
|---|---|
| [core.md](interfaces/core.md) | Catalog of `core` |
| [core/modals.md](interfaces/core/modals.md) | Dialogs: notices, confirmations, dialogs with own content |
| [core/banners.md](interfaces/core/banners.md) | Banners floating at the bottom of the window |
| [core/errors.md](interfaces/core/errors.md) | `reportError`, `useReportRequestError`, unhandled errors, `ErrorBoundary`, kinds of errors |
| [core/logging.md](interfaces/core/logging.md) | Logger, sinks, backend log |
| [core/unsaved-changes.md](interfaces/core/unsaved-changes.md) | Guard against leaving with unsaved input |
| [core/navigation.md](interfaces/core/navigation.md) | Contributions, tabs, sidebars, paths, links, context parameters, header, app menu |
| [core/connection.md](interfaces/core/connection.md) | Backend connection, plugin APIs, connection loss |
| [core/auth.md](interfaces/core/auth.md) | Login, logout, route guard |
| [core/store.md](interfaces/core/store.md) | Global store, slices per owner |
| [core/plugins.md](interfaces/core/plugins.md) | Manifest, definition, features, settings, registry |
| [core/config.md](interfaces/core/config.md) | Loading and checking the config files |
| [core/i18n-theme.md](interfaces/core/i18n-theme.md) | Texts and theme |
| [shared.md](interfaces/shared.md) | Catalog of `src/shared` |
| [shared/table.md](interfaces/shared/table.md) | Table with paging, sorting, filters, adapter |
| [shared/tree.md](interfaces/shared/tree.md) | Common look of trees |
| [shared/loading.md](interfaces/shared/loading.md) | `LoadingState`: loading and retry placeholder of a page area |
| [plugins/patient.md](interfaces/plugins/patient.md) | Catalog of the plugin `patient` |
| [plugins/patient/current-patient.md](interfaces/plugins/patient/current-patient.md) | Current patient, actions, `RequirePatient`, `PatientField` |
| [plugins/patient/pages.md](interfaces/plugins/patient/pages.md) | Entry "Patienten" in the overview of `core`: patient table, master data, creation |
| [plugins/molecular-data.md](interfaces/plugins/molecular-data.md) | Catalog of the plugin `molecular-data` |
| [plugins/process-manager.md](interfaces/plugins/process-manager.md) | Catalog of the plugin `process-manager` |
| [plugins/process-manager/form-engine.md](interfaces/plugins/process-manager/form-engine.md) | Form engine: `FormView`, field register, validation |
| [plugins/process-manager/process-tree.md](interfaces/plugins/process-manager/process-tree.md) | Skeleton of a process, `ProcessTreeView` |
| [plugins/process-manager/pages.md](interfaces/plugins/process-manager/pages.md) | Tab "Prozesse" (slot `process-manager.processes`), pages "Prozesse" and "Prozessübersicht", saving, subform entries, `TemplatePicker` |
| [plugins/process-builder.md](interfaces/plugins/process-builder.md) | Catalog of the plugin `process-builder` |
| [plugins/process-builder/editor.md](interfaces/plugins/process-builder/editor.md) | Template editor: draft, model, saving, drag and drop, preview |
