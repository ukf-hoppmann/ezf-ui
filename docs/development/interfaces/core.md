# Catalog: core

<!-- Reusable building blocks of `core`. Check before building something new;
what others must not build themselves is decided in
../architecture/core.md. -->

| Building block | Purpose | Use when | Details |
|---|---|---|---|
| `modals`, `useModals` | notices, confirmations, dialogs with own content in one queue | the user must act or could lose something | [modals](core/modals.md) |
| `banners`, `useBanners` | non-blocking messages floating at the bottom of the window | useful information that needs no action; rare states | [banners](core/banners.md) |
| `reportError`, `useReportError`, `ErrorBoundary` | log and show an error in one call; fallback for crashed areas | failures on the way and frontend errors | [errors](core/errors.md) |
| `useReportRequestError` | handle the caught error of a request: nothing for `unauthorized`, the backend's message without log, otherwise `reportError` | every `catch` around a request | [errors](core/errors.md) |
| `requestErrorCode` | the `code` of a caught request error that carries the backend's message, else `undefined` | telling cases apart after a failed request (never for texts) | [errors](core/errors.md) |
| `useLogger`, `logging` | log entries with level and origin | anything worth logging that is not shown | [logging](core/logging.md) |
| `useUnsavedChanges`, `useNavigateUnguarded` | ask before leaving a view with unsaved input | a page holds unsaved input | [unsaved changes](core/unsaved-changes.md) |
| `viewPath`, `useViewLink`, `usePageHeader`, contributions | paths, links with context, page header, tabs and sidebars | navigating between views, filling the header | [navigation](core/navigation.md) |
| `createPluginApi` | own API with own cache on the shared connection | a plugin talks to the backend | [connection](core/connection.md) |
| connection-loss handling | test, warn, recover, log out | nothing to do; know what happens | [connection](core/connection.md) |
| `useAuth`, `AuthGuard` | login state, login, logout | reading the login state | [auth](core/auth.md) |
| `useAppSelector`, `useAppDispatch`, `reducer` in the definition | global store with one slice per owner | state that outlives a component or is shared | [store](core/store.md) |
| `definePlugin`, `useFeature`, `usePluginSettings` | plugin definition, features, settings | building or configuring a plugin | [plugins](core/plugins.md) |
| config loading, `ConfigSource` | load and check `config.json` and `plugins.json` | only `src/app` | [config](core/config.md) |
| i18n, `theme` | texts per owner namespace, colours from the theme | every UI text and colour | [i18n and theme](core/i18n-theme.md) |
