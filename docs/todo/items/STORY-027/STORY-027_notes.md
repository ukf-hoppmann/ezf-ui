# STORY-027 — Backend: Anpassungen an `VariantFilter` für `molecular-data`

## State

- Goal/Status: Stand und Tabelle ohne Filter sind im Backend fertig (VariantFilter 0.13.4, `Development`); Prüfung auf Variantendaten, `NONE` und Umlaut-Test sind dort offen; Beschreibung und Spec angepasst (2026-12-04)
- Next step: Backend-Einträge `STORY-008`, `STORY-010`, `TASK-043`, `TASK-044` verfolgen; UI baut `STORY-026` gegen den echten `getSnvState` (2026-12-04)
- Open:
  - Teilweises Laden: im Backend nicht aufgenommen; bei uns weiter offen, mit Block 2 weniger dringend (2026-11-30)
  - Block 3: `NONE` (Filtern ohne Vererbungsmodus) offen im Backend (`STORY-010`); was bei `NONE` plus Elternteil gilt, ist dort zu entscheiden (2026-11-30)
- Decided:
  - Eigene Story unter `EPIC-005` als Sammelstelle für Backend-Änderungen zu `molecular-data` (2026-11-24)
  - Block 1: Endpunkt „aktueller Stand“ mit geladenen Daten und zuletzt angewendeten `FilterSettings`; UI zuerst mit Mockup (2026-11-24)
  - Block 2: Prüfung auf Variantendaten; bis dahin lädt die UI ungeprüft (2026-11-25)
  - Block 3: Das Backend hat die Quelle aus dem Sitzungsstand gelöst (kein Parameter `source`, Reset mit `null`, Spaltenschlüssel mit Gruppe) (2026-11-30)
  - Block 4: Prüfpunkt UTF-8-Base64 der Tabellenabfrage (2026-11-25)
  - Nach neuem Laden ist der gemerkte Filter leer; fehlgeschlagener Filterlauf ändert ihn nicht (2026-11-25)
  - Ziel und Abschlusskriterien nennen jetzt Erledigtes und Offenes getrennt (2026-12-04)
- References: Spec `STORY-027_spec.md`; `STORY-026`, `STORY-025`; Backend-Repo `EZF-VariantFilter` (Branch `Development`, `STORY-008`, `STORY-010`, `TASK-043`, `TASK-044`, `TASK-047`)

State confirmed after entry 2026-12-04 — Abgleich mit VariantFilter 0.13.4 und Beschreibung angepasst (ad1b5ebb0d78)

## 2026-11-24 — Anlage und erste Punkte

### Discussed

- Aus der Planung von `STORY-026` ergeben sich Lücken im Backend-Plugin
  `VariantFilter` (Stand 0.12.0, Endpunkte `/loadSnvData`,
  `/filterSnvData`, `/getSnvTable`).
- Punkt 1, geladener Stand: Das Backend hält die geladenen Daten im
  Session-Cache, bietet aber keinen Endpunkt, der sagt, was geladen ist.
  Nach einem Neuladen der Seite weiß die UI das nicht mehr.
- Punkt 2, Variantendaten vorhanden: Die Liste möglicher Patienten sind die
  Patienten des Plugins `patient`. Ob zu einem Patienten Varianten
  (Analysen) vorliegen, ist vorher nicht prüfbar. Bis dahin lädt die UI
  ungeprüft. Achtung: Fehlt einem der gewählten Patienten die Analyse, bricht
  das Backend den ganzen Ladevorgang ab (`not_loaded`, Warnung
  `NO_ANALYSIS_FOUND` je betroffenem Patienten).
- Punkt 3, Daten ohne Filter: `/filterSnvData` filtert immer mit dem
  Vererbungsfilter (`mode_of_inheritance` ist Pflicht, die Factory legt den
  MOI-Filter immer an) und wertet nur Varianten des Index aus.
  `/getSnvTable` braucht einen gelaufenen Filter
  (`filtered_result_not_found`). Die geladenen Daten ungefiltert oder für
  alle Patienten zu zeigen, geht damit nicht.

### Decided

- Sammelstelle als eigene Story unter `EPIC-005`.
- Je Punkt wird entschieden, ob die UI zuerst mit Mockups arbeitet oder das
  Backend zuerst nachzieht.

### Open

- Punkte 1 bis 3 und je Punkt die Reihenfolge.

## 2026-11-24 — Punkt 1 erweitert: Backend ist die Wahrheit

### Discussed

- In `STORY-026` entschieden: Das Backend ist die Wahrheit für den
  fachlichen Zustand; alle Tabs einer Session zeigen denselben Stand, die UI
  hält keine Kopie im Browser.

### Decided

- Punkt 1 wird: Endpunkt „aktueller Stand“ der Session mit geladenen
  Patienten (samt Analyse), Generation, Annotationsnamen und den zuletzt
  angewendeten `FilterSettings` (oder keinen). Das Backend merkt sich dafür
  die zuletzt angewendeten `FilterSettings` je Session.
- Reihenfolge für Punkt 1: Die UI baut zuerst gegen ein Mockup, das Backend
  zieht nach.

## 2026-11-25 — Ziel ergänzt, Spec als Auftrag für Backend-Sessions

### Discussed

- Der Owner will die Backend-Änderungen als Grundlage für eigene Sessions im
  Backend: je Thema, was die UI macht, was im Backend fehlt, welche
  Endpunkte die UI sich wünscht.
- Ergänzt wurden ein Prüfpunkt (UTF-8-Base64 der Tabellenabfrage, aus
  `STORY-025`) und der Vorschlag „teilweises Laden“ (Patienten ohne Analyse
  überspringen), über den noch nicht entschieden ist.

### Decided

- Ziel ergänzt: Das Backend merkt sich je Session die zuletzt angewendeten
  Filtereinstellungen für den Endpunkt „aktueller Stand“.
- Spec `STORY-027_spec.md` mit Blöcken 1 bis 4: aktueller Stand
  (`getSnvState`), Prüfung auf Variantendaten (`checkSnvAvailability`),
  Daten ohne Filter und für alle Patienten, Prüfpunkt Umlaute. Namen der
  Endpunkte sind Vorschläge.
- Nach einem neuen Laden ist der gemerkte Filter leer; ein fehlgeschlagener
  Filterlauf ändert ihn nicht.

### Open

- Teilweises Laden: aufnehmen oder nicht.
- Reihenfolge (Mockup oder Backend zuerst) für Block 3.

## 2026-11-30 — Abgleich mit dem Backend 0.13.1

### Discussed

- Die Docs des Backends (Branch `Development`, Version 0.13.1; `main` ist
  älter) wurden gegen die Spec geprüft.
- Block 1 ist wie beauftragt umgesetzt (`GET /getSnvState`, `loading` immer
  vorhanden). Block 3 (Tabelle ohne Filter, alle Patienten) ist umgesetzt, aber
  mit anderer Lösung als vorgeschlagen: Quelle aus dem Sitzungsstand statt
  Parameter `source`; Reset über `POST /filterSnvData` mit `null`; eine Zeile
  je Variante; Spaltenschlüssel mit Gruppe (`variant:`, `general:`,
  `specific:<uuid>:`); `filtered_result_not_found` entfällt.
- Offen im Backend: Block 2 (`STORY-008`), `NONE` für den Vererbungsmodus
  (`STORY-010`), Umlaute (`TASK-043`, `TASK-044`). Neu und ohne UI-Block:
  Einstellung `annotations.patient_specific` (sonst `500
  variant_filter_configuration_invalid`), Warnungen ohne Patient, neue
  Warnungscodes, `TASK-047` (neueste Analyse).

### Decided

- Spec `STORY-027_spec.md` hat einen Abschnitt „Stand der Umsetzung“ und die
  Blöcke tragen ihren Stand.

### Open

- Wie die UI mit dem noch fehlenden `NONE` umgeht (siehe `STORY-025`).

## 2026-12-04 — Abgleich mit VariantFilter 0.13.4 und Beschreibung angepasst

### Discussed

- Neuester Branch ist `Development` (0.13.4); `main` ist älter. Gegenüber
  0.13.1 sind die offenen Punkte unverändert: Es gibt keinen
  `checkSnvAvailability`, kein `NONE` und keinen Umlaut-Test; die Backend-Einträge
  `STORY-008`, `STORY-010`, `TASK-043`, `TASK-044` stehen dort auf „Open“.
  0.13.4 ergänzt nur kompatible Felder (Anzeigefelder des Patienten).
- Block 4 erklärt: Die UI schickt den Tabellenfilter als Base64 von UTF-8; das
  Backend dokumentiert Latin-1 (`btoa`). Ob Umlaute (z. B. „Müller“) richtig
  ankommen, ist nicht belegt.

### Decided

- Ziel, Abschlusskriterien und Summary der Story nennen Erledigtes (Stand,
  Tabelle ohne Filter) und Offenes (Block 2, `NONE`, Block 4) getrennt.
- Spec: Stand 2026-12-04 und ein Beispiel zu Block 4 ergänzt.
