# Umsetzungsplan TASK-020

Grundlage: Ziel, Abschlusskriterien und Notizen von `TASK-020` (Einträge vom
2026-10-19); eine eigene Spec gibt es nicht. Bindende Regeln:
`docs/development/architecture.md` und `architecture/migration.md`
(Regel 3.2: kein Menü-Slot für Plugins in diesem Task, siehe NOTE-009).

Neuer Code liegt in `src/core/menu/`, Änderungen in `src/core/navigation/`,
`src/core/auth/`, `src/core/config/` und `src/app/`. Tests liegen unter
`tests/implementation/` in gespiegelter Struktur (Vitest). Nach jedem Abschnitt
laufen die betroffenen Tests, am Ende `npm test`, `npm run lint` und
`npm run build`. Es kommt kein neues Paket dazu.

## Festgelegte Schnittstellen

- **Menü-Eintrag** (`src/core/menu/types.ts`, über `src/core/index.ts` exportiert):
  ```ts
  interface MenuEntry {
  	owner: string;        // "core"; später die Plugin-Id
  	name: string;         // kebab-case, eindeutig je Besitzer
  	title: string;        // Übersetzungsschlüssel im Namensraum des Besitzers
  	icon?: ComponentType;
  	onSelect: () => void; // das Menü schließt sich danach
  }
  ```
- **Backend-Version** (`src/core/menu/backendVersion.ts`):
  `createBackendVersion({ url, fetch? }): BackendVersion` mit
  `get(): Promise<string | undefined>`. `GET <url>/version` mit Cookies, die
  Antwort als Text (getrimmt). Ein Erfolg wird bis zum Neuladen gemerkt, ein
  Fehler (kein 2xx, leerer Text, keine Antwort) ergibt `undefined` ohne Dialog
  und wird nicht gemerkt. Gleichzeitige Aufrufe teilen sich eine Anfrage.
- **Menü-Infos** (`src/core/menu/MenuInfoContext.ts`, `MenuInfoProvider`):
  `MenuInfo = { frontendVersion?: string; backendVersion?: BackendVersion;
  links: AppLinks }` mit `AppLinks = { superset?: string }`. Ohne Provider gilt
  `{ links: {} }`.
- **`AppMenu({ entries })`** (`src/core/menu/AppMenu.tsx`): Der DNA-Ball ist ein
  `IconButton` (`core.app-menu-button`, `aria-label` = `menu.open`, Avatar mit
  `alt` = `app.title`). Er öffnet ein flaches `Menu` (`core.app-menu`). Darin
  stehen zuerst die `entries` (je `core.menu-item.<owner>.<name>`), dann eine
  Trennlinie, dann die nicht klickbare Versionszeile (`core.menu-version`):
  `menu.version` mit `{{frontend}}` und `{{backend}}`. Fehlende Werte stehen
  als `menu.unknown`, solange die Abfrage läuft als `…`. Die Backend-Version
  wird bei jedem Öffnen über `get()` geholt (der Cache liegt in
  `BackendVersion`).
- **Test-Ids** (`src/core/testIds.ts`): neu `appMenuButton`, `appMenu`,
  `menuVersion` und `menuItem(owner, name)` → `core.menu-item.<owner>.<name>`.
  `logoutButton` entfällt.
- **`RootLayout({ tabs, menuEntries, children })`**: `AppMenu` mit
  `menuEntries` (Standard `[]`) steht an der Stelle von `AppLogo`. Die
  Eigenschaft `actions` entfällt, `AppLogo.tsx` wird gelöscht.
- **`useAuthMenuEntries()`** (`src/core/auth/`, braucht `AuthProvider`):
  `authenticated` → `[logout]`, `unauthenticated` → `[login]`, `unknown` → `[]`.
  Die Namen sind `login` und `logout`, die Titel `auth.login` und `auth.logout`.
- **Superset-Eintrag** (`core.menu-item.core.superset`, Titel `menu.superset`):
  Nur `AppFrame` baut ihn, und nur wenn `links.superset` gesetzt ist; er
  öffnet `window.open(url, "_blank", "noopener,noreferrer")`.
- **App-Config:** ein optionaler Abschnitt `links` mit
  `superset?: string` (Muster `^https?://`), in Schema, `AppConfig` und
  Prüfung. Ohne Abschnitt gibt es keinen Eintrag. Die Links liest nur
  `startApp` aus der Config (lose Verdrahtung, die Quelle kann später das
  Backend sein).
- **`StartResult`:** Alle Varianten tragen `menu?: { backendVersion:
  BackendVersion; links: AppLinks }`. Das fehlt nur, wenn die Config nicht
  geladen werden konnte. `stopped` trägt zusätzlich `auth?: Auth`, wenn die
  Anmeldung schon eingerichtet war.
- **Frontend-Version:** `src/app/appVersion.ts` exportiert
  `appVersion`, gelesen über `import { version } from "../../package.json"`
  (`resolveJsonModule` ist an; Vite übernimmt nur das eine Feld).
- **`StartedView`** legt `MenuInfoProvider` um alle Zustände
  (`frontendVersion` = `appVersion`, dazu `menu` aus dem Ergebnis):
  - noch kein Ergebnis → `RootLayout` ohne Einträge (nur die Version),
  - `stopped` ohne `auth` → ebenso,
  - `stopped` mit `auth` → `AuthProvider` und `RootLayout` mit
    `useAuthMenuEntries()`,
  - `login` und `app` → wie bisher.
- **Neue Texte** in `core` (de, en, fr): `menu.open`, `menu.version`,
  `menu.unknown`, `menu.superset`.

## Abschnitte (TF = Test zuerst)

| § | Ziel | In einfachen Worten | Berührt | Test |
|---|---|---|---|---|
| 1 | `createBackendVersion` | Die App kann die Version des Backends abfragen, auch ohne Anmeldung. | neu `core/menu/backendVersion.ts`, `core/index.ts`; neu `tests/…/unit/core/menu/backendVersion.test.ts` | TF: Adresse `<url>/version` mit `credentials: "include"`; Text getrimmt; Erfolg gemerkt (ein Aufruf bei zwei `get`); Fehler, 500, leerer Text und abgelehnter `fetch` → `undefined` und erneuter Versuch beim nächsten `get`; gleichzeitige `get` teilen eine Anfrage |
| 2 | `AppMenu`, `MenuEntry`, `MenuInfoProvider`, Texte, Test-Ids | Das Menü hinter dem DNA-Ball, zunächst für sich allein. | neu `core/menu/{types.ts,MenuInfoContext.ts,AppMenu.tsx}`, `core/testIds.ts`, `core/index.ts`, `core/i18n/locales/{de,en,fr}.json`; neu `tests/…/unit/core/menu/AppMenu.test.tsx` | TF: Knopf mit Beschriftung öffnet das Menü; Einträge in Reihenfolge mit `core.menu-item.<owner>.<name>` und übersetztem Titel; Klick ruft `onSelect` und schließt; Versionszeile mit beiden Versionen, „unbekannt“ ohne Provider oder bei `undefined`, `…` während der Abfrage; zweites Öffnen fragt erneut über `get()` |
| 3 | `RootLayout` nutzt `AppMenu` statt `AppLogo` und bekommt `menuEntries`; `actions` bleibt bis §4. | Das Logo in der Leiste wird zum Menü-Knopf. | `core/navigation/RootLayout.tsx`, `AppLogo.tsx` (gelöscht), `RootLayout.test.tsx` | TF für die neue Aussage: `menuEntries` erscheinen im Menü hinter `core.app-menu-button`; die übrigen Aussagen von `RootLayout.test.tsx` bleiben unverändert grün |
| 4 | `useAuthMenuEntries`; `LoginPage` und `AppFrame` nutzen ihn; `AppFrame` baut den Superset-Eintrag; Abmelden-Knopf und `actions` verschwinden. | Anmelden, Abmelden und Superset stehen im Menü statt in der Leiste. | neu `core/auth/useAuthMenuEntries.ts`, `core/auth/LoginPage.tsx`, `core/navigation/{AppFrame,RootLayout}.tsx`, `core/testIds.ts` (`logoutButton` weg); neu `useAuthMenuEntries.test.tsx`; `AppFrame.test.tsx`, `LoginPage.test.tsx`, `RootLayout.test.tsx` (Aussage zu `actions` entfällt) | TF für den Hook (je Zustand die richtigen Einträge, Auswahl ruft `login`/`logout`). `AppFrame.test.tsx`: Abmelden wird über das Menü statt über `core.logout-button` geprüft; neu: Superset-Eintrag mit `links.superset` da und öffnet die Adresse, ohne nicht da. `LoginPage.test.tsx`: neu „Anmelden“ im Menü; der Knopf in der Seitenmitte bleibt. |
| 5 | Abschnitt `links` in der App-Config | Die Superset-Adresse kann in `config.json` stehen. | `core/config/appConfig.schema.json`, `types.ts`, `validateAppConfig.ts`; Tests unter `tests/…/unit/core/config/` | TF: `links.superset` mit http(s)-Adresse gültig; ohne `links` gültig; anderer Wert, unbekanntes Feld → Config ungültig |
| 6 | `startApp` liefert `menu` (und bei `stopped` ggf. `auth`); `appVersion`; `StartedView` legt `MenuInfoProvider` um alle Zustände. | Das Menü bekommt Versionen und Links, in jedem Start-Zustand. | `src/app/startApp.ts`, neu `src/app/appVersion.ts`, `src/app/StartedView.tsx`; `startApp.test.tsx`, `pluginStartup.test.tsx`, Test von `StartedView` | TF: `appVersion` = Version aus `package.json`; Config ungültig → Menü nur mit Version, kein Anmelden; Login → Anmelden und Version, Backend-Version über `/version`; angemeldet → Abmelden, Superset (mit `links`), Version; gestoppt nach der Anmeldung (ungültige Plugin-Auswahl) → Abmelden und Version |
| 7 | Integration und Doku | Alles prüfen, Doku nachziehen. | `docs/techdocs/architecture.md` (App-Leiste, Menü), `interfaces.md` (`MenuEntry`, `RootLayout`, `StartResult`, `/version`), `configuration.md` (`links.superset`) | `npm test`, `npm run lint`, `npm run build`; im Browser: Menü im gestoppten Zustand (nur Version, Backend „unbekannt“) |

Stopp und fragen, wenn:

- §1: `/version` eine Anmeldung verlangt oder kein reiner Text ist.
- §2: das Menü einen Router, die Registry oder den `AuthProvider` braucht.
- §3, §4: ein bestehender Test über die genannten Aussagen hinaus geändert
  werden müsste.
- §4: Superset eine Seite der App statt eines externen Links sein soll.
- §6: der Import aus `package.json` mehr als die Version in das Bundle bringt
  oder Lint bzw. Build ihn ablehnen.
- §7: Doku und Code sich nicht decken.

Dimensions: Laden/Zustand §1, §6 (Version, Start-Zustände); Oberfläche §2–§4;
Konfiguration §5; Schnittstellen §1 (`/version`), §2 (`MenuEntry`), §6
(`StartResult`); Fehlerbehandlung §1 (Version „unbekannt“ ohne Dialog); Tests
je Abschnitt; Doku §7. Nicht berührt: Persistenz, Sicherheit (Superset öffnet
mit `noopener`), Migration.
