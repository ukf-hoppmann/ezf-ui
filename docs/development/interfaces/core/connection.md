# Interface: connection

## Purpose

One shared connection to the backend (address `api.url`, cookies,
classification of 401/407 and failures), on which every owner builds its own
API with its own cache (RTK Query), and one central place that handles a lost
connection. Owner: `core`, `src/core/api/`, `src/core/backend/`.

## Use

Everything from `src/core` (`index.ts`).

```ts
// src/plugins/example/api.ts
export const exampleApi = createPluginApi("example", (build) => ({
  getVersion: build.query<string, void>({
    query: () => ({ url: "version", responseHandler: "text" }),
  }),
}));
export const { useGetVersionQuery } = exampleApi;
```

- `createPluginApi(ownerId, endpoints, options?)`: `reducerPath` is always
  `<ownerId>.api`; `endpoints` is the RTK Query builder function, names are
  free; `options.tagTypes`. No side effects. The plugin names it in `api` of
  its definition.
- A query for data the backend owns, which users may show in several tabs,
  MAY reload when the tab comes back (`refetchOnFocus`, per query, see
  [store](store.md)); the plan names it and proposes it to the owner.
- Endpoints belong to the owner that needs them; equal names in different
  plugins do not clash. Endpoints shared by plugins that do not depend on
  each other live in a shared plugin both require.
- Only `src/app`: `createConnection({ url, onFailure, fetch? })`,
  `createConnectionMonitor({ auth, banners, settings?, … })` with
  `report(kind)` and `waitForBackend()`; `failureKindOfStatus(status)` is the
  one place that classifies a status.

## Behavior

| Answer | `kind` on the error | Reported to the connection-loss handling |
|---|---|---|
| 401, 407 | `unauthorized` | yes: auth becomes `unauthenticated`, login page |
| from 500 without a user message, no answer, timeout | `unreachable` | yes: connection test |
| from 500 with a user message (`user_message` or `userMessage`) | none: an error of the backend, not of the connection | no, the caller handles it |
| answer without JSON (also with status from 500) | as its status above | as above |
| other status (400, 404 …), unreadable 2xx | none | no, the caller handles it |
| aborted by the caller | none | no |

- Every UUID in a successful answer arrives in lower case, at any depth, in
  objects and lists (`normalizeUuids`, applied by `createConnection`). The
  backend spells one UUID differently from one endpoint to the next; so ids of
  different answers compare equal with `===`, and as keys and cache tags.
  Values count as UUIDs by their shape, not by the name of their key. Callers
  do not normalize ids themselves.
- Requests are never repeated automatically (a repeated POST could create
  entries twice). On `unreachable` the handling tests the connection with
  `Auth.check` every `api.connection.retryIntervalSeconds`, never twice at a
  time.
- From `failuresBeforeWarning` failed tests a state banner (warning, not
  closable) counts the attempts and the time to logout; a successful test
  closes it. After `logoutAfterSeconds` without success it logs out locally
  and shows an info banner on the login page.
- At start, `waitForBackend()` repeats the check until the backend answers;
  the layout shows a warning banner meanwhile, no dialog, no end.
- What callers do: hand the caught error of a request to
  `useReportRequestError` ([errors](errors.md)). It shows the backend's
  message of an answer without `kind` without logging it, reports everything
  else (also `unreachable`, so the user learns that input was not saved), and
  does nothing for `unauthorized`. A page MAY offer a button to load again.
- The cache lives as long as the loaded page; login and logout reload it.
- Tests: `fakeFetch`, `fakeConnection` in `tests/helpers/fakeBackend.ts`.

## Related

- [Catalog core](../core.md), [store](store.md), [auth](auth.md),
  [errors](errors.md), [banners](banners.md).
