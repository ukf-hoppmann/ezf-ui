# STORY-025 — molecular-data: Ergebnistabelle für SNV-Daten

## State

- Goal/Status: Darstellung der Varianten besprochen; Mockups liegen vor, Entscheidung über Navigation und Felder offen (2026-12-15)
- Next step: Owner entscheidet anhand der Mockups (Route oder Tab, Felder des Papers); danach Spec und Tasks (2026-12-15)
- Open:
  - Navigation: eigene Route „Varianten“ neben „Filter“ oder eine Route mit Tabs (2026-12-15)
  - Felder des Papers und Form der Konfiguration (Slots mit Spalten-Pfaden) (2026-12-15)
  - Pathogenität: liefert das Backend noch nicht; Quelle offen (2026-12-15)
  - Ob „Wildtyp“ (fehlender Patient) später angezeigt wird; vorerst leer (2026-12-15)
  - Ob der UTF-8-Base64-Filter im Backend richtig ankommt; Backend `TASK-043` offen (2026-11-24)
- Decided:
  - Keine Abhängigkeit mehr von `STORY-030`; die Varianten zeigen ohne Filter die geladenen Daten (2026-12-15)
  - Spalten kommen aus `GET /getSnvColumns`, Zeilen aus `GET /getSnvTable` im Zeilenformat (`variant`, `general`, `specific`); Spalten werden als Pfad (JSON-Liste) angesprochen (2026-12-15)
  - Basis ist das Backend-Plugin `VariantFilter` auf `Development` (läuft lokal) (2026-12-15)
  - Keine AG-Grid-Tabelle: je Variante ein Paper; Seiten, Filtern und Sortieren über denselben Mechanismus wie die geteilte Tabelle (`TableRequest`, Adapter) (2026-12-15)
  - Was ein Paper zeigt, ist konfigurierbar (2026-12-15)
  - Alle Annotationen vorerst so, wie sie kommen; ein fehlender Patient bleibt leer (entspricht Wildtyp) (2026-12-15)
  - Visualisierung der genetischen Daten kommt später, nicht in dieser Story (2026-11-24)
  - Tabellensortierung in der URL oder nicht gespeichert (2026-11-25)
  - Die Quelle folgt der Sitzung (`loaded`, nach dem Filtern `filtered`), kein Parameter `source` (2026-11-30)
- References: Story `STORY-026`, `STORY-027`, `STORY-030`, `EPIC-004`; Backend-Repo `EZF-VariantFilter` (`docs/techdocs/interfaces.md`, `docs/development/interfaces/table-view.md`); Mockups: https://claude.ai/artifact/3qRvLRCjHeQPtDqs4tVKc4

State confirmed after entry 2026-12-15 — Darstellung der Varianten (95e0986774ac)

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
  weitere Klärung läuft in `STORY-026`.
- Open from 2026-11-24 (eigenes Item) resolved: eigene Story
  `STORY-026`; diese Story hängt von ihr ab.
- Open from 2026-11-24 (Ziel und Kriterium 1) resolved: angepasst auf den
  Sidebar-Eintrag „Filter“ in der Hauptroute „Genetics“ von `molecular-data`.

### Open

- Themen 2 bis 4, nachdem `STORY-026` geklärt ist.

## 2026-11-24 — Umschnitt: Filter wird Feature von `molecular-data`

### Discussed

- Aufbau wie `process-manager`; Begründung und Varianten in den Notizen von
  `STORY-026` (Eintrag 2026-11-24 „Aufbau wie `process-manager`, Stories
  umgeschnitten“).

### Decided

- Diese Story ist das Feature `filter` von `molecular-data`: Sidebar-Eintrag
  „Filter“, `FilterSettings` an `/filterSnvData`, Ergebnis als Tabelle über
  `/getSnvTable`. Ziel und Kriterien sind angepasst.
- Patientenauswahl, Laden (`/loadSnvData`), Backend-Pfade und
  Architektur-Scope gehören zu `STORY-026`.
- Die Entscheidung für den Ordner `variant-filter` ist überholt; das Gerüst
  und der Architektur-Entwurf `plugins/variant-filter` entfallen.

### Open

- Thema 3 (Filteransicht) und Thema 4 (Aufbau der Pages), nach `STORY-026`.

## 2026-11-24 — Rollen werden im Filter gesetzt

### Discussed

- In `STORY-026` lädt man beliebig viele Patienten ohne Rollen. Wer Index,
  Vater und Mutter ist, legt man erst in der Filtermaske fest, aus den
  geladenen Patienten.
- Daten ohne Filter oder für alle Patienten gibt das Backend bisher nicht
  her; Punkt in `STORY-027`.

### Decided

- Open from 2026-11-24 (Wahl von Index und Eltern) resolved: in der
  Filtermaske aus den geladenen Patienten.

## 2026-11-25 — Ablage der Filtereinstellungen aus STORY-026 übernommen

### Discussed

- In `STORY-026` (2026-11-24) entschieden: Fachlicher Zustand liegt im
  Backend; dazu gehören die Rollen und die zuletzt angewendeten
  `FilterSettings` (Architektur-Scope `plugins/molecular-data`, Regel 4).

### Decided

- Open from 2026-11-24 (wo die Filtereinstellungen liegen) resolved: im
  Backend als zuletzt angewendete `FilterSettings`, abgefragt über den
  Endpunkt „aktueller Stand“ (`STORY-027`, Punkt 1); kein Browser-Speicher.
  Sortierung und Filter der Ergebnistabelle: URL oder nicht gespeichert.

## 2026-11-30 — Folgen des Backends 0.13.1

### Discussed

- Die Tabelle ohne Filter und für alle Patienten ist im Backend umgesetzt: Die
  Quelle folgt der Sitzung (`loaded`, nach dem Filtern `filtered`); Reset mit
  `POST /filterSnvData` und Body `null`; kein Parameter `source`.
- Spaltenschlüssel haben eine Gruppe (`variant:<name>`, `general:<annotation>`,
  `specific:<patient-uuid>:<annotation>`); Schlüssel ohne Gruppe sind `400`.
  Die Seite hat `variant_ids`; `raw_data` hat das erste Vorkommen je Patient.
- `mode_of_inheritance` bleibt Pflicht, `NONE` fehlt (Backend `STORY-010`).

### Open

- Umgang mit dem fehlenden `NONE` und die Spaltenschlüssel der geteilten
  Tabelle; zu klären, wenn `STORY-025` geplant wird.

## 2026-12-03 — Typ `FilterSettings` ist hier festzulegen

### Discussed

- `TASK-128` (`STORY-026`) hat den Typ `SnvFilterState` mit `settings: Record<string, unknown>` angelegt, weil `getSnvState` die zuletzt angewendeten Einstellungen durchreicht. Der Inhalt von `FilterSettings` gehört zu `filterSnvData` und damit zu dieser Story.
- Bisher steht in keinem Item von `STORY-025`, wer den Typ festlegt: Die Story hat noch keine Tasks und keine Spec.

### Decided

- Der Typ `FilterSettings` wird in dieser Story festgelegt, und zwar in dem Task, der `filterSnvData` anbindet (Typen der Anfrage). Er ersetzt dann `Record<string, unknown>` in `SnvFilterState.settings`. Wenn die Story in Tasks geschnitten wird, steht das in der Spec dieses Tasks und in dessen Abschlusskriterien.

### Open

- Zuschnitt der Tasks und die Spec dieser Story (Thema 3 und 4); der Owner entscheidet, wann.

## 2026-12-04 — Teilung: Filtermaske in eigene Story

### Discussed

- Die Story umfasste Filtermaske und Ergebnistabelle. Der Owner teilt sie.
- Der Sidebar-Eintrag „Filter“ und das Feature `filter` bestehen schon (`TASK-127`, `STORY-026`).

### Decided

- Diese Story bleibt für die Tabelle; Titel, Ziel und Abschlusskriterien sind darauf zugeschnitten.
- Die neue Story `STORY-030` übernimmt: Filtermaske, `FilterSettings` (Typ, `filterSnvData`, Reset), Rollen aus den geladenen Patienten, `NONE`, CNV- und gnomAD-Schalter, Aufbau der Pages. Die Notizen dazu sind dort übertragen.
- Diese Story hängt von `STORY-030` ab, weil die Tabelle auf der Seite der Maske sitzt.

### Open

- Open from 2026-11-24 (Thema 3 Filteransicht, Thema 4 Aufbau der Pages), 2026-11-30 (`NONE`), 2026-11-24 (CNV- und gnomAD-Schalter), 2026-12-03 (Typ `FilterSettings`) moved to `STORY-030`.
- Spalten, Spaltenschlüssel und UTF-8-Filter der Tabelle bleiben hier offen.

## 2026-12-15 — Darstellung der Varianten

### Discussed

- Vorbild Emedgene (Illumina): Kandidatenliste, volle Variantentabelle mit Spaltengruppen, Detailseite mit Belegen. Übernommen wird die Trennung von Übersicht und Detail sowie Spaltengruppen.
- Das alte Format von `getSnvTable` (`raw_data`, normalisiert) zwang die UI zum Zusammensetzen und zur eigenen Zuordnung `general`/`specific`. Das Backend liefert jetzt fertige Zeilen und dazu `GET /getSnvColumns` (Pfad, Gruppe, Label, Typ; je Ladegeneration).
- `general`: gilt für alle Patienten, als Liste (Vereinigung; Abweichung meldet `GENERAL_ANNOTATION_MISMATCH`). `specific`: je Patient. Ein Patient ohne Eintrag trägt die Variante nicht (Wildtyp).
- AG-Grid nur als Kopfzeile zu nutzen ist nicht sinnvoll; der Mechanismus (`TableRequest`, Adapter, `filterExpression`) ist aber unabhängig von AG-Grid und lässt sich für eine eigene Kopfzeile über Papern wiederverwenden. Der Adapter muss Spalten als Pfad (Liste) schicken können.
- Mockups: A eigene Route „Varianten“ mit Kopfzeile zum Filtern und Sortieren, B eine Route mit Tabs und kompakten Papern, C Konfiguration der Felder als Slots mit Spalten-Pfaden.

### Decided

- Abhängigkeit von `STORY-030` gestrichen (Owner).
- Gegen das Backend-Plugin auf `Development` entwickeln (Owner).
- Je Variante ein Paper statt Tabelle; Inhalt konfigurierbar (Owner).
- Fehlender Patient vorerst leer; ob „WT“ angezeigt wird, entscheidet der Owner, wenn die Ansicht steht (Owner).
- Alle Annotationen vorerst unverändert anzeigen (Owner).

### Open

- Route oder Tab; Felder des Papers; Quelle der Pathogenität.

