# STORY-016 — Builder: Eingabemuster für Felder ohne sichtbare Regex

## State

- Goal/Status: Offen, zurückgestellt: das Backend speichert keine Regex; Owner klärt im Team, ob die Story umgesetzt wird (2026-11-05)
- Next step: Mechanismus Feld-Optionen mit Wert klären (Themen 6–9 im Eintrag 2026-12-08), dann Task für Datumsgrenzen anlegen; Regex danach (2026-12-08)
- Open:
  - Ob die Story umgesetzt wird; Owner klärt im Team (2026-11-05)
  - 5 Speicherort der Regex: Feld-Optionen mit Wert, wie beim Höchstdatum (Owner-Richtung 2026-12-08), statt Spalten; Optionsnamen offen (2026-12-08)
  - 6 Zentrale Funktionen: Lesen `optionValues` und öffentliches `hasOption` im ProcessManager, generisches Schreiben `setOptionValues` im Builder; `isOptionOn` des Builders entfällt (2026-12-08)
  - 7 Datum: Unter- und Obergrenze statt nur Höchstdatum; gleiche Optionen später für `integer`/`float` (2026-12-08)
  - 8 Namen: `min_fieldvalue`, `max_fieldvalue`; Regex `regex_restriction`, `regex_validation` (2026-12-08)
  - 9 Ob das Backend neue Optionsnamen und beliebige Texte in `value.active` annimmt; Speichern nur gegen simuliertes Backend getestet (2026-12-08)
  - 1 Ein benanntes Muster trägt Sperre und Prüfung als Paar (wie die PIZ im Altcode); Ziel und Abschlusskriterien der Story („sperrt oder prüft“) wären dann anzupassen (2026-11-05)
  - 3 Musterliste in den Plugin-Einstellungen: `patterns` mit `{ id, label: { de, en, fr }, restriction?, validation? }`; ungültige Regex weglassen und loggen oder Plugin aus; Label übersetzt oder ein Text (2026-11-05)
  - 4 Abschnitt `PatternSetting`, eine Aktion `setFieldPattern` für alle Bausteine, Prüffunktion `meetsPattern` aus dem ProcessManager öffentlich (2026-11-05)
- Decided:
  - Die UI liest Zusatzinfos direkt als Feld-Option mit Wert (wie `required_field`, `child_formvalue_label`); keine Umsetzung auf eigene Attribute beim Laden und Speichern; `restriction_dateField_min_date` und die Regex-Attribute entfallen (2026-12-08)
  - Zusatzinfos eines Felds (Höchstdatum, später Regex) werden über Feld-Optionen und deren Werte gespeichert; als allgemeiner Mechanismus in der Architektur zu beschreiben (2026-12-08)
  - Start mit dem Höchstdatum, weil die Umsetzung für alle gleich wird (2026-12-08)
  - Story zurückgestellt, bis das Team über Backend-Unterstützung entschieden hat (2026-11-05)
  - Eingabemuster zunächst nur für Textfelder (`str`); die Komponente bleibt allgemein, damit sie an andere Feldtypen gehängt werden kann (2026-11-05)
- References: `TASK-081` (Thema 4.3), Spec `STORY-017` Abschnitt 8, `TASK-096`, `note:NOTE-013`, `src/plugins/process-manager/replaceFieldValue.ts`, `validateForm.ts`, Altcode `PatientCoreToForm.ts`

State confirmed after entry 2026-12-08 — Weg: UI an die Backend-Struktur anpassen (28fd2cb19eb5)

## 2026-12-08 — Speicherort über Feld-Optionen

### Discussed

- Prüfung des Höchstdatums im Code: Builder setzt `restriction_dateField_min_date` (`setMaxDate`), die Engine liest es nur für `date` (`maxDate`, HTML-Attribut `max`); `datetime` wird angeboten, aber nicht ausgewertet; `validateForm` kennt kein Datum, es gibt also keine Prüfung beim Speichern. Das Backend verwirft den Wert.
- Owner: Start mit dem Höchstdatum, weil die Umsetzung für Regex und Datum gleich wird. Gespeichert wird über die vorhandenen Feld-Optionen und deren Werte (bisher `child_formvalue_label`, `unique_fieldvalue`, `required_field`, `single_child_formvalue`, `bool_preset_*`; `child_formvalue_label` trägt einen Wert als JSON `{ active, inactive }`).
- Owner will dies als allgemeinen Mechanismus in der Architektur beschrieben haben, damit er bei künftigen Aufgaben dieser Art erkannt wird.

### Decided

- Zusatzinfos eines Felds laufen über Feld-Optionen mit Wert (siehe Kopf). Verworfen damit: Spalten in `fields` (Vorschlag a vom 2026-11-05) als Speicherort.

### Open

- Form des Werts, Optionsnamen, Anlage der Optionen im Backend, Abbildung auf die Attribute des Frontends (Vorschlag im Chat 2026-12-08).

## 2026-12-08 — Weg: UI an die Backend-Struktur anpassen

### Discussed

- Mein erster Vorschlag: Attribute im Frontend behalten und beim Laden/Speichern auf Optionen umsetzen. Owner fragt, warum nicht die UI an die Backend-Struktur angepasst wird.
- Antwort: Der Umweg spart kurzfristig Änderungen, schafft aber zwei Darstellungen und eine Umsetzungstabelle. Alle anderen Einstellungen (`required_field`, `unique_fieldvalue`, `bool_preset_*`, `single_child_formvalue`, `child_formvalue_label`) liest die UI schon direkt aus `field_options`; nur Höchstdatum und Regex sind Attribute aus dem Altcode.
- Owner fragt: einheitlich? zentrale Methode? Range beim Datum? Optionsnamen? Wie werden Werte gespeichert, ist `child_formvalue_label` integriert?
- Befund: `child_formvalue_label` ist integriert. Der Builder schreibt `value: { active: [Feld-Ids], inactive: [früher gewählte] }` (`setChildLabelFields`) und sendet es in `field_options` mit `persistProcessTemplate`; das echte Backend liefert es so zurück (`tests/helpers/templateTreeAnswers.ts`, aus echten Antworten) und bildet daraus die Labels der Einträge (`TASK-120`). Das Speichern ist nur gegen ein simuliertes Backend getestet.
- Befund: Lesen ist doppelt gebaut: `hasOption` im ProcessManager (intern, `fields/fieldOptions.ts`) und `isOptionOn` im Builder (`model/fieldInfo.ts`); Schreiben mit Wert nur als Sonderfall `setChildLabelFields`.
- 6 Vorschlag: zentrale Funktionen; je neue Option nur: Eintrag in `FieldOptionType`, Auswertung in der Engine, Einstellung im Builder.
- 7 Vorschlag: Unter- und Obergrenze als zwei Optionen; eine Spanne ist beide gesetzt; Wert `today` oder `YYYY-MM-DD`; gilt für `date` und `datetime` (Tag); Builder prüft min ≤ max; später auch für Zahlen. Relative Grenzen (z. B. „vor 1 Jahr“, „nach Feld X“) nicht jetzt.
- 8 Vorschlag: Namen im Stil von `unique_fieldvalue`: `min_fieldvalue`, `max_fieldvalue`; Alternativen `date_min`/`date_max` (nur Datum).
- 9 Wert als `{ active: ["today"] }`, Ausschalten setzt `active: false` und behält den Wert.

### Decided

- Neuer Weg: UI an die Backend-Struktur anpassen (Owner). Verworfen: Umsetzung an der Grenze (zwei Darstellungen, weicht vom Bestehenden ab).

