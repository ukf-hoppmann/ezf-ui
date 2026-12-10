# Interface: errors

## Purpose

`reportError` logs an error and shows it to the user in one call; it is the
only place that joins logging and dialogs. Unhandled errors and render errors
run through the same path. Which errors go where: rule 4 of the
[core scope](../../architecture/core.md). Owner: `core`, `src/core/errors/`.

## Use

Everything from `src/core` (`index.ts`).

| Kind | Examples | Way |
|---|---|---|
| A. The backend reports an error (error status with a user message, such as 400, 403, also 500) | save rejected, PIZ exists, validation, no permission | `modals.alert` with the backend's message as `message` and its `detailedMessage` as a detail row; no log entry. In a `catch`: `useReportRequestError` |
| B. Failure on the way | no answer, 401/407, 404, timeout, 5xx without a user message, unusable answer | in a `catch`: `useReportRequestError`; otherwise `reportError`; nothing extra for `kind: "unauthorized"` |
| C. Error in the frontend | invalid config, plugin does not load, crash of a page | `reportError` |

- In components: `useReportError()` returns `reportError` for the origin of
  the nearest `LoggerOriginProvider` (every plugin page has one), otherwise
  `core`. Outside React: `errors.forOrigin(origin)`.
- For the caught error of a request: `useReportRequestError()` returns
  `reportRequestError(error, input)` for the same origin. It decides between
  A and B itself:

  | Caught `error` | What happens |
  |---|---|
  | `kind: "unauthorized"` | nothing; resolves at once |
  | no `kind`, `data` with a non-empty `user_message` or `userMessage`, no `display_handling` | `modals.alert` (`severity: "error"`, `title: rejectedTitle`, the backend's message, `detailed_message` or `detailedMessage` as detail row "Details"); no log entry |
  | no `kind`, with `display_handling` | as the next table says; no log entry |
  | anything else (`unreachable`, error answer without message, no JSON, a thrown `Error`) | `reportError({ ...input, error })` |

  `input` is a `ReportErrorInput` plus `rejectedTitle?: Text` and
  `display?: "modal" | "banner"` (default `"modal"`, the table above). The
  backend's message is read from both body formats by `readBackendMessage`
  (`src/core/api/backendMessage.ts`): `PluginEndpointError` (`user_message`,
  `detailed_message`, `code`, `display_handling`) and the API layer's
  `ApiError` (`userMessage`, `detailedMessage`); snake_case wins. A 2xx answer
  that rejects is no error; the owner's API types it and the caller shows it
  as in A. There is no variant outside React yet.

`requestErrorCode(error)` (from `src/core`) returns the `code` of a caught
request error that carries the backend's message, else `undefined`. A plugin
uses it only to tell cases apart (e.g. to ask again after
`analysis_not_of_patient`), never to build texts; the display stays with
`reportRequestError`.

```ts
const reportRequestError = useReportRequestError();
try {
  await persist(form).unwrap();
} catch (error) {
  void reportRequestError(error, {
    action: "save-form",
    message: "saving the form failed",
    userMessage: t("form.saveFailed"),
    rejectedTitle: t("form.saveRejected"),
  });
}
```

With `display_handling` in the body (rule 4.1 of the core scope) the backend
alone decides; `input.display` is ignored. `severity` is taken as sent
(`info`, `warning`, `error`); banners show no details:

| `behavior` | What is shown | Promise |
|---|---|---|
| `transient` | `banners.show({ severity, message, autoHideMs: 6000 })` (with X) | resolves at once |
| `dismissable` | `banners.show({ severity, message })` (with X, no timeout) | resolves at once |
| `permanent` | `modals.alert({ severity, title: rejectedTitle, message, details })`, `details` as in the first table | resolves when closed |

Without `display_handling` the tables above and below apply unchanged.

With `display: "banner"` (rule 4.3 of the core scope) the failure of loading
data that a page shows in place becomes a banner (`severity: "error"`,
`autoHideMs: 6000`) instead of a dialog; the promise resolves at once:

| Caught `error` | What happens with `display: "banner"` |
|---|---|
| `kind: "unauthorized"` | nothing |
| `kind: "unreachable"` | nothing; the connection monitor shows its own banner |
| no `kind`, `data` with a non-empty `user_message` or `userMessage` | banner with the backend's message; no log entry |
| anything else (error answer without message, no JSON, a thrown `Error`) | one log entry `error` (`element`, `action`, `message`, `data`, `error`, origin of the logger) and a banner with `input.userMessage`; no dialog |

```ts
const reportRequestError = useReportRequestError();
useEffect(() => {
  if (error) {
    void reportRequestError(error, {
      display: "banner",
      action: "load-templates",
      message: "loading templates failed",
      userMessage: t("page.loadError"),
    });
  }
}, [error, reportRequestError]);
```

The page shows `LoadingState` with a retry meanwhile
([loading](../shared/loading.md)), not its own error text.

```ts
await reportError({
  element: "process-manager.save-button",
  action: "save",
  userMessage: { key: "process-manager:errors.save-failed" },
  message: "POST childForm failed",
  error,
  data: form,
});
```

| Field (`ReportErrorInput`) | Required | Meaning |
|---|---|---|
| `userMessage` | yes | `Text` the user reads |
| `title` | no | `Text`; default: title of the severity |
| `severity` | no | `error` (default) or `warning` |
| `element`, `action`, `message`, `error`, `data` | no | as in `LogInput` ([logging](logging.md)) |

Returns `Promise<void>`, fulfilled when the user closes the notice.

- `ErrorBoundary origin="<id>"` (optionally `variant="app"`, `onRetry`):
  provides a `LoggerOriginProvider` for its area and shows a fallback
  ("Dieser Bereich konnte nicht angezeigt werden." with "Erneut versuchen";
  `variant="app"`: "Neu laden"). It does not log itself. `PageHost` puts every
  page in its own boundary; plugins need no boundary of their own.
- Setup only in `src/app`: `installGlobalErrorHandlers()` before the first
  render, `createRoot(container, createRootErrorHandlers({ i18n, container }))`.
  Tests: `createErrors({ logging, modals })`,
  `createUnhandledErrors({ errors, logging })`.

## Behavior

- Each `reportError` call makes exactly one log entry (`error` or `warn`) and
  one notice. Details in the notice (collapsed): time (`YYYY-MM-DD HH:mm:ss`,
  local), error id, error, and stack (stack only when the
  console's level for the origin is `debug`). Time and ids equal those of the
  log entry, so support finds it in the backend log.
- Unhandled paths, all through the same reporting place (notice "Ein
  unerwarteter Fehler ist aufgetreten."):

  | Path | When | Origin | `action` |
  |---|---|---|---|
  | `onCaughtError` | render error caught by a boundary | origin of the boundary | `render` |
  | `window` `error` | error in event handler or timer | `core` | `unhandled-error` |
  | `window` `unhandledrejection` | rejected promise without `catch` | `core` | `unhandled-rejection` |
  | `onUncaughtError` | render error without boundary | `core` | `render-uncaught` |
  | `onRecoverableError` | React recovered | `core` | `render-recovered` (log `warn` only) |

- Every error object is reported once. While an "unexpected error" notice is
  open or queued, further unhandled errors are only logged.
- `render-uncaught` opens no dialog (React removed the UI); `core` writes a
  static message with the error id into the root element.
- Test ids: `coreTestIds.errorFallback`, `errorFallbackRetry`,
  `errorFallbackReload`, `crashMessage`.

## Related

- [Catalog core](../core.md), [logging](logging.md), [modals](modals.md),
  [connection](connection.md) (classification of failures).
