# STORY-025 — molecular-data: Ergebnistabelle für SNV-Daten

## State

- Goal/Status: Ziel auf Paper umgestellt; Tasks geschnitten: `TASK-154` (Paper, Konfiguration, Seiten; Spec bestätigt bis auf Zustandstabelle), danach Kopfzeile, „+ Filter“, Kopf (2026-12-15)
- Next step: `TASK-155` (Kopfzeile) klären und umsetzen; Zustandstabelle im Scope für Filter und Sortierung anpassen lassen (2026-12-18)
- Open:
  - Neue Zeilen der Zustandstabelle im Scope `molecular-data` (Spalten, Seite und Größe, Paper-Konfiguration): Freigabe offen (2026-12-15)
  - Pathogenität, gnomAD, ClinVar: liefert das Backend noch nicht; Quelle offen (2026-12-15) — Testdaten des Backends haben jetzt gnomAD, ClinVar, OMIM, ACMG, CADD, REVEL, SpliceAI und interne Häufigkeit; die echte Quelle bleibt offen (2026-12-15)
  - Ob „Wildtyp“ (fehlender Patient) später angezeigt wird; vorerst leer (2026-12-15)
  - Große und kompakte Paper umschaltbar; vorerst nur groß (2026-12-15)
  - Ob der UTF-8-Base64-Filter im Backend richtig ankommt; Backend `TASK-043` offen (2026-11-24)
- Decided:
  - Spaltenfilter und Sortierung (`TASK-155`, `TASK-156`) liegen in einem Store-Slice von `molecular-data`, nicht in der URL; eine Sortierung (Owner, 2026-12-18)
  - Grundansicht in `variantPaper.json`: Variante in einer Zeile (`chr1:100.001 A>G`, darunter Typ), Gen mit c./p. und Transkript, Folge mit Flags (Positivliste, Tumorsuppressor, Onkogen, Hotspot), Zygotie je Patient; neue Feldoptionen `inline`, `prefix`, `suffix` (2026-12-15)
  - Standardlayout um Slots Häufigkeit (gnomAD AF, popmax, hom, intern), ClinVar (Einstufung farbig, Review-Status), OMIM (Erbgang, Phänotyp) und ACMG · Vorhersage (ACMG-Klasse farbig, CADD, REVEL, SpliceAI) erweitert; `prefix`/`suffix` auch je Sprache (2026-12-15)
  - Zygotie farbig wie im Mockup (`hom` primary, `het` info, `loh` warning), fehlender Patient als gestricheltes leeres Kästchen ohne Text; Optionen `colors`, `emptyDashed` (2026-12-15)
  - Patient im Paper: eine Spalte je Patient mit den konfigurierten Feldern; Filtern je Feld (2026-12-15)
  - Positionen und Zahlen mit Tausendertrennung der Sprache (2026-12-15)
  - Seitengröße wählbar wie in AG-Grid (10, 25, 50, 100; Standard 25), Seite und Größe in der URL (2026-12-15)
  - Ziel der Story: Paper statt `DataTable`; Tasks `TASK-154`, Kopfzeile mit Filtern, „+ Filter“, Kopf mit geladenen Patienten (2026-12-15)
  - Eigene Route „Varianten“ im Sidebar; der Filter wird keine eigene Route, das klären wir später (2026-12-15)
  - Je Variante ein Paper (groß) mit den wichtigsten Angaben; Kopf der Seite zeigt, wer geladen ist und wie viele Varianten es gibt (2026-12-15)
  - Felder und Labels des Papers kommen aus einer Konfiguration; nur der Adapter liest sie, damit sie später ein API-Endpunkt ersetzen kann (2026-12-15)
  - Kopfzeile erhält die konfigurierten Spalten und filtert und sortiert wie AG-Grid; alle übrigen Spalten sind über „+ Filter“ zu- und abschaltbar. Gilt nur für Spaltenfilter; Filter aus `POST /filterSnvData` sind unabhängig (2026-12-15)
  - Qualität (Reads) nicht im Paper; c./p., Folge, gnomAD, ClinVar, Pathogenität ja, soweit geliefert (2026-12-15)
  - Keine Abhängigkeit mehr von `STORY-030` (2026-12-15)
  - Spalten aus `GET /getSnvColumns`, Zeilen aus `GET /getSnvTable` (`variant`, `general`, `specific`); Spalten als Pfad (JSON-Liste) (2026-12-15)
  - Basis ist das Backend-Plugin `VariantFilter` auf `Development` (2026-12-15)
  - Keine AG-Grid-Tabelle; Seiten, Filtern und Sortieren über `TableRequest` und Adapter der geteilten Tabelle (2026-12-15)
  - Alle Annotationen vorerst so, wie sie kommen; ein fehlender Patient bleibt leer (Wildtyp) (2026-12-15)
  - Visualisierung der genetischen Daten kommt später, nicht in dieser Story (2026-11-24)
  - Die Quelle folgt der Sitzung (`loaded`, nach dem Filtern `filtered`), kein Parameter `source` (2026-11-30)
- References: Task `TASK-154`; Story `STORY-026`, `STORY-027`, `STORY-030`, `EPIC-004`; Backend-Repo `EZF-VariantFilter` (`docs/techdocs/interfaces.md`, `docs/development/interfaces/table-view.md`); Mockups: https://claude.ai/artifact/3qRvLRCjHeQPtDqs4tVKc4

State confirmed after entry 2026-12-18 — Ablage von Filter und Sortierung der Kopfzeile (3a0ce9706b53)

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

## 2026-12-15 — Layout A, Kopfzeile, Konfiguration

### Discussed

- Route oder Tabs: Route gibt jeder Ansicht eine URL und passt zu Features und Unterrouten der Plugins; Tabs halten alles auf einer Seite. Empfehlung: Route.
- Kopfzeile und „+ Filter“: Die Kopfzeile filtert die sichtbaren Spalten direkt; alle übrigen Spalten aus `/getSnvColumns` werden über „+ Filter“ als Chip zugeschaltet.
- Konfiguration: Slots mit Spalten-Pfaden und Labels. Damit sie später vom Backend kommen kann, liest nur der Adapter sie (heute Datei, später Endpunkt).
- Patient im Paper, zwei Möglichkeiten: (a) eine Spalte je Patient mit allen konfigurierten Feldern untereinander – schmal, aber höher; (b) je Patient und Feld eine Spalte – flach, aber sehr breit (3 Patienten × n Felder). Vorschlag: Anzeige wie (a) mit höchstens 2–3 Feldern aus der Konfiguration; Filtern und Sortieren immer je Feld (die Daten sind je Feld eine Spalte), die Kopfzelle „Index“ bietet die Felder zur Auswahl.

### Decided

- Layout A, eigene Route „Varianten“; der Filter wird keine eigene Route (Owner).
- Felder und Labels konfigurierbar, Zugriff nur über den Adapter (Owner).
- Kopfzeile filtert wie AG-Grid; übrige Spalten über „+ Filter“; unabhängig von `POST /filterSnvData` (Owner).
- Vorerst nur große Paper (Owner).
- Qualität nicht im Paper, die übrigen Werte ja (Owner).
- Kopf der Seite: wer geladen ist und wie viele Varianten es gibt (Owner).

### Open

- Patient im Paper: (a) oder (b).
- Quelle für Pathogenität, gnomAD, ClinVar.

## 2026-12-15 — Zuschnitt: erster Task

### Discussed

- Der Owner will die Story in Tasks schneiden. Erster Task ist nur die „Tabelle“ aus Papern, konfigurierbar; Filter und die übrige Anzeige folgen später.

### Decided

- Erster Task `TASK-154`: Seite „Varianten“, Paper je Variante, Konfiguration über einen Adapter, Seiten (Owner).
- Spaltenfilter, Sortierung, „+ Filter“ und der Kopf mit den geladenen Patienten gehören nicht in diesen Task (Owner).

### Open

- Spec von `TASK-154` vom Owner prüfen lassen.
- Ziel der Story anpassen (Paper statt `DataTable`).

## 2026-12-15 — Spec `TASK-154` geprüft, Story neu gefasst

### Discussed

- Owner prüft die Punkte der Spec: Form der Konfiguration, Patienten-Spalte, Zahlenformat, Seitengröße, Zustandstabelle.

### Decided

- Form der Konfiguration (Slots, Felder, Labels, Darstellung) passt (Owner).
- Patienten-Spalte: ein Slot je Patient mit Feldern untereinander passt vorerst (Owner).
- Positionen mit Tausendertrennung, weil besser lesbar (Owner); Spec angepasst.
- Seitengröße wählbar wie in AG-Grid (Owner); Spec: 10, 25, 50, 100, Standard 25, `size` in der URL.
- Ziel und Abschlusskriterien der Story auf Paper umgeschrieben; drei weitere Tasks angelegt (Owner).

### Open

- Zustandstabelle des Scopes: Owner wollte erklärt bekommen, worum es geht; Freigabe offen.


## 2026-12-18 — Ablage von Filter und Sortierung der Kopfzeile

### Discussed

- Die Zustandstabelle des Scopes nennt für Sortierung und Filter der Ergebnistabelle „URL oder nicht gehalten“. Verglichen wurden URL (übersteht Neuladen und Link, geht beim Seitenwechsel verloren) und Store-Slice im Speicher (übersteht den Wechsel nach „Filter“ und zurück, nicht das Neuladen). Details in `TASK-155`.

### Decided

- Store-Slice (Owner): Der Wechsel zu „Filter“ und zurück ist häufiger als ein Neuladen; Links teilen ist nicht nötig. Gilt für `TASK-155` und `TASK-156`.
- Genau eine Sortierung (Owner).

### Open

- Zeile der Zustandstabelle im Scope anpassen; Freigabe des Owners.
