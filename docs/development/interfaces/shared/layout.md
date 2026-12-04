# Interface: viewport height

## Purpose

Limits an element to the room between its top edge and the lower edge of the
window, so that a long content scrolls inside the element and the page does
not grow. Owner: `shared`, `src/shared/layout/`.

## Use

From `src/shared` (`index.ts`):

```tsx
const [attach, maxHeight] = useViewportMaxHeight(gap);
<Paper ref={attach} style={{ maxHeight }} sx={{ overflowY: "auto" }} />
```

| Part | Meaning |
|---|---|
| `gap` | distance in pixels kept free below the element; default 16, `0` reaches the lower edge |
| `attach` | goes into the `ref` of the element that is measured |
| `maxHeight` | pixels, or `undefined` until the element is attached; use it as `maxHeight` (or `height`) and set `overflow-y: auto` |

## Behavior

- The top edge is taken from the top of the document, so scrolling the page
  does not change the result.
- Measured again when the window changes size or the layout above the element
  changes (a banner, a header that wraps), through `ResizeObserver` on `body`.
- The result is at least 240 pixels, so a small window scrolls the page
  instead of squeezing the element.
- Used by the navigation sidebar of `core` and by the process panels of
  `process-manager`.

## Related

- [Catalog shared](../shared.md), scope [shared](../../architecture/shared.md).
