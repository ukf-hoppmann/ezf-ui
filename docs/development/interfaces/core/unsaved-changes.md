# Interface: unsaved changes

## Purpose

Leaving a view must not silently discard unsaved input. A page reports that
it has unsaved changes; `core` then holds a change of the path (tab, sidebar
entry, typed address) until the user answers "discard changes?", and warns on
reload or closing the tab. It knows no domain data. Owner: `core`,
`src/core/unsavedChanges/`, `src/core/navigation/UnsavedChangesGuard.tsx`,
`src/core/navigation/useNavigateUnguarded.ts`.

## Use

Everything from `src/core` (`index.ts`). In a component of the page:

```ts
useUnsavedChanges(isDirty, { message: { key: "my-plugin:form.discard.message" } });
useUnsavedChanges(isDirty, { message: …, scope: "query" });
```

- While `isDirty` is true, the report holds. It ends when `isDirty` becomes
  false or the component unmounts; no manual unregistering.
- `message` is optional, a `Text` translated when shown; changes are taken
  over.
- `scope`: `"path"` (default) holds only changes of the path. `"query"` also
  holds changes of only the query (another patient through the patient
  field, view parameters, back button within the page). Changes of only the
  hash are never held.
- Intended own navigation (after saving, after an own question):
  `useNavigateUnguarded()` returns a function like `useNavigate` that skips
  the guard for exactly that one navigation; the report stays for later
  changes. Setting `isDirty` to false first does not work, it takes effect
  only after the next render.
- `unsavedChanges` is the central register (`report`, `hasChanges`,
  `holdsQuery`, `bypassOnce`, `isBypassed`, `subscribe`, `getSnapshot`);
  `createUnsavedChanges()` creates an independent one (tests).

## Behavior

- `UnsavedChangesGuard` stands once in `AppFrame` (it uses the router's
  `useBlocker`; React Router allows only one active blocker, so no other code
  may use `useBlocker`).
- Several reports give one question listing all their texts (equal texts
  once); without texts the general `core:unsavedChanges.message`. "Discard"
  continues; "keep editing" leaves address and input unchanged.
- Reload and closing the tab: the guard calls `preventDefault` on
  `beforeunload` while a report holds; the browser asks with its own dialog.
- Not covered: being logged out during work (401/407 or local logout after a
  connection loss) replaces the page without asking (`TASK-109`).
- Test ids: none of its own; the dialog carries `coreTestIds.modal*`.

## Related

- [Catalog core](../core.md), [navigation](navigation.md), [modals](modals.md).
