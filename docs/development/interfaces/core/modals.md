# Interface: modals

## Purpose

Notices, confirmations, and dialogs with own content, in one queue. Dialogs
are the error display but know nothing of logging. When a dialog and when a
banner: rule 1 of the [core scope](../../architecture/core.md). Owner:
`core`, `src/core/modals/`.

## Use

Everything from `src/core` (`index.ts`). `modals` is a plain object, callable
from anywhere, also outside React; `useModals()` returns the same object.

```ts
await modals.alert({ severity: "warning", title, message, details });
const ok: boolean = await modals.confirm({ title, message, confirmText, cancelText });
const { confirmed, data } = await modals.confirmWithBody({
  title, message, maxWidth: "md",
  initialData: { selectedForm: "" },
  body: ({ data, setData, updateData }) => <FormSelect … />,
});
```

| Field | For | Meaning |
|---|---|---|
| `severity` | alert | `error`, `warning`, `info`, `success`; default `info` |
| `title` | all | default: title of the severity; for confirmations "Bestätigung erforderlich" |
| `message` | all | user message, line breaks kept; omitted: no line |
| `details` | alert | list of `{ label, value }` for technical data, collapsed; "copy" only with `navigator.clipboard` |
| `confirmText`, `cancelText` | confirmations | button texts; default "Bestätigen" / "Abbrechen" |
| `maxWidth` | all | `xs` to `xl`, default `sm` |
| `initialData`, `body` | with body | initial data and content; `body` gets `data`, `setData` (replace), `updateData` (merge) |

Texts are a `Text`: a finished string (e.g. from the backend) or
`{ key, params? }`, optionally with namespace (`patient:errors.x`, otherwise
`core`), translated when shown.

Results: `alert` → `Promise<void>` when closed; `confirm` → `true` only for
"confirm"; `confirmWithBody` → `{ confirmed, data }`, `data` is the last state,
also on cancel.

## Behavior

- One queue for all requests, shown one at a time in arrival order; equal
  notices are not merged. Requests before `ModalHost` is mounted wait.
- Alerts close by button, Escape, and click outside; confirmations only by
  their buttons. There is no closing by code; for that use
  [banners](banners.md).
- If a body throws while rendering, the request answers `confirmed: false`
  with the last data; the error is logged centrally (`onCaughtError`).
- `ModalHost` is mounted once at the top in `src/app/main.tsx`, outside the
  top `ErrorBoundary`. `createModals()` creates an independent object (tests).
- Test ids: `coreTestIds.modal*` (`core.modal`, `-title`, `-message`, `-body`,
  `-details-toggle`, `-details`, `-details-copy`, `-close`, `-confirm`,
  `-cancel`).

## Related

- [Catalog core](../core.md), [banners](banners.md), [errors](errors.md).
