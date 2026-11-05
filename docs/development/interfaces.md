# Interfaces

<!-- Index of the interface docs for the AI: how things are done. One line
per file below interfaces/. What is mandatory is decided in architecture.md
and its scopes. Plugins follow (TASK-086); until then their interfaces are
described in docs/techdocs/interfaces.md. -->

| File | Covers |
|---|---|
| [core.md](interfaces/core.md) | Catalog of `core` |
| [core/modals.md](interfaces/core/modals.md) | Dialogs: notices, confirmations, dialogs with own content |
| [core/banners.md](interfaces/core/banners.md) | Banners below the app bar |
| [core/errors.md](interfaces/core/errors.md) | `reportError`, unhandled errors, `ErrorBoundary`, kinds of errors |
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
