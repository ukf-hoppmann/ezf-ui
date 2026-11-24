# NEW-variant-filter-basis — VariantFilter: Einhängen, Backend-Anbindung und Filteransicht

## State

- Goal/Status: Planung begonnen; Plugin-Gerüst `src/plugins/variant-filter/` und Architektur-Entwurf `plugins/variant-filter` liegen vor (2026-11-24)
- Next step: Erst `NEW-molecular-data` klären, dann Thema 2 (Backend-Pfade) (2026-11-24)
- Open:
  - Thema 2: Backend-Pfade der Endpunkte planen und in die Architektur schreiben; Basispfad des Backends unbekannt (2026-11-24)
  - Thema 3: Filteransicht bauen (2026-11-24)
  - Thema 4: Aufbau der Pages (2026-11-24)
  - Wie die Liste möglicher Patienten aussieht und wie Index und Eltern daraus gewählt werden (2026-11-24)
  - Wo die Filtereinstellungen liegen (Store, URL oder beides) (2026-11-24)
  - Welche Spalten die Ergebnistabelle zeigt; im Backend offen als TASK-033 (2026-11-24)
  - Ob CNV- und gnomAD-Schalter anfangs ausgeblendet oder gesperrt sind (Backend antwortet mit 400) (2026-11-24)
  - Ob der UTF-8-Base64-Filter der geteilten Tabelle im Backend richtig ankommt (2026-11-24)
  - Freigabe des Architektur-Entwurfs `plugins/variant-filter` (2026-11-24)
- Decided:
  - Plugin-ID und Ordner `variant-filter` (kebab-case, Regel 1.3 von `plugins.md`) (2026-11-24)
  - Visualisierung der genetischen Daten kommt später, nicht in dieser Story (2026-11-24)
  - Reihenfolge der Planung: Einhängen, Backend-Pfade, Filteransicht, Aufbau der Pages (2026-11-24)
  - Kein Bezug zum aktuellen Patienten (`piz`); zu ladende Patienten kommen aus einer Auswahlliste (2026-11-24)
  - Tab mit Standardlayout: Kopfbereich und Sidebar (2026-11-24)
  - Eigenes Plugin `molecular-data` besitzt Hauptroute „Genetics“ und Slot; `variant-filter` hängt „Filter“ dort ein (2026-11-24)
  - `molecular-data` ist eine eigene Story (`NEW-molecular-data`), von der diese abhängt (2026-11-24)
- References: Story `NEW-molecular-data`; Architektur `docs/development/architecture/plugins/variant-filter.md`; Backend-Repo `EZF-VariantFilter` (`docs/techdocs/interfaces.md`, `docs/development/interfaces/`)

State confirmed after entry 2026-11-24 — Thema 1: Hauptroute und eigene Story (4d34a25bc38d)

## 2026-11-24 — Themenplan und Ausgangslage

### Discussed

- Ausgangslage: Das Backend-Plugin `VariantFilter` bietet drei Endpunkte:
  `POST /loadSnvData` (Patienten-UUIDs in den Session-Cache laden),
  `POST /filterSnvData` (`FilterSettings` auswerten, gibt alle verbleibenden
  Varianten zurück), `GET /getSnvTable?filter=<base64>` (eine Seite des
  gefilterten Ergebnisses mit Tabellenfilter und Sortierung von AG Grid,
  Antwort `total`, `offset`, `occurrence_ids`, `raw_data`). Die Reihenfolge
  laden → filtern → Seiten ist zwingend; `snv_cache_not_found` und
  `filtered_result_not_found` (404) zeigen, welcher Schritt fehlt.
- `raw_data` ist normalisiert (Tabellen nach Id) und enthält Personendaten
  der Patienten (Name, Geburtsdatum).
- Die geteilte Tabelle (`DataTable`, `createStandardAdapter`) erzeugt genau
  das `tablefilterquery`-Format, das `/getSnvTable` erwartet; die Anzahl
  kommt dort mit der Seite, eine eigene `load`-Funktion reicht.
- Name des Plugin-Ordners: gewünscht war `VariantFilter`; die Plugin-ID muss
  kebab-case sein, sonst meldet die Registry `id-invalid`.
- Themenplan des Owners für den Anfang:
  1. Wo einhängen: neue Hauptroute „Genetics“, darunter in der Sidebar „Filter“.
  2. Pfade ins Backend planen und in die Architektur schreiben.
  3. Filteransicht bauen.
  4. Aufbau der Pages.

### Decided

- Plugin-Ordner `src/plugins/variant-filter/`; der Backend-Name
  `VariantFilter` steht in Kommentaren und Doku.
- Zuerst die generelle Anbindung (UI, API, Filter), die Visualisierung der
  genetischen Daten später.
- Die vier Themen werden in dieser Reihenfolge Schritt für Schritt geklärt.

### Open

- Die vier Themen des Themenplans.
- `requires` `patient` oder eigene Auswahl von Index und Eltern.
- Ort der Filtereinstellungen (Store, URL).
- Spalten der Ergebnistabelle.
- Umgang mit CNV- und gnomAD-Schaltern.
- UTF-8 im Base64-Filter.
- Freigabe des Architektur-Entwurfs.

## 2026-11-24 — Thema 1: Wo einhängen

### Discussed

- Wem gehört der Tab für genetische Daten? Der Core trägt bisher nur
  „Übersicht“ bei (`src/app/coreContributions.ts`, Slot `core.overview`);
  „Prozesse“ gehört `process-manager`. Der Owner sieht neben Übersicht und
  Prozessen einen Bereich (Lab/Data/Genetics), in den mehrere Plugins für
  genetische Daten kommen.
- Option A: `variant-filter` besitzt den Tab. Nachteil: schaltet man den
  Filter ab, verschwindet der ganze Bereich; andere genetische Plugins
  müssten den Filter voraussetzen.
- Option „Route im Core“: technisch eine Zeile in `coreContributions.ts`;
  widerspricht aber `core.md` 2.2 (kein Fachwissen im Core), solange der Tab
  fachlich heißt; mit neutralem Namen zeigt er ohne genetische Plugins nur
  einen Leerhinweis.
- Option B: eigenes Daten-Plugin (z. B. `genetics`) besitzt Tab und Slot;
  `variant-filter` und spätere Plugins setzen es voraus. Passt zu Regel 5.3
  (gemeinsamer State und Endpunkte über ein gemeinsames Plugin); anfangs nur
  der Tab, es wächst erst mit einem zweiten Nutzer (Migration 3.2).
- Empfehlung: Option B.
- Bezug zum aktuellen Patienten: Der Bereich hängt nicht direkt am aktuellen
  Patienten (`piz`). Man bekommt eine Liste möglicher Patienten und wählt
  daraus die zu ladenden aus; Details später.
- Layout: Standardlayout mit Kopfbereich und Sidebar.

### Decided

- Kein `requires: ["patient"]` wegen des Index; die zu ladenden Patienten
  werden aus einer Liste gewählt (Details später).
- Tab mit `layout: { header: true, sidebar: true }`.

### Open

- Option B (Daten-Plugin) oder Route im Core; Name von Plugin und Tab
  (Lab, Data, Genetics …).

## 2026-11-24 — Thema 1: Entscheidung Daten-Plugin

### Discussed

- Open from 2026-11-24 (Option B oder Route im Core; Name) resolved: Option B.
- Name: vorgeschlagen waren `genetics`, `lab`, `genetic-data`. Der Owner
  wählt `molecular-data`, weil es allgemeiner ist als nur genetische Daten.

### Decided

- Eigenes Plugin `molecular-data` besitzt die Hauptroute (Tab mit Kopfbereich
  und Sidebar) und deren Slot; `variant-filter` setzt es voraus und hängt den
  Sidebar-Eintrag „Filter“ dort ein. Weitere Plugins für molekulare Daten
  hängen sich ebenso ein. Anfangs hat `molecular-data` keinen eigenen Inhalt;
  gemeinsamer State und Endpunkte kommen erst mit einem zweiten Nutzer dazu
  (Regel 5.3, Migration 3.2).

### Open

- Name des Tabs (Teil von URL und Slot) und seine Beschriftung.
- Ob `molecular-data` ein eigenes Backlog-Item bekommt oder Teil dieser Story ist.
- Anpassung von Ziel und Abschlusskriterium 1 der Story (nennen noch „Genetics“).

## 2026-11-24 — Thema 1: Hauptroute und eigene Story

### Discussed

- „Tab“ meinte die Hauptroute. Sie darf vorerst „Genetics“ heißen.
- `molecular-data` ist mehr als eine Task und wird eine eigene Story, die
  zuerst angegangen wird.

### Decided

- Open from 2026-11-24 (Tab-Name) resolved: Beschriftung „Genetics“; die
  weitere Klärung läuft in `NEW-molecular-data`.
- Open from 2026-11-24 (eigenes Item) resolved: eigene Story
  `NEW-molecular-data`; diese Story hängt von ihr ab.
- Open from 2026-11-24 (Ziel und Kriterium 1) resolved: angepasst auf den
  Sidebar-Eintrag „Filter“ in der Hauptroute „Genetics“ von `molecular-data`.

### Open

- Themen 2 bis 4, nachdem `NEW-molecular-data` geklärt ist.
