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
| A. The backend reports an error (answer with a user message) | save rejected, PIZ exists, validation | `modals.alert` with the backend's message as `message` and its `detailedMessage` as a detail row; no log entry |
| B. Failure on the way | no answer, 401/407, 404, timeout, 5xx, unusable answer | `reportError`; nothing extra for `kind: "unauthorized"` |
| C. Error in the frontend | invalid config, plugin does not load, crash of a page | `reportError` |

- In components: `useReportError()` returns `reportError` for the origin of
  the nearest `LoggerOriginProvider` (every plugin page has one), otherwise
  `core`. Outside React: `errors.forOrigin(origin)`.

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
  local), error id, session id, error, and stack (stack only when the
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
  static message with error id and session id into the root element.
- Test ids: `coreTestIds.errorFallback`, `errorFallbackRetry`,
  `errorFallbackReload`, `crashMessage`.

## Related

- [Catalog core](../core.md), [logging](logging.md), [modals](modals.md),
  [connection](connection.md) (classification of failures).
