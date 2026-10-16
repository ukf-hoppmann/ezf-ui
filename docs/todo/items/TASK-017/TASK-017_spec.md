# TASK-017 — Spec: Sidebar und Unterrouten

Grundlage sind die Entscheidungen in den Notizen von TASK-015 (2026-10-02).
Baut auf TASK-016 auf (Beiträge, URL-Form A, Unterlayout, `navigation`,
tote Links, Test-IDs); was dort steht, gilt hier unverändert.

## Ziel

Eine Hauptroute kann per Schalter eine Sidebar haben. Diese ist eine Stelle,
in die der Host selbst und Plugins mit dem Host in `requires` Unterrouten
einhängen. Der Core zeichnet die Sidebar als zweite Navigationsebene; jeder
Eintrag hat eine eigene URL.

## Sidebar einer Hauptroute

- Ein Beitrag zu `core.main` mit `layout: { sidebar: true }` hat **keine**
  `page`. Er öffnet die Stelle `<owner-id>.<name>`, z. B. `example.hub` für den
  Tab `hub` von `example`.
- Das Unterlayout zeigt dann links die Sidebar, rechts im Inhaltsbereich die
  Seite des gewählten Eintrags; mit `header: true` steht die Kopfzeile darüber
  und wird von der Seite des gewählten Eintrags per Hook befüllt.
- Die Schalter gehören der Hauptroute. Einträge können die Kopfzeile befüllen,
  aber keine Bereiche an- oder abschalten.
- Ab TASK-017 ist `sidebar: true` gültig; die Sperre aus TASK-016 entfällt.
  `sidebar: true` mit `page`, oder `sidebar: false` ohne `page`, bleibt
  `definition-invalid`.

## Sidebar-Einträge

Ein Eintrag ist ein Beitrag mit `slot: "<host-id>.<name>"` und den Feldern
`name`, `title`, `icon`, `page` (wie in TASK-016; `layout` ist hier nicht
erlaubt).

- Der Host trägt seine eigenen Einträge genauso ein wie fremde Plugins.
- Gezeichnet werden die Einträge vom Core einheitlich aus `title` und `icon`,
  mit den Zuständen ausgewählt, Hover und Fokus. Eigene Inhalte im Eintrag
  (z. B. Zähler) sind nicht vorgesehen.
- Jede Seite eines Eintrags lädt per Lazy Import und steht in einer eigenen
  `ErrorBoundary` mit `origin` = ID des Beitragenden, wie die Seiten in
  TASK-016. Ein Fehler ersetzt nur den Inhaltsbereich; Sidebar und Tabs
  bleiben bedienbar.

## Abhängigkeit vom Host

- Ein fremdes Plugin, das in die Stelle eines Hosts einhängt, MUSS den Host in
  seinem `requires` haben. Dadurch ist es inaktiv, wenn der Host abgeschaltet
  ist oder fehlschlägt (bestehendes Verhalten der Registry), und es darf die
  öffentliche API des Hosts importieren.
- Geprüft wird beim Erstellen der Registry. Die Plugins werden in der
  Reihenfolge von `requires` registriert, der Host ist also schon bekannt.
  Ein Beitrag ist ein Fehler, wenn
  - der Besitzer der Stelle weder das Plugin selbst noch in `requires` ist,
    oder
  - der Host keine Hauptroute mit `sidebar: true` dieses Namens hat.

  Dann ist das ganze Plugin `failed` mit dem neuen Status-Code
  `contribution-invalid` und einer englischen Meldung, die Beitrag und Stelle
  nennt. Es wird gemeldet wie jeder andere Fehler beim Start; Plugins, die es
  benötigen, sind blockiert.
- Die Stelle `core.main` braucht kein `requires`. Ebenso braucht ein Eintrag in
  die Stelle eines Tabs des Cores (Host `core`) kein `requires`, weil der Core
  immer da ist.

## URLs

- Eintrag: `/<host-id>/<host-name>/<owner-id>/<name>`, z. B.
  `/example/hub/example/start` (eigener Eintrag des Hosts) oder
  `/example/hub/example-addon/panel` (fremder Eintrag).
- Die Hilfsfunktion des Cores für Pfade (TASK-016) baut auch diese Pfade.
- Der Tab des Hosts bleibt gewählt, solange ein Eintrag seiner Sidebar
  angezeigt wird.

## Reihenfolge

- `navigation` in der App-Config mit dem Namen der Stelle als Schlüssel,
  Einträge in der Form `<owner-id>/<name>`:

  ```json
  "navigation": {
    "example.hub": ["example-addon/panel", "example/start"]
  }
  ```

- Zuerst die genannten Einträge in dieser Reihenfolge, danach die übrigen nach
  fester Regel: zuerst die eigenen Einträge des Hosts in Definitionsreihenfolge,
  dann fremde Einträge nach Plugin-ID, je Plugin in Definitionsreihenfolge.
- Unbekannte oder inaktive Einträge der Liste werden übersprungen; im
  Entwicklungsmodus mit Warnung im Log (wie bei `core.main`).

## Ohne gewählten Eintrag, leere Sidebar, tote Einträge

- **Kein Eintrag gewählt** (`/example/hub`): Umleitung zum ersten Eintrag nach
  der Reihenfolge; der Eintrag im Browserverlauf wird ersetzt.
- **Leere Sidebar** (keine eigenen Einträge, alle beitragenden Plugins
  inaktiv): Der Tab bleibt sichtbar; im Inhaltsbereich steht ein Hinweis, dass
  in diesem Bereich keine Einträge verfügbar sind; im Log eine Warnung.
- **Toter Eintrag bei vorhandenem Host** (z. B. `/example/hub/example-addon/panel`
  bei abgeschaltetem `example-addon`): Sidebar und Kopfzeile des Hosts bleiben
  sichtbar; nur der Inhaltsbereich zeigt den Hinweis aus TASK-016 („gibt es
  nicht“ oder „derzeit nicht verfügbar“, gleiche Regeln für das Log).
- Ist der Host selbst nicht verfügbar, gilt der Hinweis aus TASK-016 für die
  ganze Seite.

## Aussehen

Vorlage ist die alte Sidebar (`src_old/Views/Basics/BasicElements/SidebarLayout/`),
damit Kunden das gewohnte Bild sehen. Abweichungen sind nur die drei unten
und der Wechsel von Buttons zu Links.

- Die Sidebar ist die linke Spalte unterhalb der Kopfzeile, so breit wie 2 von
  12 Rasterspalten, mit einer Mindestbreite, damit Icon und Text lesbar
  bleiben (Wert beim Bauen festlegen und im Test festhalten). Zwischen Sidebar
  und Inhalt steht eine senkrechte Trennlinie.
- Jeder Eintrag ist eine Karte über die volle Breite (`Paper`) mit Icon und
  Text (`ListItemButton`). Der gewählte Eintrag ist farbig hervorgehoben, die
  anderen nicht.
- **Farben nur aus dem Theme.** Die Hervorhebung nutzt `secondary.main`, keinen
  festen Wert. Solange das Theme (TASK-022) die UKF-Farben noch nicht liefert,
  erscheint die Standardfarbe; mit dem Theme wird sie rot.
- Abweichungen vom alten Bild (beschlossen): Ein langer Text wird mit
  Auslassungspunkten gekürzt und zeigt den vollen Text als Tooltip (früher
  waagerechtes Scrollen); der gewählte Eintrag trägt `aria-current="page"` für
  Screenreader; jeder Eintrag ist ein Link mit eigener Adresse (früher ein
  Button), also auch per Strg+Klick in einem neuen Tab zu öffnen.
- Nicht Teil von TASK-017: Einklappen der Sidebar, eigene Gestaltung. Beides
  kommt, wenn es gebraucht wird (EPIC-007).

## Test-IDs

- Funktion: `coreTestIds.sidebarItem(slot, ownerId, name)` →
  `core.sidebar-item.<slot>.<owner-id>.<name>`, z. B.
  `core.sidebar-item.example.hub.example-addon.panel`.
- Feste IDs mindestens für: Sidebar, Hinweis „keine Einträge“.

## Beispiel-Plugins

- `example` bekommt zusätzlich einen Tab `hub` mit `sidebar: true` und
  `header: true` und einen eigenen Eintrag `start` darin. Sein Tab aus TASK-016
  bleibt.
- Neues Plugin `example-addon` mit `requires: ["example"]` hängt den Eintrag
  `panel` in `example.hub`; seine Seite füllt die Kopfzeile per Hook.
- Beide bleiben ohne Fachlogik; Texte in `de`, `en`, `fr`.

## Nachweis (Vitest)

- Eintrag von `example-addon` per URL erreichbar (Router mit fester Start-URL),
  Tab `hub` gewählt, Eintrag gewählt.
- `example` abgeschaltet: weder `hub` noch der Eintrag von `example-addon`,
  kein Fehler; `example-addon` ist blockiert.
- `example-addon` abgeschaltet: Sidebar mit nur `start`; seine URL zeigt den
  Hinweis im Inhaltsbereich bei sichtbarer Sidebar.
- Beitrag ohne `requires` auf den Host und Beitrag zu einer unbekannten Stelle:
  Plugin `failed` mit `contribution-invalid`.
- Umleitung ohne gewählten Eintrag, leere Sidebar, Reihenfolge nach Liste und
  nach fester Regel.
- Kopfzeile wird von der Seite des gewählten Eintrags befüllt.
- Fehlschlagender Lazy Import eines Eintrags: nur der Inhaltsbereich zeigt die
  Fehlergrenze.

## Geplante Erweiterungen (nicht Teil von TASK-017)

Gebaut erst mit einem echten Nutzer (Migrationsregel 3.2):

- **`optional`:** Abhängigkeit ohne `requires`. Ist der Host aktiv, erscheint
  der Beitrag; sonst wird er still übergangen und der Rest des Plugins läuft
  weiter. Ohne `requires` kann das Plugin den Host nicht importieren; der Name
  der Stelle wäre nur Text.
- **`parts`:** Ein Plugin besteht aus einem Hauptteil und abhängigen Teilen mit
  eigenem `requires` und eigener Einstiegsdatei; fällt ein Teil aus, läuft der
  Rest. Braucht Änderungen an Manifest-Schema, Registry (Status je Teil),
  ESLint-Regel und Katalog. Bis dahin geht dasselbe mit einem zweiten Plugin
  (z. B. `process-builder-pm` mit `requires: ["process-builder",
  "process-manager"]`).
- **Sprünge zwischen Plugins:** Gesehene Möglichkeiten sind Link-Funktionen in
  der öffentlichen API des Ziel-Plugins (nur mit `requires`) und Einstiege aus
  STORY-011 für unabhängige Plugins. Entschieden wird mit dem ersten echten
  Fall.
