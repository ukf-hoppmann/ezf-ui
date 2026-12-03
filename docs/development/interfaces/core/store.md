# Interface: store

## Purpose

One global Redux store, built once per start from the slices and APIs of the
active plugins. Every slice lies under its owner's id (rule 5.1 of
`../../architecture.md`). Owner: `core`, `src/core/store/`.

## Use

- A plugin names its slice in the definition (`reducer: slice.reducer`, at
  most one) and its API (`api`, see [connection](connection.md)).
- It writes selectors from the whole state (`state["<own-id>"]`) and exports
  selectors, hooks, and actions others may use from its `index.ts`.
- Components: `useAppSelector(selector)`, `useAppDispatch()` from `src/core`.
- Only `src/app`: `createAppStore({ registry, connection, coreSlices?,
  coreApis? })`, `StoreProvider store={…}`; types `AppState`, `AppStore`.

Example: `selectExampleCount` and `exampleCountUp` in
`src/plugins/example/state/`.

## Behavior

- The name of the slice inside the plugin does not matter; the key is the
  plugin id. API caches lie under `<id>.api`.
- Inactive, blocked, and failed plugins have no slice and no cache. The shape
  of the store does not change after the start.
- A `reducer` that is not a function makes the plugin `failed`; a reducer
  that throws for the initial state stops the start.
- `createAppStore` calls RTK Query `setupListeners`, so queries with
  `refetchOnFocus` reload when the tab comes back to the foreground. The
  plugin switches it on per query (hook option `useXQuery(arg, {
  refetchOnFocus: true })`, or `subscriptionOptions` of `initiate`); nothing
  is switched on globally, so queries without the option behave as before.
  Planning a query for data the backend owns, which users may show in
  several tabs, includes the question whether it should reload on return; the
  plan proposes it to the owner. Nothing else listens for focus. Only the newest store listens (one store is
  built per start).
- The store does not survive a reload; nothing is kept in the browser. `core`
  has no slice of its own today; auth state is outside the store.
- Other plugins read or change a slice only through the owner's public API
  and only with the owner in `requires` (enforced by ESLint
  `architecture/boundaries`).

## Related

- [Catalog core](../core.md), [connection](connection.md),
  [plugins](plugins.md).
