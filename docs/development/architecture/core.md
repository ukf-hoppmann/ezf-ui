# Scope: core

<!-- Rules for the services of `core` that every layer uses. Applies to all of
`src/**`: plugin code must know what `core` already does. Says who owns what
and what is mandatory, never how; the links lead to the details. Applies in
addition to ../architecture.md. -->

## Responsibilities

`core` is a frame without domain knowledge (no patients, processes, or forms).
For every concern below, others use the service of `core` and do not build
their own.

| Concern | Owner | Others do | Others don't | Details |
|---|---|---|---|---|
| Dialogs | core (`modals`) | `modals.alert`, `modals.confirm`, `useModals` (rule 1); a dialog with own content through `modals.confirmWithBody`; if that does not fit, `modals` is extended (rule 2.1) | own MUI `Dialog`, `window.alert`/`confirm` | [Dialoge](../../techdocs/interfaces.md#dialoge-core-api) |
| Banners | core (`banners`) | `banners.show`, `useBanners` (rules 1–3) | own `Snackbar` or banner area | [Banner](../../techdocs/interfaces.md#banner-core-api) |
| Errors the backend reports (answer with a user message) | core (display) | show the backend's message as a dialog, no log entry (rule 4) | log them again | [reportError](../../techdocs/interfaces.md#reporterror-core-api) |
| Failures on the way (no answer, 401/407, 5xx, other unusable answers) and frontend errors | core (`reportError`) | `useReportError` / `errors.forOrigin`; nothing extra for `unauthorized` (rule 4) | only `modals.alert` in a `catch`, own log calls for the same error | [reportError](../../techdocs/interfaces.md#reporterror-core-api) |
| Unhandled and render errors | core (global handlers, `ErrorBoundary`) | let them through; `PageHost` puts every page in its own boundary | own global listeners, boundaries that log or show dialogs | [Unbehandelte Fehler](../../techdocs/interfaces.md#unbehandelte-fehler-core-api) |
| Logging | core (`logging`) | `useLogger` with the owner's id as origin | `console.*`, own sinks | [Logging](../../techdocs/interfaces.md#logging-core-api) |
| Unsaved changes | core (`unsavedChanges`, `UnsavedChangesGuard`) | `useUnsavedChanges(isDirty, …)`, `useNavigateUnguarded` for an intended own navigation | `beforeunload`, `useBlocker`, own discard questions on leaving a view | [Ungespeicherte Änderungen](../../techdocs/interfaces.md#ungespeicherte-änderungen-core-api) |
| Paths and links between views | core | `viewPath`, `useViewLink` (context parameters carried over) | paths built by hand (`'/' + …`) | [Navigation](../../techdocs/interfaces.md#navigation-core-api) |
| Page header and sidebar layout | core (`SubLayout`, `usePageHeader`) | fill the header through `usePageHeader` | own header bars or sidebars around a page | [Navigation](../../techdocs/interfaces.md#navigation-core-api) |
| Backend connection | core (`createConnection`) | own API through `createPluginApi`, registered under `<id>.api` | `fetch`, own base queries, own handling of 401/407 | [Backend-Verbindung und API](../../techdocs/interfaces.md#backend-verbindung-und-api-core-api) |
| Connection loss | core (`createConnectionMonitor`) | nothing; a "retry" button on the page is allowed (rule 5) | retry requests on their own, own notices about the connection | [Verbindungsverlust](../../techdocs/interfaces.md#verbindungsverlust-core-api) |
| Login and logout | core (`Auth`, `AuthGuard`) | `useAuth` to read the state | own login checks or guards, clearing caches on login or logout (rule 5) | [Anmeldung](../../techdocs/interfaces.md#anmeldung-core-api) |
| Configuration and plugin settings | core | `usePluginSettings` for `plugins.<id>.settings` | read `config.json` or `plugins.json` themselves | [Config laden](../../techdocs/interfaces.md#config-laden-core-api) |
| Store | core (`createAppStore`) | own slice and API in the plugin definition; `useAppSelector`, `useAppDispatch` | own stores, global state outside the store | [Store](../../techdocs/interfaces.md#store-core-api) |
| Features of a plugin | core (`useFeature`) | ask for a feature of the own plugin | evaluate `plugins.<id>.features` themselves | [Registry](../../techdocs/interfaces.md#registry-core-api) |
| i18n | core (i18next instance) | own namespace = owner id, texts in de, en, fr (rule 6) | own i18n instances, fixed UI texts in code | [Komponenten](../../techdocs/architecture.md#komponenten) |
| Theme and colours | core (`theme`) | colours, spacing, and typography from the MUI theme | fixed colour values | [Komponenten](../../techdocs/architecture.md#komponenten) |
| App menu | core (`AppMenu`) | nothing yet; plugin entries come with the first plugin that needs one | own menus in the app bar | [Komponenten](../../techdocs/architecture.md#komponenten) |

## Rules

### 1. Dialog or banner

1. A message is a dialog (`modals`) if the user must act or something can be
   lost when it is overlooked; otherwise it MAY be a banner (`banners`). The
   consequence decides, not the severity.
2. How long a banner stays depends on its kind, not on its severity. An event
   (something just happened) is short and closes itself. A state (something
   keeps holding) stays until it ends and its owner closes it. Severity only
   sets colour and icon.
3. A banner gives information that is useful to the user but not important
   to act on, for example that a save succeeded. Banners MUST NOT report every
   step, so that there is not always a banner at the top. A banner that stays
   (a state) is extremely rare, on the level of a lost connection. `core` or a
   plugin MAY show a state banner for a state it owns; the owner MUST close it
   as soon as the state ends.

Not checked mechanically.

### 2. Extending a service

1. If code needs behaviour a service of `core` does not cover, the service is
   extended in `core`; the caller does not work around it or copy it.
2. `core` holds no domain knowledge. A service that needs domain knowledge
   belongs to the plugin that owns the domain.

### 3. Origin

1. Log entries and error reports carry the id of their owner (`core` or the
   plugin id) as origin. Inside a page, `useLogger` and `useReportError`
   deliver it from the page's boundary.

### 4. Errors of requests

1. What the backend reports as an error (an answer with a user message) is
   only shown, as a dialog with the backend's message; it is not logged,
   because the backend has logged it.
2. Failures on the way (no answer, 401/407, status from 500, other unusable
   answers) and errors in the frontend are handled by the UI and reported
   through `reportError` (one log entry and one dialog). `unauthorized` gets
   no extra message; the login page takes over.

### 5. Connection and login

1. Requests are not repeated automatically; only `core` tests the connection.
   A page MAY offer a button to load again.
2. After login and logout the page reloads; nobody clears caches or state for
   it.

### 6. i18n

1. Every owner has its own namespace named after its id and brings texts in
   de, en, and fr. Texts shown to the user are never written into code.

## Required on use

<!-- Filled when the interface docs below docs/development/interfaces/ exist
(TASK-086). -->

| Uses | Read |
|---|---|
