# Interface: banners

## Purpose

Non-blocking messages that float over the page at the bottom edge of the
window, centered, and push nothing aside. The user can close them,
they can hide themselves, and code can change or close them. When to use one,
how long it stays, and who closes it: rule 1 of the
[core scope](../../architecture/core.md). Owner: `core`, `src/core/banners/`.

## Use

Everything from `src/core` (`index.ts`). `banners` is a plain object, callable
from anywhere; `useBanners()` returns the same object.

```ts
const banner = banners.show({
  severity: "warning",
  message: { key: "connection.lost", params: { count: 1 } },
  dismissible: false,
});
banner.update({ message: { key: "connection.lost", params: { count: 2 } } });
banner.close();
```

| Field of `show` | Meaning |
|---|---|
| `severity` | `error`, `warning`, `info`, `success`; default `info`; colour and icon only |
| `title` | optional |
| `message` | required; line breaks kept |
| `actions` | buttons `{ label, onClick(banner), keepOpen? }` |
| `dismissible` | default `true` (an X); `false` for states |
| `autoHideMs` | hides after this time; omitted: stays |

Texts are a `Text` as for [modals](modals.md).

- An event: short, `autoHideMs: 4000`. A state: `dismissible: false`, closed
  by its owner through the handle when it ends.
- Handle: `update(patch)` changes only the given fields (the timer restarts
  only if `autoHideMs` is in the patch); `close()` may be called repeatedly.
- `clear()` closes all banners; `configure({ maxVisible })` is called once by
  `startApp`. `createBanners()` creates an independent object (tests).

## Behavior

- Banners are filled boxes with a shadow (the colour from the severity). They
  stack one above the other in arrival order, oldest on top, over the page;
  the content does not move when one comes or goes. At most `banners.maxVisible` (default 20) are visible; others wait. The
  timer starts when a banner becomes visible.
- When the user is logged out during work, `startApp` calls `banners.clear()`
  at once; banners requested afterwards stay.
- A button is disabled while its `onClick` runs; afterwards the banner closes
  unless `keepOpen`. If `onClick` throws or rejects, the banner stays and the
  error goes to the unhandled-errors path (action `banner-action`).
- There is no safeguard yet against a state banner whose owner never closes
  it; it is built with the first plugin that needs a state banner.
- Current uses: connection loss (state), logout after connection loss
  (`info`, until closed), "saved" (event, `success`), "please check the
  marked fields" (event, `warning`), unknown feature entries (state,
  closable).
- `BannerHost` stands once in `RootLayout`. Test ids: `coreTestIds.bannerHost`,
  `banner` (with `data-severity`), `bannerTitle`, `bannerMessage`,
  `bannerClose`, `bannerAction(index)`.

## Related

- [Catalog core](../core.md), [modals](modals.md),
  [connection](connection.md).
