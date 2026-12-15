# Scope: core

<!-- Rules for the services of `core` that every layer uses. Applies to all of
`src/**`: plugin code must know what `core` already does. Says who owns what
and what is mandatory, never how; the links lead to the details. Applies in
addition to ../architecture.md. Row "Configuration and plugin settings"
extended for settings files (NEW-settings-files), approved by the project
owner on 2026-12-15 with the spec. -->

## Responsibilities

`core` is a frame without domain knowledge (no patients, processes, or forms).
For every concern below, others use the service of `core` and do not build
their own.

| Concern | Owner | Others do | Others don't | Details |
|---|---|---|---|---|
| Dialogs | core (`modals`) | `modals.alert`, `modals.confirm`, `useModals` (rule 1); a dialog with own content through `modals.confirmWithBody`; if that does not fit, `modals` is extended (rule 2.1) | own MUI `Dialog`, `window.alert`/`confirm` | [modals](../interfaces/core/modals.md) |
| Banners | core (`banners`) | `banners.show`, `useBanners` (rules 1–3) | own `Snackbar` or banner area | [banners](../interfaces/core/banners.md) |
| Errors the backend reports (answer with a user message) | core (display, `useReportRequestError`) | show the backend's message as the backend wants (`display_handling`), by default as a dialog, no log entry (rule 4.1); for an error answer `useReportRequestError` does it; to tell cases apart by `code` use `requestErrorCode` | log them again | [errors](../interfaces/core/errors.md) |
| Failures on the way (no answer, 401/407, 5xx without a user message, other unusable answers) and frontend errors | core (`reportError`, `useReportRequestError`) | `useReportRequestError` in the `catch` of a request; `useReportError` / `errors.forOrigin` for other errors; nothing extra for `unauthorized` (rule 4) | only `modals.alert` in a `catch`, own log calls for the same error, own checks of `kind` or `userMessage` on a request error, own error texts in the page for a failed load | [errors](../interfaces/core/errors.md) |
| Unhandled and render errors | core (global handlers, `ErrorBoundary`) | let them through; `PageHost` puts every page in its own boundary | own global listeners, boundaries that log or show dialogs | [errors](../interfaces/core/errors.md) |
| Logging | core (`logging`) | `useLogger` with the owner's id as origin | `console.*`, own sinks | [logging](../interfaces/core/logging.md) |
| Unsaved changes | core (`unsavedChanges`, `UnsavedChangesGuard`) | `useUnsavedChanges(isDirty, …)`, `useNavigateUnguarded` for an intended own navigation | `beforeunload`, `useBlocker`, own discard questions on leaving a view | [unsaved-changes](../interfaces/core/unsaved-changes.md) |
| Paths and links between views | core | `viewPath`, `useViewLink` (context parameters carried over, view parameters of the target optional) | paths built by hand (`'/' + …`) | [navigation](../interfaces/core/navigation.md) |
| Page header, sidebar layout, and the room of a page | core (`RootLayout`, `SubLayout`, `usePageHeader`) | fill the header through `usePageHeader`; fill the content area with `flex: 1` or `height: 100%` and limit with `maxHeight: 100%` (rule 8) | own header bars or sidebars around a page, measuring the window (`window.innerHeight`, `100vh`, `ResizeObserver` on `body`) to size a table, panel, or page | [navigation](../interfaces/core/navigation.md) |
| Backend connection | core (`createConnection`) | own API through `createPluginApi`, registered under `<id>.api`; compare ids with `===` (rule 7) | `fetch`, own base queries, own handling of 401/407, own lower-casing of ids | [connection](../interfaces/core/connection.md) |
| Connection loss | core (`createConnectionMonitor`) | nothing; a "retry" button on the page is allowed (rule 5) | retry requests on their own, own notices about the connection | [connection](../interfaces/core/connection.md) |
| Login and logout | core (`Auth`, `AuthGuard`) | `useAuth` to read the state | own login checks or guards, clearing caches on login or logout (rule 5) | [auth](../interfaces/core/auth.md) |
| Configuration and plugin settings (also from settings files named in `plugins.<id>.settingsFiles`) | core | `usePluginSettings` for `plugins.<id>.settings`; keep large settings in a file named in `settingsFiles` | read `config.json`, `plugins.json` or a settings file themselves | [config](../interfaces/core/config.md) |
| Store | core (`createAppStore`) | own slice and API in the plugin definition; `useAppSelector`, `useAppDispatch`; reload on return of a tab through RTK Query `refetchOnFocus`, switched on per query; the plan of a new query for data the backend owns and users may show in several tabs says whether `refetchOnFocus` fits and proposes it to the owner | own stores, global state outside the store, own focus listeners for reloading | [store](../interfaces/core/store.md) |
| Action slots (actions that plugins add to the UI of another plugin) | core (`useSlotActions`) | offer a slot with `actionSlots`, contribute with `actions`; read with `useSlotActions` | own ways to register actions (setters, callbacks in `index.ts`, global lists) | [plugins](../interfaces/core/plugins.md) |
| Features of a plugin | core (`useFeature`) | ask for a feature of the own plugin | evaluate `plugins.<id>.features` themselves | [plugins](../interfaces/core/plugins.md) |
| i18n | core (i18next instance) | own namespace = owner id, texts in de, en, fr (rule 6) | own i18n instances, fixed UI texts in code | [i18n and theme](../interfaces/core/i18n-theme.md) |
| Theme and colours | core (`theme`) | colours, spacing, and typography from the MUI theme | fixed colour values | [i18n and theme](../interfaces/core/i18n-theme.md) |
| App menu | core (`AppMenu`) | nothing yet; plugin entries come with the first plugin that needs one | own menus in the app bar | [navigation](../interfaces/core/navigation.md) |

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
4. For an error the backend reports with `display_handling` (rule 4.1), the
   backend's choice applies instead of rule 1.1, and for the duration instead
   of rules 1.2 and 1.3.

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

1. What the backend reports as an error (an answer with a user message, also with a status from 500) is
   only shown with the backend's message; it is not logged, because the
   backend has logged it. Without `display_handling` the message is a dialog
   (or, by rule 4.3, a banner). With `display_handling` the backend decides:
   `transient` is a banner that closes itself, `dismissable` a banner with an
   X and no timeout, `permanent` a dialog; the severity comes from the
   backend, and the caller's choice of dialog or banner does not count.
2. Failures on the way (no answer, 401/407, status from 500 without a user message, other unusable
   answers) and errors in the frontend are handled by the UI and reported
   through `reportError` (one log entry and one dialog). `unauthorized` gets
   no extra message; the login page takes over.
3. A failure while loading data that a page shows in place is reported
   through `useReportRequestError` with `display: "banner"`: a banner instead
   of a dialog, because nothing is lost (rule 1.1); `unreachable` gets nothing
   extra. The page shows the placeholder of `LoadingState` with a retry, not
   its own error text.

### 5. Connection and login

1. Requests are not repeated automatically; only `core` tests the connection.
   A page MAY offer a button to load again.
2. After login and logout the page reloads; nobody clears caches or state for
   it.

### 6. i18n

1. Every owner has its own namespace named after its id and brings texts in
   de, en, and fr. Texts shown to the user are never written into code.

### 7. Ids of the backend

1. The backend spells the same UUID in capitals in one endpoint and in lower
   case in another. `core` writes every UUID of a successful answer in lower
   case when it reads the answer (`createConnection`); plugins compare ids
   from different answers with `===` and MUST NOT normalize ids themselves.

Enforced by: `tests/implementation/unit/core/api/createConnection.test.ts`.

### 8. Room of a page

1. `RootLayout` is as high as the window and does not scroll; `SubLayout`
   divides what the app bar leaves among header, sidebar, and content area.
   The content area has a known width and height and scrolls inside when a
   page is longer.
2. A page, panel, or table takes its size from its parent: it fills the room
   with `flex: 1` (in a flex parent) or `height: 100%`, and MAY limit itself
   with `maxHeight: 100%` or ask for a least size with `minHeight`. It MUST
   NOT measure the window or the position of its parent to compute a height.
3. Every wrapper between the content area and the element that fills passes
   the room on (`flex: 1` or `height: 100%`, and `minHeight: 0` where it
   must shrink); a wrapper that breaks the chain makes the element collapse.

Not checked mechanically.

## Required on use

| Uses | Read |
|---|---|
| `modals.alert`, `modals.confirm`, `modals.confirmWithBody`, `useModals`, `Dialog`, `window.alert`, `window.confirm` | `docs/development/interfaces/core/modals.md` |
| `banners.show`, `useBanners`, `Snackbar` | `docs/development/interfaces/core/banners.md` |
| `reportError`, `useReportError`, `useReportRequestError`, `requestErrorCode`, `errors.forOrigin`, `ErrorBoundary` | `docs/development/interfaces/core/errors.md` |
| `useLogger`, `logging.forOrigin`, `console.log`, `console.warn`, `console.error`, `console.info`, `console.debug` | `docs/development/interfaces/core/logging.md` |
| `useUnsavedChanges`, `useNavigateUnguarded`, `useBlocker`, `beforeunload` | `docs/development/interfaces/core/unsaved-changes.md` |
| `viewPath`, `useViewLink`, `usePageHeader`, `useNavigate` | `docs/development/interfaces/core/navigation.md` |
| `createPluginApi`, `fetch` | `docs/development/interfaces/core/connection.md` |
| `useAuth`, `AuthGuard` | `docs/development/interfaces/core/auth.md` |
| `useAppSelector`, `useAppDispatch`, `createSlice`, `refetchOnFocus`, `visibilitychange` | `docs/development/interfaces/core/store.md` |
| `definePlugin`, `useFeature`, `usePluginSettings`, `useSlotActions`, `actionSlots` | `docs/development/interfaces/core/plugins.md` |
