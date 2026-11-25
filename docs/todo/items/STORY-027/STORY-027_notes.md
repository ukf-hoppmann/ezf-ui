# STORY-027 — Backend: Anpassungen an `VariantFilter` für `molecular-data`

## State

- Goal/Status: Spec mit vier Blöcken geschrieben; dient als Auftrag für Sessions im Backend-Repository (2026-11-25)
- Next step: Block 1 (aktueller Stand) im Backend umsetzen; UI baut bis dahin gegen ein Mockup (2026-11-25)
- Open:
  - Teilweises Laden (Patienten ohne Analyse überspringen): aufnehmen oder nicht (2026-11-25)
  - Reihenfolge für Block 3 (Daten ohne Filter, alle Patienten) (2026-11-25)
- Decided:
  - Eigene Story unter `EPIC-005` als Sammelstelle für Backend-Änderungen zu `molecular-data` (2026-11-24)
  - Block 1: Endpunkt „aktueller Stand“ mit geladenen Daten und zuletzt angewendeten `FilterSettings`; UI zuerst mit Mockup (2026-11-24)
  - Block 2: Prüfung auf Variantendaten; bis dahin lädt die UI ungeprüft (2026-11-25)
  - Block 3: Daten ohne Filter und für alle Patienten; Lösung legt das Backend fest (2026-11-25)
  - Block 4: Prüfpunkt UTF-8-Base64 der Tabellenabfrage (2026-11-25)
  - Nach neuem Laden ist der gemerkte Filter leer; fehlgeschlagener Filterlauf ändert ihn nicht (2026-11-25)
- References: Spec `STORY-027_spec.md`; `STORY-026`, `STORY-025`; Backend-Repo `EZF-VariantFilter`

State confirmed after entry 2026-11-25 — Ziel ergänzt, Spec als Auftrag für Backend-Sessions (ae91075adbde)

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
