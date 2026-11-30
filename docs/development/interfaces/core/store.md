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
  `refetchOnFocus` reload when the tab comes back to the foreground (planned
  with STORY-026; the plugin sets the option per query, nothing else listens
  for focus).
- The store does not survive a reload; nothing is kept in the browser. `core`
  has no slice of its own today; auth state is outside the store.
- Other plugins read or change a slice only through the owner's public API
  and only with the owner in `requires` (enforced by ESLint
  `architecture/boundaries`).

## Related

- [Catalog core](../core.md), [connection](connection.md),
  [plugins](plugins.md).
