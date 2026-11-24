# NEW-backend-molecular-data — Backend: Anpassungen an `VariantFilter` für `molecular-data`

## State

- Goal/Status: Angelegt; drei Punkte gesammelt, je Punkt ist die Reihenfolge (Mockup zuerst oder Backend zuerst) noch offen (2026-11-24)
- Next step: Punkte 1 bis 3 mit `STORY-026` genauer klären und je Punkt eine Spec schreiben (2026-11-24)
- Open:
  - Punkt 1: Endpunkt für den geladenen Stand einer Session (was liegt im Cache: Patienten, Generation, Annotationsnamen) (2026-11-24)
  - Punkt 2: Prüfung, für welche Patienten Variantendaten (Analyse) vorliegen (2026-11-24)
  - Punkt 3: Daten ohne Filter und für alle geladenen Patienten abrufen (2026-11-24)
  - Je Punkt: Mockup in der UI zuerst oder Backend zuerst (2026-11-24)
- Decided:
  - Eigene Story unter `EPIC-005` als Sammelstelle für Backend-Änderungen zu `molecular-data` (2026-11-24)
- References: `STORY-026`, `STORY-025`; Backend-Repo `EZF-VariantFilter` (`docs/techdocs/interfaces.md`)

State confirmed after entry 2026-11-24 — Anlage und erste Punkte (95f04ea928b7)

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
