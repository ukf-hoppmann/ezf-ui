# Interface: navigation

## Purpose

Tabs, sidebars, page header, URLs, and links between views. Plugins
contribute views through slots; `core` builds the router and draws tabs,
sidebar, header area, and app bar. Rules: rule 2 of the
[plugins scope](../../architecture/plugins.md). Owner: `core`,
`src/core/navigation/`, `src/core/menu/`.

## Use

Everything from `src/core` (`index.ts`).

### Contributions

In the plugin definition (`contributions`, see [plugins](plugins.md)):

```ts
contributions: [
  { slot: "core.main", name: "overview", title: "tab.overview", icon: ViewListIcon,
    page: () => import("./pages/OverviewPage"), layout: { header: true } },
  { slot: "core.main", name: "hub", title: "tab.hub", icon: HubIcon, layout: { sidebar: true } },
  { slot: "example.hub", name: "panel", title: "entry.panel", icon: PanelIcon,
    page: () => import("./pages/PanelPage") },
]
```

| Field | Required | Meaning |
|---|---|---|
| `slot` | yes | `"core.main"` for a tab, `<host-id>.<host-name>` for an entry of that tab's sidebar |
| `name` | yes | kebab-case, unique per owner and slot; part of URL and test id |
| `title` | yes | i18n key in the owner's namespace |
| `icon` | yes | icon component |
| `page` | yes, except `layout.sidebar: true` | lazy import, default export is the page |
| `layout` | only `core.main` | `{ header?, sidebar? }`, default `false` |
| `feature` | no | feature of the own plugin the contribution belongs to |

- `core` contributes the tab `core/overview` ("Übersicht", header and
  sidebar; `src/app/coreContributions.ts`). Every plugin may hang entries into
  its slot `core.overview`.
- A sidebar entry needs the host in `requires` (not for a host of `core`).
  Order of tabs and entries and the start view come from `navigation` in
  `plugins.json`. Without it, the tabs of `core` come first, then those of
  the plugins by id; in a sidebar the host's own entries come first.
- Invalid contributions make the plugin `failed` (`definition-invalid`,
  `contribution-invalid`).

### Paths, links, header

- `viewPath(ownerId, name, host?)`: path to a view, `/<owner>/<name>` or
  `/<host-id>/<host-name>/<owner>/<name>`. Paths are never built by hand.
- `useViewLink()` → `link(target?, context?, view?)`: a link to `target`
  (`{ ownerId, name, host? }`, default: the current view) that carries the
  context parameters of the current address. Without `view` it has no view
  parameters (those of the current address are dropped).
  `context` sets (`{ piz: "7" }`) or removes (`{ piz: undefined }`) context
  parameters; only their owner does so. An undeclared name throws.
  `view` (`ViewParameters`, `{ edit: "1" }`) sets view parameters of the
  target page; they come after the context parameters. A name that is a
  context parameter of an active plugin throws.
- Navigate with `useNavigate` of `react-router` to a link from `useViewLink`;
  the unsaved-changes guard applies. For an intended navigation past it:
  `useNavigateUnguarded` ([unsaved changes](unsaved-changes.md)).
- `usePageHeader(content)`: the shown page fills the header area of its main
  route (`layout.header: true`); the content holds while the page is shown.
  With `header: false` nothing is shown and a warning is logged in
  development.

### Query parameters

| Kind | Example | Owner | On a change of view |
|---|---|---|---|
| context parameter | `piz` | one plugin, declared in `contextParameters` | carried over by `core` |
| view parameter | `form`, filters | the page that reads it | dropped |

Names are kebab-case without plugin prefix. A name of `core` (`lng`) or a
name declared by two active plugins makes the plugins `failed`.

## Behavior

- `/` redirects to the start view; a tab with a sidebar redirects to its
  first entry; an empty sidebar keeps the tab and shows a notice; a dead
  entry shows a notice in the content area only.
- Every page is loaded lazily inside its own `ErrorBoundary` with the
  owner's origin ([errors](errors.md)); a failed page replaces only the
  content area.
- Unknown or unavailable views show "Diese Seite gibt es nicht." or "Diese
  Ansicht ist derzeit nicht verfügbar." with a button to the start page.
- `RootLayout` (app bar with logo/app menu, tabs, language and colour scheme
  switches, banners, content) is used in every start state. It is exactly as
  high as the window (`100dvh`) and does not scroll.
- Room of a page ([rule 8 of the core scope](../../architecture/core.md)):
  `SubLayout` gives header and sidebar their own size and the content area
  (`coreTestIds.content`) the rest; the sidebar is as high as its row and
  scrolls inside. The content area is a flex column that scrolls inside
  (`overflow: auto`). A page fills it with `sx={{ flex: 1, minHeight: 0 }}`
  (and passes the room on to its children the same way) or simply flows;
  a table needs nothing, it fills its parent. Nobody measures the window. The app menu
  (`AppMenu`) has only entries of `core` today; plugin entries come with the
  first plugin that needs one.
- Test ids: `coreTestIds.navTab(ownerId, name)`,
  `sidebarItem(slot, ownerId, name)`, `menuItem(ownerId, name)`; fixed ids
  `tabBar`, `pageHeader`, `content`, `loading`, `noViews`, `noEntries`,
  `notFound`, `unavailable`, `homeButton`, `sidebar`, `appMenuButton`,
  `appMenu`, `menuVersion`, `languageSelect`, `colorSchemeButton`.

## Related

- [Catalog core](../core.md), [plugins](plugins.md),
  [unsaved changes](unsaved-changes.md).
