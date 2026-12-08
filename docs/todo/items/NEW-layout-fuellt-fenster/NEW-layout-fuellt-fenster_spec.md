# NEW-layout-fuellt-fenster — Spec

Stand: 2026-12-08. Entscheidungen: Notizen des Items.

## 1. Ziel

Die Layouts legen fest, wie viel Platz ein Bereich hat. Inhalte (Seiten,
Tabellen, Panels) übernehmen die Größe ihres Elternbereichs. Niemand außer
den Layouts misst das Fenster.

## 2. Vertrag der Layouts

```
RootLayout        height 100dvh, Flex-Spalte
├ AppBar          eigene Höhe
├ main            flex 1, minHeight 0, Flex-Spalte
│  └ SubLayout    flex 1, minHeight 0, Flex-Spalte
│     ├ Header    eigene Höhe (flexShrink 0), nur wenn `layout.header`
│     └ Zeile     flex 1, minHeight 0, Flex-Zeile
│        ├ Sidebar   feste Breite, Höhe der Zeile, scrollt bei langer Liste in sich
│        └ Inhalt    flex 1, minWidth 0, minHeight 0, Flex-Spalte, overflow auto
└ BannerHost      fixed am unteren Rand, nimmt keinen Platz (unverändert)
```

- Das Fenster scrollt nie. Was nicht passt, scrollt im Inhaltsbereich
  (`overflow: auto`) oder in der Sidebar.
- Der Inhaltsbereich ist selbst eine Flex-Spalte, damit eine Seite mit
  `flex: 1` füllen oder normal fließen kann. Seiten, die nur fließen
  (Text, Formulare), ändern sich nicht; ist ihr Inhalt höher, scrollt der
  Inhaltsbereich.
- `minHeight: 0` (und `minWidth: 0`) steht an jedem Flex-Kind, das schrumpfen
  muss; sonst wächst es über den Rand.
- Regel für Kinder: füllen mit `flex: 1` (im Flex-Elternbereich) oder
  `height: 100%` (wenn die Kette durchgehend definit ist); begrenzen mit
  `maxHeight: 100%`; eigene Mindesthöhe nur als `minHeight`.

## 3. Betroffene Stellen (Prüfung aller Layouts und Seiten)

### Core

| Stelle | Heute | Änderung |
| --- | --- | --- |
| `core/navigation/RootLayout.tsx` | `minHeight: 100vh`, `main` wächst mit | `height: 100dvh`, `main` mit `minHeight: 0`; Login und Stopp-Zustand (Kinder direkt im `main`) bleiben zentriert, `overflow: auto` im `main` als Auffang |
| `core/navigation/SubLayout.tsx` | Header, Zeile und Inhalt sind Blöcke ohne Höhe | Flex-Kette nach Abschnitt 2, auch der Zweig ohne Sidebar und ohne Header |
| `core/navigation/Sidebar.tsx` | misst mit `useViewportMaxHeight(0)` | Höhe der Zeile (`alignSelf: stretch`), `overflowY: auto`; Hook entfällt |
| `core/navigation/SidebarHost.tsx`, `AppFrame.tsx` | reichen nur durch | keine Änderung; prüfen, dass `PluginErrorNotice`/`UnsavedChangesGuard` (rendern nichts im Fluss) die Kette nicht stören |
| `core/auth/LoginPage.tsx` | `flexGrow: 1`, zentriert | keine Änderung nötig; im Browser prüfen |
| `core/banners/BannerHost.tsx` | `position: fixed` | keine Änderung |

### Shared

| Stelle | Heute | Änderung |
| --- | --- | --- |
| `shared/table/Table.tsx` | `height = "80vh"` | Standard: füllt den Elternbereich (`height: 100%`, `minHeight: 240`); `height` bleibt als Ausnahme |
| `shared/layout/useViewportMaxHeight.ts` (+ Export, Test) | misst Fenster | entfällt, sobald Sidebar und `ProcessView` umgestellt sind |

### Plugins

| Stelle | Heute | Änderung |
| --- | --- | --- |
| `patient/pages/PatientsPage.tsx` | Wrapper `p: 2`, Zeile Tabelle / Formular ohne Höhe | Wrapper füllt (`flex: 1`, `minHeight: 0`, `boxSizing`), Zeile `height: 100%`; Tabellenspalte und Formularspalte `minHeight: 0`, Formularspalte `overflow: auto`; schmal (`xs`, untereinander): Tabelle mit eigener Mindesthöhe, Seite scrollt |
| `patient/PatientTable.tsx` | gibt nur `DataTable` zurück | keine Änderung (Tabelle füllt den Elternbereich) |
| `process-manager/pages/ProcessOverviewPage.tsx` | Wrapper `p: 2`, Tabelle mit `80vh` | Wrapper füllt; Hinweise (`Notice`, `LoadingState`) bleiben oben; `OverviewTable` füllt |
| `process-manager/pages/ProcessesPage.tsx` | Wrapper `p: 2`, Inhalt fließt | Wrapper füllt; `ProcessListColumn` (Leer-Zustände) scrollt in sich |
| `process-manager/tree/ProcessView.tsx` | zwei `useViewportMaxHeight`, `alignItems: flex-start` | Zeile `height: 100%`, `alignItems: stretch`; Papers `minHeight: 0`, `overflow: auto`; beide Hooks entfallen |
| `process-builder/pages/EditorPage.tsx` | `useFillViewportHeight` mit Mindesthöhe 780 | `height: 100%` bei `minHeight: 780`; Hook (`editor/useFillViewportHeight.ts`) entfällt; Spalten scrollen weiter in sich |
| `molecular-data/pages/FilterPage.tsx` | fließt | keine Änderung; die Ergebnistabelle (`STORY-025`) nutzt später das Füllmuster |
| `layout-plain`, `layout-header`, `layout-sidebar`, `layout-header-sidebar`, `example`, `example-addon` | reine Textseiten, fließen | keine Änderung; dienen als Kontrolle: Header und Sidebar stehen fest, nur der Inhalt scrollt |

## 4. Tests und Doku

- Layout-Eigenschaften prüft jsdom nicht; Prüfung im echten Browser
  (Playwright, Screenshots: breites und schmales Fenster, niedriges Fenster,
  Hell und Dunkel, mit Banner, mit und ohne Header und Sidebar, mit
  geöffnetem Formular neben der Patiententabelle).
- Unit-Tests: Struktur und Test-IDs von `RootLayout` und `SubLayout`
  bleiben; Test von `useViewportMaxHeight` entfällt mit dem Hook; Tests des
  Editors, der Prozessansicht und der Tabellen laufen unverändert.
- Docs (nach `harness-interfaces` und `harness-techdocs`):
  `docs/development/interfaces/shared/layout.md`, `.../shared/table.md`,
  `.../shared.md`, `.../plugins/process-builder/editor.md`,
  `docs/development/architecture/shared.md`, `docs/techdocs/interfaces.md`
  (Tabelle: Standardhöhe) und eine Beschreibung des Layout-Vertrags (wer
  die Größe vorgibt, wie Kinder füllen oder begrenzen).

## 5. Nicht Teil dieses Items

- Neue Funktionen der Seiten; nur die Größenregelung ändert sich.
- Die Ergebnistabelle von `STORY-025` (nutzt später das Muster).
