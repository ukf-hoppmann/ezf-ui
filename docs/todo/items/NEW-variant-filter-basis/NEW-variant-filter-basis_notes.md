# NEW-variant-filter-basis — VariantFilter: Einhängen, Backend-Anbindung und Filteransicht

## State

- Goal/Status: Planung begonnen; Plugin-Gerüst `src/plugins/variant-filter/` und Architektur-Entwurf `plugins/variant-filter` liegen vor (2026-11-24)
- Next step: Thema 1 klären: Einhängen als Hauptroute „Genetics“ mit Sidebar-Eintrag „Filter“ (2026-11-24)
- Open:
  - Thema 1: Einhängen (Route „Genetics“, Sidebar „Filter“), Namen von Route und Slot (2026-11-24)
  - Thema 2: Backend-Pfade der Endpunkte planen und in die Architektur schreiben; Basispfad des Backends unbekannt (2026-11-24)
  - Thema 3: Filteransicht bauen (2026-11-24)
  - Thema 4: Aufbau der Pages (2026-11-24)
  - Ob das Plugin `patient` voraussetzt und wie Vater und Mutter gewählt werden (2026-11-24)
  - Wo die Filtereinstellungen liegen (Store, URL oder beides) (2026-11-24)
  - Welche Spalten die Ergebnistabelle zeigt; im Backend offen als TASK-033 (2026-11-24)
  - Ob CNV- und gnomAD-Schalter anfangs ausgeblendet oder gesperrt sind (Backend antwortet mit 400) (2026-11-24)
  - Ob der UTF-8-Base64-Filter der geteilten Tabelle im Backend richtig ankommt (2026-11-24)
  - Freigabe des Architektur-Entwurfs `plugins/variant-filter` (2026-11-24)
- Decided:
  - Plugin-ID und Ordner `variant-filter` (kebab-case, Regel 1.3 von `plugins.md`) (2026-11-24)
  - Visualisierung der genetischen Daten kommt später, nicht in dieser Story (2026-11-24)
  - Reihenfolge der Planung: Einhängen, Backend-Pfade, Filteransicht, Aufbau der Pages (2026-11-24)
- References: Architektur `docs/development/architecture/plugins/variant-filter.md`; Backend-Repo `EZF-VariantFilter` (`docs/techdocs/interfaces.md`, `docs/development/interfaces/`)

State confirmed after entry 2026-11-24 — Themenplan und Ausgangslage (cb72d725eb70)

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
