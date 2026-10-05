# Architektur

<!-- Nur der aktuelle Stand. Historie gehört in die Tagesberichte, Begründungen
in die Backlog-Notizen. -->

## Überblick

Die UI besteht aus einem schlanken Core und Plugins, die zur Laufzeit an- und
abgeschaltet werden. Aktuell gibt es die App-Shell (Einstiegspunkt,
Übersetzungen, Theme, App-Rahmen, Logging, Dialoge, App-Config), die
Plugin-Registry mit einem Beispiel-Plugin und die Hauptnavigation: Plugins
tragen Tabs mit Seiten oder mit einer Sidebar bei, in die andere Plugins
Einträge hängen; jede Ansicht hat eine eigene URL. Store, API und
Anmeldung folgen (`EPIC-001`). Die verbindlichen Regeln stehen in
`docs/development/architecture.md`.

## Komponenten

| Komponente | Verantwortung | Ort |
|---|---|---|
| Einstieg (Composition Root) | initialisiert den Core und rendert die App | `src/app/main.tsx` |
| Dialog-Demo (nur Entwicklung) | Seite `/dev/core/dialogs` mit Buttons für Hinweise, Rückfragen, Warteschlange und `reportError`; nutzt nur die öffentliche API des Core, wird dem Router nur im Dev-Modus übergeben (`devRoutes.ts`) und per dynamischem Import geladen, der Produktions-Build enthält sie nicht | `src/app/dev/` |
| Core – öffentliche API | einziger Importpunkt für andere Schichten | `src/core/index.ts` |
| Core – i18n | eigene i18next-Instanz, Namensraum `core`, Sprachen de/en/fr, Fallback de | `src/core/i18n/` |
| Core – Theme | MUI-Theme mit hellem und dunklem Farbschema (folgt der Systemeinstellung) in den UKF-Farben der alten Anwendung (Primär Blau, Sekundär Rot, Fehler, Erfolg); Komponenten holen Farben nur aus dem Theme, keine festen Werte | `src/core/theme/theme.ts` |
| Core – Navigation | baut den Router aus der Registry, den Beiträgen des Cores und den Entwicklungsrouten (`createAppRouter`, react-router); App-Rahmen (`AppFrame`: AppBar mit Titel und Tabs, Inhalt, `PluginErrorNotice`) als gemeinsame Route aller Ansichten; Unterlayout mit Kopfzeile und Sidebar (`SubLayout`, `Sidebar`, Hook `usePageHeader`); Tabs mit Sidebar sind Host-Routen mit je einer Kind-Route pro Eintrag (`SidebarHost`); `PageHost` lädt jede Seite per Lazy Import in einer eigenen `ErrorBoundary`; Reihenfolge der Tabs und Einträge, Startansicht und Hinweise für Ansichten, die es nicht gibt. Die Registry prüft die Einträge gegen ihre Sidebar (`checkSlots`). | `src/core/navigation/` |
| Core – Plugin-Registry | entscheidet aus Config und Manifesten, welche Plugins aktiv sind, lädt nur diese, prüft ihre Definition, hängt ihre Texte im Namespace `<id>` ein und liefert den Status jedes Plugins; `PluginRegistryProvider`/`usePluginRegistry` für React; `PluginErrorNotice` zeigt Ausfälle einmal nach dem Start in einem Hinweis | `src/core/plugins/` |
| Plugin-Katalog (App) | findet die Plugins per Ordner-Scan (`import.meta.glob`): Manifeste im Haupt-Bundle, je `index.ts` ein eigener Chunk; startet die Registry und meldet eine unbekannte Plugin-ID in der Config | `src/app/plugins/` |
| Plugins | je Ordner ein Plugin mit `plugin.json` und `index.ts`; `example` ist die getestete Vorlage ohne Fachlogik | `src/plugins/<id>/` |
| Core – Logging | zentrales Objekt `logging` mit austauschbaren Ausgaben (Konsole, Backend, Speicher für Tests), Level je Ausgabe und Herkunft, Logger mit fester Herkunft, React-Zugang `useLogger`; unabhängig von React-State und Store | `src/core/logging/` |
| Backend-Log (App) | registriert beim Start die Ausgabe `backend`; sie sendet erst nach dem Login (bis `STORY-005`: nach geladener Config) und bis zur Anpassung des Backends (`STORY-009`) an einen Mock, der das vereinbarte Format prüft | `src/app/logging/` |
| Core – Dialoge | Objekt `modals` mit gemeinsamer Warteschlange für Hinweise, Bestätigungen und Dialoge mit Inhalt (von überall aufrufbar, `useModals()` in Komponenten); `ModalHost` zeigt den vordersten Dialog und ist ganz oben eingehängt | `src/core/modals/` |
| Core – Fehlermeldung | `reportError` über `errors.forOrigin(origin)` bzw. `useReportError()`: ein Log-Eintrag und ein Hinweis-Dialog je Aufruf; einzige Stelle, die Logging und Dialoge verbindet | `src/core/errors/` |
| Core – unbehandelte Fehler | zentrale Meldestelle, über die alle Fehler laufen, die niemand abfängt: `onCaughtError`, `onUncaughtError` und `onRecoverableError` von `createRoot` (Render-Fehler), `window`-Ereignisse `error` und `unhandledrejection`; je Fehler ein Log-Eintrag und höchstens ein offener Hinweis; `ErrorBoundary` zeigt eine Ersatzanzeige für abgestürzte Bereiche und ordnet den Fehler seiner Herkunft zu | `src/core/errors/` |
| Core – App-Config | lädt beim Start die Config über eine austauschbare Quelle (`ConfigSource`; jetzt `FileConfigSource` für `/config.json`), prüft sie per JSON-Schema (`ajv`) und gibt den Abschnitt `logging` an den Logger weiter; ein Fehler wird als Hinweis gemeldet und die App startet nicht | `src/core/config/` |
| Core – Test-IDs | `data-testid`-Werte des Core (`core.*`) | `src/core/testIds.ts` |
| Architekturprüfung | ESLint-Regel `architecture/boundaries`: meldet Importe gegen Schichtrichtung, aus `src_old`, von Produktionscode in Testcode, zwischen Plugins und an der öffentlichen API vorbei. Ein Plugin darf ein anderes nur importieren, wenn es in seiner `plugin.json` unter `requires` steht, und nur über dessen `index.ts`; ist das Manifest nicht vorhanden oder unbrauchbar, wird jeder Import in ein anderes Plugin gemeldet | `configs/eslint/` |
| Alter Stand | nur Vorlage, wird nicht gebaut oder importiert | `src_old/` |

## Datenfluss

Beim Start registriert `src/app/main.tsx` als Erstes die Backend-Ausgabe des
Loggers, ruft dann `initI18n()` auf, das die Sprache aus URL (`?lng=`),
Speicher oder Browser ermittelt, registriert die globalen Fehler-Listener und
lädt mit `loadAppConfig()` die App-Config. Ist sie gültig, bekommt der Logger
seinen Abschnitt `logging`, und ab dann gilt die App als angemeldet: Die
Backend-Ausgabe sendet (Platzhalter für den Login bis `STORY-005`). Einträge
von davor gehen nie ans Backend. Ist die Config nicht nutzbar, erscheint nur
der Hinweis „falsch konfiguriert“ und die Seite bleibt leer. Mit der gültigen
Config erzeugt `startPlugins()` die Plugin-Registry:

1. Auflösung ohne Plugin-Code: Config-IDs ohne Plugin stoppen den Start
   (`config-unknown-plugin`, gleicher Hinweis wie bei einer falschen Config).
   Kaputte Ordner, unbekannte `requires` und Zyklen werden `failed`, nicht
   eingeschaltete Plugins `disabled`, Plugins mit einem ausgefallenen oder
   abgeschalteten benötigten Plugin `blocked`.
2. Die übrigen Plugins werden parallel per dynamischem Import geladen und in
   topologischer Reihenfolge ihrer `requires` registriert (Texte per
   `addResourceBundle`). Ein fehlgeschlagener Import oder eine ungültige
   Definition macht das Plugin `failed` und alle davon abhängigen `blocked`.
3. Jeder Status wird geloggt; Ausfälle als `error`, dadurch blockierte
   Plugins als `warn`.

Die App startet in Schritt 2 und 3 immer. Danach baut `main.tsx` mit
`createAppRouter` den Router aus der Registry und rendert ihn (`AppRouter`)
im `PluginRegistryProvider` innerhalb von `I18nextProvider` und
`ThemeProvider`; `PluginErrorNotice` im App-Rahmen zeigt Ausfälle einmal als
Hinweis. Der Router entscheidet allein aus der URL, welche Ansicht erscheint,
und lädt die Seite erst dann; deshalb übersteht jede Ansicht ein Neuladen.
`ModalHost` steht vor dem Router, damit Dialoge auch
vor dem Login und vor dem Laden der Plugins erscheinen. `createRoot` bekommt
die Fehler-Callbacks; die Seite steht in der obersten `ErrorBoundary`,
`ModalHost` liegt außerhalb davon.

Welcher Weg welchen Fehler erfasst:

| Fehler | Weg | Ergebnis |
|---|---|---|
| Render-Fehler in einem Bereich mit `ErrorBoundary` | `onCaughtError` | Log-Eintrag mit Herkunft der Boundary, Hinweis, Ersatzanzeige für den Bereich |
| Render-Fehler ohne Boundary | `onUncaughtError` | Log-Eintrag, statische Absturzmeldung im Root-Element |
| Fehler in Event-Handler oder Timer | `error` | Log-Eintrag (Herkunft `core`), Hinweis |
| Abgelehnte Promise ohne `catch` | `unhandledrejection` | Log-Eintrag (Herkunft `core`), Hinweis |
| React erholt sich selbst | `onRecoverableError` | nur Log-Eintrag auf `warn` |

## Zustand und Speicherung

Noch kein globaler State. Die zuletzt gewählte Sprache speichert die
i18next-Spracherkennung im Browser (`localStorage`).

## Wichtige Entscheidungen

| Entscheidung | Kurze Begründung | Referenz |
|---|---|---|
| Neuaufbau in leerem `src`, alter Code in `src_old` | sauberer Schnitt statt Umbau im Bestand | `docs/todo/items/EPIC-001/EPIC-001_notes.md` |
| Tool-Konfiguration neu angelegt, alte in `src_old/misc/` | nur tatsächlich genutzte Pakete, neue Pfade | `docs/todo/items/STORY-001/STORY-001_notes.md` |
| Config-Laden erst mit der Plugin-Aktivierung | ein Loader ohne Schema-Prüfung würde ersetzt | `docs/todo/items/STORY-001/STORY-001_notes.md` |
| Logging als eigenes Objekt mit Ausgaben statt Zugriff auf Store und Config; Herkunft fest je Logger, kein automatisches Schwärzen | der alte Logger griff direkt auf Store und Config zu und ermittelte die Herkunft aus dem Stacktrace; Geheimnisse verantwortet der Aufrufer | `docs/todo/items/STORY-007/STORY-007_notes.md` |
| Backend-Ausgabe fest beim Start registriert, nie ausgehängt; vor dem Login sendet sie nichts; bis zur Anbindung ein Mock, der das Format prüft | alle Stellen, die loggen, schreiben schon ins Backend, für die Anbindung entfallen nur Mock und Platzhalter; das Backend nimmt nur angemeldete Meldungen an; der Mock zeigt früh, ob das Format passt | `docs/todo/items/TASK-010/TASK-010_notes.md` |
| Dialoge als Objekt mit Warteschlange statt React-Provider; Bestätigungen schließen nur über ihre Buttons | Zugriff auch außerhalb von React (Config-Laden, globale Fehler-Listener); der alte Provider überschrieb gleichzeitige Dialoge, deren Promise sich nie erfüllte | `docs/todo/items/TASK-007/TASK-007_notes.md` |
| `reportError` nur für Fehler, von denen das Backend nichts weiß; Zeitpunkt im Dialog im festen Format statt in der Sprache der Oberfläche | fachliche Fehler loggt das Backend selbst; `errors` kennt die i18n-Instanz nicht, und ein festes Format ist für den Abgleich mit dem Backend-Log eindeutiger | `docs/todo/items/STORY-007/STORY-007_notes.md`, `docs/todo/items/TASK-013/TASK-013_notes.md` |
| Unbehandelte Fehler laufen zentral über `reportError`; Boundaries loggen nicht selbst; weitere Fehler bei offenem Hinweis nur im Log; bei einem Absturz der ganzen Oberfläche eine statische Meldung ohne React | ein Weg für alle Fehler vermeidet doppelte Einträge; ohne Merker würde eine Fehlerflut den Nutzer mit Dialogen überschütten; nach einem Absturz gibt es keinen `ModalHost` mehr | `docs/todo/items/STORY-007/STORY-007_notes.md`, `docs/todo/items/TASK-011/TASK-011_spec.md` |
| App-Config als Datei `public/config.json` hinter der Schnittstelle `ConfigSource`; JSON Schema Draft-07 mit `ajv`; ein Fehler stoppt den Start | die Datei lässt sich ohne Build ändern; die Quelle wird später durch das Backend ersetzt (Config pro User, STORY-005); Draft-07, weil das Schema für `logging` schon so geschrieben ist | `docs/todo/items/TASK-004/TASK-004_notes.md` |
| Plugins per Ordner-Scan; Aktivierung allein aus Config und Manifest `plugin.json`, Code nur aktiver Plugins wird geladen; Registry als Objekt mit React-Context, keine Deaktivierung zur Laufzeit; Nutzerhinweis nur bei Ausfällen, ein Dialog für alle | Regel 3.5 (kein Plugin-Code vor der Entscheidung); kein Pflegen einer Liste; gewollte Abschaltung ist kein Fehler; ein Ausfall soll nur die Plugins treffen, die das ausgefallene brauchen | `docs/todo/items/TASK-005/TASK-005_notes.md` |
| Plugins tragen Tabs über `contributions` bei; jeder Pfadteil beginnt mit der ID dessen, der ihn beiträgt (`/<Besitzer>/<Name>`); ein einziges Unterlayout mit Schaltern je Hauptroute, die Kopfzeile füllt die Seite per Hook; Reihenfolge und Startansicht stehen in der App-Config; ein gemeinsamer Router-Knoten für alle Ansichten | der Core hängt nur ein und kennt die Plugins nicht; die IDs im Pfad schließen Kollisionen aus; die Schalter gehören der Hauptroute; Plugins tragen sonst nicht zu einer Reihenfolge bei, die ein Objekt in JSON nicht zuverlässig hält; ein Schutz (STORY-005) wird einmal um den Knoten gelegt | `docs/todo/items/TASK-015/TASK-015_notes.md`, `docs/todo/items/TASK-016/TASK-016_spec.md` |
| Eigene ESLint-Regel statt Zusatzpaket für die Importgrenzen | keine neue Abhängigkeit; die Regel liest `requires` aus dem Manifest `plugin.json` des importierenden Plugins, ohne Zwischenspeicher, weil das nur bei Imports zwischen Plugins nötig ist und ein Editor so Änderungen am Manifest sofort sieht | `docs/todo/items/STORY-002/STORY-002_notes.md` |
