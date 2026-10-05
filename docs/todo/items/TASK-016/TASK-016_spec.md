# TASK-016 — Spec: Hauptrouten, App-Rahmen und Unterlayout

Grundlage sind die Entscheidungen in den Notizen von TASK-015 (2026-10-02).
Die Sidebar (Schalter `sidebar`, Unterrouten) ist Teil von TASK-017 und hier
nur so weit beschrieben, wie TASK-016 Platz dafür lassen muss.

## Ziel

Plugins und Core tragen Hauptrouten bei. Der Core baut daraus mit
`react-router` den App-Rahmen (Titel und Tabs) und zeigt jede Hauptroute in
einem Unterlayout, dessen Bereiche die Hauptroute per Schalter anfordert.
Jede Ansicht ist per URL erreichbar und übersteht ein Neuladen.

## Neue Abhängigkeiten

Freigegeben (Regel 9), beide Laufzeit:

- `react-router` (ohne `react-router-dom`)
- `@mui/icons-material` (Icons der Navigationseinträge; Plugins importieren
  sie selbst)

## Beiträge in der Plugin-Definition

`PluginDefinition` bekommt das Feld `contributions` (optional, Liste). Ein
Beitrag zur Hauptnavigation hat diese Form:

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `slot` | ja | `"core.main"` für einen Tab |
| `name` | ja | kebab-case, eindeutig je Beitragendem und Stelle; Teil der URL und der Test-ID |
| `title` | ja | Übersetzungsschlüssel im Namensraum des Beitragenden |
| `icon` | ja | Icon-Komponente, die der Beitragende wählt (MUI-Icon oder eigenes SVG) |
| `page` | ja, außer bei `layout.sidebar` | Lazy Import der Seite: `() => import("./pages/X")`, Default-Export ist die Komponente |
| `layout` | nein | `{ header?: boolean; sidebar?: boolean }`, Standard jeweils `false`; nur bei `core.main` erlaubt |

- Ein Plugin darf beliebig viele Beiträge haben, auch mehrere Tabs. Wie viele,
  entscheidet nur das Plugin.
- Der Core kann Beiträge derselben Form einbringen; heute hat er keine. Der
  Aufbau der Navigation nimmt sie trotzdem schon entgegen (Liste, zunächst
  leer).
- `layout.sidebar` wird in TASK-017 umgesetzt. Bis dahin wird ein Beitrag mit
  `sidebar: true` als ungültige Definition behandelt (siehe Fehlerfälle).
- Die Definition bleibt leicht (Regel 3.5): Nur `page` lädt schweren Code, und
  erst beim Aufruf der Ansicht.

`checkDefinition` prüft die Beiträge zur Laufzeit: Form der Felder, kebab-case
von `name`, keine doppelten `name` je Stelle, `layout` nur bei `core.main`,
`page` vorhanden, wo nötig. Ein Verstoß macht das Plugin `failed` mit Code
`definition-invalid` und einer englischen Meldung, die den Beitrag nennt.

## URLs

URL-Form A: Jeder Teil des Pfads beginnt mit der ID dessen, der ihn beiträgt.

| Ansicht | Pfad |
|---|---|
| Hauptroute | `/<owner-id>/<name>`, z. B. `/example/overview` |
| Sidebar-Eintrag (TASK-017) | `/<host-id>/<host-name>/<owner-id>/<name>` |

- Unter `/core/…` gehören alle Pfade dem Core. Reserviert sind die Namen
  `link` (STORY-011) und `login` (STORY-005); Core-Beiträge dürfen sie nicht
  als `name` verwenden.
- **Entwicklungsrouten** liegen unter `/dev/<owner-id>/<name>`, z. B.
  `/dev/core/dialogs`; `dev` ist nur ein Präfix und gibt es nur im
  Entwicklungsmodus. Die Plugin-ID `dev` ist deshalb reserviert (wie `core`);
  eine Definition mit dieser ID wird abgelehnt. Wie Plugins eigene
  Entwicklungsansichten beitragen (z. B. `/dev/filter/…`), wird erst mit dem
  ersten echten Fall entschieden.
- Der Pfad bestimmt nur die Ansicht. Query-Parameter (`?`) gehören der Seite,
  die sie liest; der Core wertet sie nicht aus und erhält sie bei Umleitungen
  nicht.
- **Hilfsfunktion für Pfade:** Der Core exportiert eine Funktion, die aus
  Besitzer und Name (und bei Sidebar-Einträgen Host und Host-Name) den Pfad
  baut. Tabs und Sidebar nutzen sie selbst; Plugins nutzen sie für Links auf
  ihre eigenen Ansichten. Pfade werden nirgends von Hand zusammengesetzt.
  Sprünge in Ansichten anderer Plugins sind nicht Teil dieser Spec.

## Router und App-Rahmen

- Der Core baut den Router einmal nach dem Start der Plugins aus der Registry
  (die sich danach nicht mehr ändert), den Beiträgen des Cores und den
  Entwicklungsrouten, die `src/app` übergibt. Für Tests lässt er sich mit
  einer festen Start-URL ohne Browser bauen (Memory-Router).
- Alle Ansichten von Core und Plugins hängen unter **einem gemeinsamen
  Knoten**, dem App-Rahmen. STORY-005 legt den Schutz später einmal um diesen
  Knoten. Ein Platzhalter für den Schutz wird nicht gebaut.
- Der **App-Rahmen** ersetzt den heutigen `RootLayout`: App-Leiste mit Titel
  und Tabs, darunter der Inhalt. `PluginErrorNotice` bleibt wie heute. Weitere
  Elemente der App-Leiste kommen mit TASK-019 und TASK-020.
- **Tabs** sind die Beiträge zu `core.main` aktiver Plugins (und des Cores),
  gezeichnet vom Core einheitlich aus `title` und `icon`. Der Tab der
  aktuellen Hauptroute ist gewählt, auch nach einem Neuladen und auf
  Unterrouten.

## Unterlayout

Jede Hauptroute wird im Unterlayout des Cores gezeigt:

```
Unterlayout
├─ Kopfzeile   wenn layout.header
├─ Sidebar     wenn layout.sidebar (TASK-017)
└─ Inhalt      die Seite der Hauptroute (ohne Sidebar)
```

- Mit `header: true` reserviert das Layout den Platz der Kopfzeile sofort,
  auch solange die Seite noch lädt; der Inhalt springt nicht.
- **Hook für die Kopfzeile:** Der Core exportiert einen Hook (Arbeitsname
  `usePageHeader`), mit dem die gerade angezeigte Seite den Inhalt der
  Kopfzeile setzt. Der Inhalt gilt, solange die Seite angezeigt wird, und
  verschwindet mit ihr. Eine Seite setzt nur ihre eigene Kopfzeile; Props
  werden dafür nicht durchgereicht.
- Ruft eine Seite den Hook bei `header: false` auf, wird nichts angezeigt; im
  Entwicklungsmodus schreibt der Core eine Warnung ins Log.
- Weitere Bereiche (z. B. Fußzeile, rechte Seitenansicht) kommen später als
  weitere Schalter; dafür wird jetzt nichts vorbereitet.

## Laden der Seiten und Fehlergrenze

- Die Seite wird erst beim Aufruf ihrer Route geladen (Lazy Import). Während
  sie lädt, zeigt der Inhaltsbereich eine Ladeanzeige: eine einzige zentrale
  Komponente des Cores (Fortschrittskreis mit übersetztem Text für
  Screenreader und Test-ID), ohne Verzögerung und ohne Anpassung je Plugin.
  Weitere Varianten (Verzögerung, Skeleton) stehen in „Später und im Blick“.
- Jede Seite steht in einer eigenen `ErrorBoundary` mit `origin` = ID des
  Beitragenden. Ein fehlgeschlagener Import oder ein Render-Fehler ersetzt nur
  den Inhaltsbereich; App-Rahmen und Tabs bleiben bedienbar. Gemeldet wird über
  den bestehenden Weg (`createRootErrorHandlers`).
- „Erneut versuchen“ in der Fehlergrenze lädt die Seite tatsächlich neu und
  zeigt nicht wieder das zwischengespeicherte Fehlschlagen.
- Ist ein Plugin abgeschaltet, blockiert oder fehlgeschlagen, gibt es weder
  Tab noch Route, und keine seiner Seiten wird geladen.

## Reihenfolge und Startansicht

Die App-Config bekommt den optionalen Abschnitt `navigation`, geprüft über
`appConfig.schema.json`:

```json
"navigation": {
  "start": "example/overview",
  "core.main": ["example/overview", "core/patients"]
}
```

- Schlüssel mit Punkt sind Stellen; ihr Wert ist die Reihenfolge der Einträge
  in der Form `<owner-id>/<name>`. In TASK-016 wird nur `core.main`
  ausgewertet; Sidebar-Stellen folgen in TASK-017, das Schema lässt sie schon
  zu.
- **Reihenfolge der Tabs:** zuerst die in der Liste genannten, in deren
  Reihenfolge; danach alle übrigen nach fester Regel: Core zuerst, dann
  Plugins nach ID, innerhalb eines Beitragenden in Definitionsreihenfolge.
  Unbekannte oder inaktive Einträge der Liste werden übersprungen. Ohne
  `navigation` gilt nur die feste Regel.
- **Startansicht:** `/` leitet zu `start` um (Pfad ohne führenden `/`, auch ein
  Sidebar-Eintrag möglich). Fehlt `start` oder ist die Ansicht nicht
  verfügbar, geht es zum ersten Tab.
- Umleitungen ersetzen den Eintrag im Browserverlauf (kein Zurück-Pingpong).
- Gibt es keinen Tab, zeigt der Inhaltsbereich den Hinweis, dass keine
  Ansichten verfügbar sind.
- Im Entwicklungsmodus schreibt der Core eine Warnung ins Log, wenn `start`
  oder ein Eintrag der Liste unbekannt oder nicht verfügbar ist.

## Tote Links

Eine Auffang-Route zeigt im App-Rahmen (Tabs bleiben) einen Hinweis mit einem
Knopf „Zur Startseite“ (führt nach `/`). Den Fall bestimmt eine
Core-Funktion, die zu einem Pfad Besitzer und Zustand aus der Registry ermittelt
(dieselbe Funktion prüft `start` und die Reihenfolge-Listen):

| Fall | Text | Log |
|---|---|---|
| Kein Plugin mit dieser ID (und nicht `core`), oder der Besitzer hat keine Ansicht dieses Namens | „Diese Seite gibt es nicht.“ | `info` mit Pfad |
| Plugin abgeschaltet | „Diese Ansicht ist derzeit nicht verfügbar.“ | `info` mit Pfad |
| Plugin fehlgeschlagen oder blockiert | „Diese Ansicht ist derzeit nicht verfügbar.“ | nichts Neues (beim Start schon gemeldet) |

Texte in `de`, `en`, `fr` im Namensraum `core`. Den Fall „Sidebar-Eintrag
fehlt bei vorhandenem Host“ regelt TASK-017.

Keine Voraussetzungen in Backend oder nginx: Entwicklung (Vite) und
Produktion (`try_files … /index.html` in `EZF-Docker/config/frontend/nginx.conf`)
liefern bei tiefen Pfaden schon die App aus; `config.json` wird absolut
geladen.

## Test-IDs

Im Core definiert und über `coreTestIds` exportiert (Regel 7.2):

- Funktion für Tabs: `coreTestIds.navTab(ownerId, name)` →
  `core.nav-tab.<owner-id>.<name>`
- Feste IDs mindestens für: Tab-Leiste, Kopfzeile, Inhaltsbereich,
  Ladeanzeige, Hinweis „keine Ansichten“, Hinweis „gibt es nicht“, Hinweis
  „nicht verfügbar“, Knopf „Zur Startseite“. Bestehende IDs (`core.root-layout`,
  `core.app-bar`, `core.main`) bleiben, wo das Element bleibt.

## Dialog-Demo

- Die Demo wird die Route `/dev/core/dialogs` im App-Rahmen, ohne Tab.
- `src/app` übergibt sie dem Router nur im Entwicklungsmodus; der Build für
  die Auslieferung enthält weder Route noch Code der Seite.
- `?demo=dialogs`, `src/app/dev/demoRoute.ts` und sein Test entfallen;
  `tests/README.md` verweist auf die neue Adresse.
- Dass die Demo später ganz aus dem Code muss, steht bei EPIC-002.

## Beispiel-Plugin

`example` trägt einen Tab mit Seite und `header: true` bei; die Seite füllt die
Kopfzeile per Hook und verlinkt nichts Fremdes. Titel und Texte stehen in
seinen Sprachdateien.

## Nachweis (Vitest)

„Übersteht ein Neuladen“ heißt: Der Router startet mit einer festen URL und
die richtige Ansicht entsteht allein daraus. Zu prüfen sind mindestens:

- Tab des aktiven Beispiel-Plugins sichtbar und gewählt; Seite unter ihrer URL.
- Abgeschaltetes Plugin: kein Tab, Hinweis „nicht verfügbar“ unter seiner URL,
  `page` wird nicht aufgerufen.
- Fehlschlagender Lazy Import: Fehlergrenze im Inhaltsbereich, Tabs bedienbar,
  Meldung mit `origin` des Plugins; „Erneut versuchen“ lädt neu.
- Kopfzeile: Platz bei `header: true` vor dem Laden reserviert; Inhalt per
  Hook; Warnung bei `header: false` im Entwicklungsmodus.
- Reihenfolge nach Liste und nach fester Regel; Startansicht mit und ohne
  `start`; kein Tab → Hinweis.
- Tote Links: beide Texte, Log-Einträge wie in der Tabelle.
- `checkDefinition`: gültige und ungültige Beiträge.
- Config-Schema: gültiger und ungültiger Abschnitt `navigation`.

Ein echter Neuladen-Test im Browser folgt mit TASK-021.

## Nicht Teil von TASK-016

- Sidebar, Unterrouten, Reihenfolge in Sidebar-Stellen (TASK-017).
- Schutz der Routen und Anmeldeseite (STORY-005), Sprachumschalter und
  Hell/Dunkel (TASK-019), Avatar-Menü (TASK-020).
- Einstiegs-URLs (STORY-011), Sprünge zwischen Plugins.
