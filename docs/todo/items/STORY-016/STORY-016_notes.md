# STORY-016 — Builder: Eingabemuster für Felder ohne sichtbare Regex

## State

- Goal/Status: Offen, zurückgestellt: das Backend speichert keine Regex; Owner klärt im Team, ob die Story umgesetzt wird (2026-11-05)
- Next step: Entscheidung des Teams abwarten (Erinnerung `note:NOTE-013`, 17.11.2026); bei Ja Speicherort festlegen, dann Themen 1, 3, 4 entscheiden, Spec anpassen, `TASK-087` planen (2026-11-05)
- Open:
  - Ob die Story umgesetzt wird; Owner klärt im Team (2026-11-05)
  - 5 Speicherort der Regex: Feld-Optionen mit Wert, wie beim Höchstdatum (Owner-Richtung 2026-12-08), statt Spalten; Optionsnamen offen (2026-12-08)
  - Höchstdatum: Umsetzung über Feld-Optionen (`field_options` mit `value`) wird geplant; Form des Werts, Optionsname und Anlage im Backend offen (2026-12-08)
  - 1 Ein benanntes Muster trägt Sperre und Prüfung als Paar (wie die PIZ im Altcode); Ziel und Abschlusskriterien der Story („sperrt oder prüft“) wären dann anzupassen (2026-11-05)
  - 3 Musterliste in den Plugin-Einstellungen: `patterns` mit `{ id, label: { de, en, fr }, restriction?, validation? }`; ungültige Regex weglassen und loggen oder Plugin aus; Label übersetzt oder ein Text (2026-11-05)
  - 4 Abschnitt `PatternSetting`, eine Aktion `setFieldPattern` für alle Bausteine, Prüffunktion `meetsPattern` aus dem ProcessManager öffentlich (2026-11-05)
- Decided:
  - Zusatzinfos eines Felds (Höchstdatum, später Regex) werden über Feld-Optionen und deren Werte gespeichert; als allgemeiner Mechanismus in der Architektur zu beschreiben (2026-12-08)
  - Start mit dem Höchstdatum, weil die Umsetzung für alle gleich wird (2026-12-08)
  - Story zurückgestellt, bis das Team über Backend-Unterstützung entschieden hat (2026-11-05)
  - Eingabemuster zunächst nur für Textfelder (`str`); die Komponente bleibt allgemein, damit sie an andere Feldtypen gehängt werden kann (2026-11-05)
- References: `TASK-081` (Thema 4.3), Spec `STORY-017` Abschnitt 8, `TASK-096`, `note:NOTE-013`, `src/plugins/process-manager/replaceFieldValue.ts`, `validateForm.ts`, Altcode `PatientCoreToForm.ts`

State confirmed after entry 2026-12-08 — Speicherort über Feld-Optionen (9654a2365f7c)

## 2026-12-08 — Speicherort über Feld-Optionen

### Discussed

- Prüfung des Höchstdatums im Code: Builder setzt `restriction_dateField_min_date` (`setMaxDate`), die Engine liest es nur für `date` (`maxDate`, HTML-Attribut `max`); `datetime` wird angeboten, aber nicht ausgewertet; `validateForm` kennt kein Datum, es gibt also keine Prüfung beim Speichern. Das Backend verwirft den Wert.
- Owner: Start mit dem Höchstdatum, weil die Umsetzung für Regex und Datum gleich wird. Gespeichert wird über die vorhandenen Feld-Optionen und deren Werte (bisher `child_formvalue_label`, `unique_fieldvalue`, `required_field`, `single_child_formvalue`, `bool_preset_*`; `child_formvalue_label` trägt einen Wert als JSON `{ active, inactive }`).
- Owner will dies als allgemeinen Mechanismus in der Architektur beschrieben haben, damit er bei künftigen Aufgaben dieser Art erkannt wird.

### Decided

- Zusatzinfos eines Felds laufen über Feld-Optionen mit Wert (siehe Kopf). Verworfen damit: Spalten in `fields` (Vorschlag a vom 2026-11-05) als Speicherort.

### Open

- Form des Werts, Optionsnamen, Anlage der Optionen im Backend, Abbildung auf die Attribute des Frontends (Vorschlag im Chat 2026-12-08).
