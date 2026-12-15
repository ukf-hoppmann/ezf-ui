# NEW-settings-files — Plugin-Einstellungen aus eigenen Dateien

## State

- Goal/Status: Spec zur Prüfung durch den Owner geschrieben; nichts umgesetzt (2026-12-15)
- Next step: Owner prüft die Spec, gibt die Regeländerung (plugins 3.2, core-Scope) frei; dann umsetzen (2026-12-15)
- Open:
  - Form bei mehreren Dateien: Vorschlag Objekt `settingsFiles: { Name: Pfad }`; Alternative Liste von Dateien (2026-12-15)
  - Freigabe der Änderung an Regel plugins 3.2 und am Core-Scope (2026-12-15)
  - Ort der Dateien: neben `plugins.json` (`public/`), Pfad relativ dazu (2026-12-15)
- Decided:
  - Weg 1: Der Core löst die Datei auf und übergibt den Inhalt als `settings` an das Plugin (Owner, 2026-12-15)
  - `plugins.json` soll nur klären, welche Plugins und Features an sind (Owner, 2026-12-15)
- References: Spec NEW-settings-files_spec.md; Task `TASK-154`; Epic `EPIC-001`

State confirmed after entry 2026-12-15 — Wohin mit den Spalten-Einstellungen (74d56b5013ca)

## 2026-12-15 — Wohin mit den Spalten-Einstellungen

### Discussed

- Auslöser: Die Slots der Variantenansicht (`variantPaper`, `TASK-154`) stehen unter `plugins.molecular-data.settings` in `plugins.json`. Der Owner will dafür eine zweite Datei; `plugins.json` soll nur Plugins und Features festlegen.
- Konflikt mit den Regeln: Regel plugins 3.2 legt Einstellungen unter `plugins.<id>.settings` fest, und laut Core-Scope liest nur der Core Konfiguration (Plugins kein `fetch`, keine eigenen Config-Dateien).
- Optionen: (1) Der Core lädt Dateien, auf die `plugins.json` verweist, und setzt sie als `settings` ein; (2) der Adapter des Plugins lädt die Datei selbst (verletzt die Regeln, Laden und Fehler im Plugin); (3) es bleibt in `plugins.json`. Empfehlung: (1), weil Plugins unverändert bleiben und alle Plugins profitieren.
- Mehrere Dateien: (a) Liste `settingsFiles: ["a.json", "b.json"]`, die zusammengeführt wird: bei gleichen Schlüsseln unklar, welche Datei gilt, und der Name der Einstellung steht nicht an der Stelle des Verweises; (b) Objekt `settingsFiles: { "variantPaper": "…json" }`: jede Datei ist der Wert genau einer Einstellung, keine Zusammenführung, ein Konflikt mit `settings` ist leicht zu erkennen. Empfehlung: (b).

### Decided

- Weg 1 (Owner). Die Form (b) ist mein Vorschlag und in der Spec so geschrieben; Freigabe offen.

### Open

- Form bei mehreren Dateien, Freigabe der Regeländerung, Ort der Dateien (siehe Kopf).
