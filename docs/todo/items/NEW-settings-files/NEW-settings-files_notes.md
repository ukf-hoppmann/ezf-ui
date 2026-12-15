# NEW-settings-files — Plugin-Einstellungen aus eigenen Dateien

## State

- Goal/Status: Umgesetzt nach Spec; Build, Lint und alle Tests grün (3111); `public/plugins.json` nutzt `settingsFiles` für `variantPaper` (2026-12-15)
- Next step: Owner prüft im Browser (Varianten-Seite mit Datei, Datei kaputt) und bestätigt (2026-12-15)
- Open:
  - Keine (2026-12-15)
- Decided:
  - Spec geprüft, Objekt-Form `settingsFiles: { Name: Pfad }` freigegeben, Umsetzung beauftragt; die Regeländerungen (plugins 3.2, Core-Scope) gelten damit als freigegeben (Owner, 2026-12-15)
  - Der Core trägt `settingsProblem` und `settingsFrom` am Plugin-Eintrag ein; `createPluginRegistry` setzt daraus den Status `failed`. Das weicht vom Satz „Registry ändert sich nicht“ der Spec ab, ist aber nötig, damit ein Dateifehler nur sein Plugin trifft; die Spec ist angepasst (2026-12-15)
  - Der Pfad der Dateien gilt als `/<pfad>`, also neben `/plugins.json`; die Quelle ist über `settingsSource` austauschbar (2026-12-15)
  - Weg 1: Der Core löst die Datei auf und übergibt den Inhalt als `settings` an das Plugin (Owner, 2026-12-15)
  - `plugins.json` soll nur klären, welche Plugins und Features an sind (Owner, 2026-12-15)
- References: Spec NEW-settings-files_spec.md; Task `TASK-154`; Epic `EPIC-001`

State confirmed after entry 2026-12-15 — Umsetzung (95883c6869e4)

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

## 2026-12-15 — Umsetzung

### Discussed

- Ein Dateifehler soll nur sein Plugin treffen, die Dateien werden aber vor der Registry geladen. Der Lader meldet deshalb das Problem am Eintrag (`settingsProblem`), die Registry setzt den Status. Alternative wäre ein Fehler der ganzen Auswahl gewesen; das hätte die App gestoppt und der Spec widersprochen.
- Die Beispiel-Config verweist auf `molecular-data/variantPaper.json`; die Beispieldatei liegt in `public/`.

### Decided

- Siehe Kopf; Beispieldatei `public/molecular-data/variantPaper.json` gleicht `defaultPaperLayout` (ein Test prüft das).
