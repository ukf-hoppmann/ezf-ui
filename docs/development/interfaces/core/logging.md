# Interface: logging

## Purpose

One interface for log entries of `core` and plugins. Every entry has a level
and an origin (`core` or a plugin id); replaceable sinks decide where entries
go. Owner: `core`, `src/core/logging/`; the backend sink is installed by
`src/app/logging/`.

## Use

Everything from `src/core` (`index.ts`).

- In components: `useLogger()` returns the logger of the nearest
  `LoggerOriginProvider origin="…"` (every plugin page has one through its
  `ErrorBoundary`), otherwise the one for `core`.
- Outside React: `logging.forOrigin(origin)`; `origin` is `core` or a plugin id
  in kebab-case (anything else throws). The same origin returns the same
  logger.
- `logger.debug | info | warn | error(input)`: `input` is a string (the
  `message`) or a `LogInput`; returns the `LogEntry`.

| `LogInput` field (all optional) | Content |
|---|---|
| `element` | test id of the element (`<owner-id>.<element>`) |
| `action` | what happened, e.g. `click`, `submit`, `load-config` |
| `message` | technical text, language-independent |
| `userMessage` | key or text of the user message; set only by `reportError` |
| `data` | any value |
| `error` | error object or any thrown value |

`LogEntry` adds `id` (8 hex chars), `time` (ISO), `level`, `origin`, and
`route` (`location.pathname`). There is no session id.

Sinks and setup (only `src/app` and tests):

- `logging.addSink(sink, { level, origins? })`, `logging.removeSink(name)`;
  shipped sinks: `ConsoleSink` (`console`), `BackendSink` (`backend`),
  `MemorySink` (entries in `entries`, for tests). An own sink implements
  `LogSink` (`name`, `write(entry, context)`).
- `logging.configure(config)` applies the section `logging` of the app config;
  `logging.effectiveLevel(sinkName, origin)`.
- `createLogging()` creates an independent object without sinks (tests);
  `toLoggable(value, limits?)` makes a JSON-safe, limited copy.

## Behavior

- Levels `debug`, `info`, `warn`, `error`. Each sink has a minimum level that
  can be overridden per origin in both directions.
- Until the first `configure`, the console shows from `debug` in development,
  otherwise from `warn`. Entries a sink did not get because of its level are
  kept (at most 500) and delivered at the first `configure` to sinks whose new
  level they reach; after that nothing is kept.
- A sink that throws disturbs neither the caller nor other sinks; the error
  goes out once per sink through `console.error`.
- Console line: `HH:MM:SS.mmm LEVEL origin | element | action | message`, then
  `id=…`; `error` always, `data` only when the console's effective level for
  the origin is `debug`.
- Backend sink: `POST <api.url>/persistLogFromUi` with the global `fetch`
  (option `fetch` for tests), one entry per request, with cookies, only while
  the user is logged in (entries from before the login never reach the
  backend). Network errors and 5xx: two more tries after 1 s and 3 s, then the
  connection-loss handling gets `unreachable`; 401/407 go there as
  `unauthorized`; other 4xx drop the entry. Final failures go out as
  `console.warn`, never through the logger.
- Backend format (`toBackendPayload`), the existing `LogFromUx` of the
  backend; the schema is `src/app/logging/backendLogEntry.schema.json`, used by
  tests:

  | Field | Content |
  |---|---|
  | `logLevel` | `level` of the entry |
  | `element` | `element`; without it the `origin` (`core` or plugin id) |
  | `action`, `message` | as in the entry; left out if empty |
  | `logObject.id` | error id of the entry |
  | `logObject.error` | `{ name, message, stack?, cause? }`; a value that is no error becomes `{ name: "NonError", message }` |
  | `logObject.data` | `data`, limited by `logging.limits`; left out if empty |

  `time`, `origin`, `route`, and `userMessage` stay local and are not sent.
  Support finds an entry by its error id: `grep -B3 <id> userinterface.log`.
- Secrets (tokens, passwords, cookies, authorization headers) MUST NOT be
  logged; the logger redacts nothing. Patient data is allowed in `data`
  (internal backend); the console never shows `data` in normal operation.

## Related

- [Catalog core](../core.md), [errors](errors.md) (`reportError` logs and
  shows), [connection](connection.md) (connection loss).
- Scope: [core](../../architecture/core.md).
