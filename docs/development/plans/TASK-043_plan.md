# Umsetzungsplan TASK-043

Grundlage: Ziel, Abschlusskriterien und Notizen von `TASK-043` (Einträge vom
2026-10-16: „Gemeinsames RootLayout statt nur gemeinsamer Leiste“ und „RootLayout
gilt für alle drei Start-Zustände“); eine eigene Spec gibt es nicht. Bindende
Regeln: `docs/development/architecture.md` und `architecture/migration.md`.

Neuer Code liegt in `src/core/navigation/` und `src/app/`; Tests unter
`tests/implementation/` in gespiegelter Struktur (Vitest). Nach jedem Abschnitt
laufen die betroffenen Tests, am Ende `npm test`, `npm run lint` und
`npm run build`.

## Festgelegte Schnittstellen

- `RootLayout` in `src/core/navigation/RootLayout.tsx`, aus `src/core/index.ts`
  exportiert (`src/app` braucht es). Eigenschaften: `tabs?: ReactNode`,
  `actions?: ReactNode`, `children?: ReactNode`. Aufbau:
  - äußerer Behälter `core.root-layout` (Spalte, mindestens Bildschirmhöhe),
  - darin die App-Leiste `core.app-bar` (`AppBar` mit `Toolbar`): `AppLogo`,
    `tabs`, Abstandshalter, `AppBarControls`, `actions`,
  - darunter der Inhaltsbereich `core.main` (`main`, Beschriftung
    `layout.main`, füllt den Rest) mit `children`.
  `RootLayout` braucht weder Router noch Plugin-Registry noch `AuthProvider`.
- `AppFrame({ tabs })` baut die `Tabs` (Router-Links, `useLocation`) und den
  Abmelden-Knopf und reicht sie als `tabs` und `actions` herein; als `children`
  stehen `<Outlet />` und `PluginErrorNotice`.
- `LoginPage` reicht als `children` einen Behälter `core.login-page` herein, der
  Satz und Anmelden-Button zentriert.
- `StartedView({ started })` in `src/app/StartedView.tsx` rendert das Ergebnis
  von `startApp`: `stopped` → `RootLayout` ohne Inhalt; `login` →
  `AuthProvider` und `LoginPage`; `app` → `AuthProvider`,
  `PluginRegistryProvider`, `StoreProvider`, `AppRouter`. `I18nextProvider`,
  `ThemeProvider`, `ModalHost` und `ErrorBoundary` bleiben in `main.tsx`.
- Test-IDs bleiben, keine neuen. `core.root-layout` bedeutet künftig „ein Layout
  ist da“ und nicht mehr „die App ist da“; ob die App da ist, zeigt
  `core.tab-bar`.
- Der Banner-Host (`TASK-042`) und das Avatar-Menü (`TASK-020`) kommen später
  in `RootLayout`; dieser Task baut sie nicht.

## Abschnitte (TF = Test zuerst)

| § | Ziel | In einfachen Worten | Berührt | Test |
|---|---|---|---|---|
| 1 | Drei Aussagen „`core.root-layout` fehlt“ im Login-Fall werden zu „`core.tab-bar` fehlt“. | Die Tests fragen künftig, ob die Tabs fehlen, nicht, ob das Layout fehlt. | `startApp.test.tsx` (Login ohne Router), `createAppRouter.auth.test.tsx` (Login-Seite je Pfad, Login nach 401/407) | kein TF; laufen vor und nach der Änderung grün |
| 2 | `RootLayout` neu. | Das gemeinsame Gerüst aus Leiste und Inhaltsbereich. | neu `core/navigation/RootLayout.tsx`, `core/index.ts`, neu `tests/implementation/unit/core/navigation/RootLayout.test.tsx` | TF: Test-IDs `root-layout`, `app-bar`, `main`; Reihenfolge Logo, `tabs`, Schalter, `actions`; `children` im `core.main`; ohne `tabs` und `actions` nur Logo und Schalter; Sprachwechsel ohne Router, Registry und `AuthProvider` |
| 3 | `AppFrame` nutzt `RootLayout`. | Die angemeldete App nutzt das gemeinsame Gerüst. | `core/navigation/AppFrame.tsx` | Umbau, kein neuer Test: `AppFrame.test.tsx`, `createAppRouter*.test.tsx` und `layoutVariants.test.tsx` laufen unverändert grün |
| 4 | `LoginPage` nutzt `RootLayout`. | Die Anmeldeseite nutzt dasselbe Gerüst. | `core/auth/LoginPage.tsx` | Umbau, kein neuer Test: `LoginPage.test.tsx` und `AuthGuard.test.tsx` laufen unverändert grün |
| 5 | `StartedView` rendert die drei Zustände; `main.tsx` und die zwei Test-Helfer nutzen sie. | Auch bei einem Start-Fehler bleibt die Kopfleiste stehen. | neu `src/app/StartedView.tsx`, `src/app/main.tsx`, `startApp.test.tsx` (`show`), `pluginStartup.test.tsx` (`start`) | TF: `stopped` zeigt `core.root-layout` ohne `core.tab-bar` (die Aussage in `pluginStartup.test.tsx` wird zu „Layout da, Tabs fehlen“); `login` zeigt Layout und `core.login-page`; `app` zeigt Layout und `core.tab-bar` |
| 6 | Integration und Doku. | Alles prüfen, Doku nachziehen. | `docs/techdocs/architecture.md`, `docs/techdocs/interfaces.md` (u. a. „bleibt nur `ModalHost` sichtbar“, Abschnitte Anmeldung, App-Leiste, Schalter, Startablauf) | `npm test`, `npm run lint`, `npm run build` |

Stopp und fragen, wenn:

- §2: `RootLayout` einen Router, die Registry oder den `AuthProvider` braucht.
- §3, §4: ein bestehender Test über die in §1 genannten Aussagen hinaus geändert
  werden müsste.
- §5: sich `main.tsx` nicht ohne Änderung der Provider-Reihenfolge auf
  `StartedView` umstellen lässt.
- §6: Doku und Code sich nicht decken.

Dimensions: Oberfläche §2–§5; Zustand/Laden §5 (drei Start-Zustände); Tests §1,
§2, §5 (neu oder angepasst), §3 und §4 (unverändert); Doku §6; nicht berührt:
Persistenz, Konfiguration, Sicherheit, Fehlerbehandlung, Migration.

## Arbeitsweise

- Stärke: `medium`.
- Die Notizen von `TASK-043` entscheiden; ergibt sich beim Bauen etwas, das sie
  nicht regeln, wird nicht geraten: fragen und als offenen Punkt notieren.
- Keine neuen Abhängigkeiten (Regel 9); `src_old` bleibt unverändert (Regel 0).
- Sichtbar ändert sich nichts, außer dass die Kopfleiste auch beim gestoppten
  Start da ist und der Inhaltsbereich der Login-Seite `core.main` und die
  Beschriftung „Hauptinhalt“ bekommt.
- Der Zustand „abgemeldet“ und „gestoppt“ lässt sich im Browser nur mit einem
  Backend prüfen, das den jeweiligen Fall liefert; die Tests decken beide ab.
