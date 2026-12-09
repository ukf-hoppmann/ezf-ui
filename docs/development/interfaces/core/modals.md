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
// own buttons and full height: a view with "Copy" and "Close"
const { action } = await modals.confirmWithBody({
  title, height: "full", maxWidth: "xl",
  initialData: { text },
  body: ({ data }) => <JsonView text={data.text} />,
  actions: [
    { id: "copy", label: "Kopieren", variant: "outlined", side: "start", closes: false,
      onClick: ({ text }) => navigator.clipboard.writeText(text) },
    { id: "close", label: "Schließen", variant: "contained" },
  ],
});
```

| Field | For | Meaning |
|---|---|---|
| `severity` | alert | `error`, `warning`, `info`, `success`; default `info` |
| `title` | all | default: title of the severity; for confirmations "Bestätigung erforderlich" |
| `message` | all | user message, line breaks kept; omitted: no line |
| `details` | alert | list of `{ label, value }` for technical data, collapsed; "copy" only with `navigator.clipboard` |
| `confirmText`, `cancelText` | confirmations | button texts; default "Bestätigen" / "Abbrechen" |
| `actions` | confirmations | list of `ModalAction`, replaces "Cancel" and "Confirm" completely (then `confirmText`/`cancelText` have no effect); at least one button must close |
| `height` | confirmations | `auto` (default) or `full`: full window height minus the MUI margin; the content (`body`) fills the space between title and buttons and scrolls itself |
| `maxWidth` | all | `xs` to `xl`, default `sm` |
| `initialData`, `body` | with body | initial data and content; `body` gets `data`, `setData` (replace), `updateData` (merge) |

`ModalAction` (one button):

| Field | Meaning | Default |
|---|---|---|
| `id` | unique in the list; appears in the result (`action`) and in the test id | required |
| `label` | `Text` | required |
| `variant` | `text`, `outlined`, `contained` | `text` |
| `side` | `start` (left) or `end` (right); inside a side in list order | `end` |
| `closes` | whether the button closes the dialog | `true` |
| `confirmed` | result when it closes | `false` |
| `onClick` | handler, gets the current data of the content (`undefined` for `confirm`); may return a promise | none |

Texts are a `Text`: a finished string (e.g. from the backend) or
`{ key, params? }`, optionally with namespace (`patient:errors.x`, otherwise
`core`), translated when shown.

Results: `alert` → `Promise<void>` when closed; `confirm` → `true` only for
"confirm" (with `actions`: `confirmed` of the closing button);
`confirmWithBody` → `{ confirmed, data, action? }`, `data` is the last state,
also on cancel; `action` is the `id` of the closing button, without `actions`
"confirm" or "cancel", and missing when the body threw.

## Behavior

- One queue for all requests, shown one at a time in arrival order; equal
  notices are not merged. Requests before `ModalHost` is mounted wait.
- Alerts close by button, Escape, and click outside; confirmations only by
  their buttons. There is no closing by code; for that use
  [banners](banners.md).
- A click runs `onClick` first. While a returned promise is open, all buttons
  are disabled; afterwards the dialog closes if `closes` is not `false`. If the
  handler throws or its promise rejects, the dialog stays open, the buttons
  are active again, and the error goes on as an unhandled rejection to the
  central error reporting (the dialog logs nothing).
- An invalid `actions` list (empty, no closing button, duplicate `id`) is
  rejected: the call fails with an `Error`, no dialog appears, and the same
  error goes on as an unhandled rejection, so it is logged once centrally.
- If a body throws while rendering, the request answers `confirmed: false`
  with the last data; the error is logged centrally (`onCaughtError`).
- `ModalHost` is mounted once at the top in `src/app/main.tsx`, outside the
  top `ErrorBoundary`. `createModals()` creates an independent object (tests).
- Test ids: `coreTestIds.modal*` (`core.modal`, `-title`, `-message`, `-body`,
  `-details-toggle`, `-details`, `-details-copy`, `-close`, `-confirm`,
  `-cancel`; own buttons: `coreTestIds.modalAction(id)` → `core.modal-action.<id>`).

## Related

- [Catalog core](../core.md), [banners](banners.md), [errors](errors.md).
