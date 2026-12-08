# STORY-016 — Builder: Eingabemuster für Felder ohne sichtbare Regex

## State

- Goal/Status: Offen, wartet auf das Backend: Werte von Feld-Optionen werden erst mit `field_option_attributes` gespeichert; Höchstdatum bis dahin gesperrt (2026-12-08)
- Next step: Auf das Backend warten (Owner klärt direkt); dann `TASK-121` umsetzen, danach Regex-Namen in `TASK-087` (2026-12-08)
- Open:
  - 5 Speicherort der Regex: Feld-Optionen mit Wert, wie beim Höchstdatum (Owner-Richtung 2026-12-08), statt Spalten; Optionsnamen offen (2026-12-08)
  - 9 Wertspeicher im Backend: `field_option_attributes` ist nicht integriert und hängt nur an der (global eindeutigen) Option; Vorschlag: Spalte `field_id` ergänzen, Zeilen = Werte (`active` 1/0 = `value.active`/`value.inactive`); Owner klärt mit dem Backend direkt (2026-12-08)
  - 1 Ein benanntes Muster trägt Sperre und Prüfung als Paar (wie die PIZ im Altcode); Ziel und Abschlusskriterien der Story („sperrt oder prüft“) wären dann anzupassen (2026-11-05)
  - 3 Musterliste in den Plugin-Einstellungen: `patterns` mit `{ id, label: { de, en, fr }, restriction?, validation? }`; ungültige Regex weglassen und loggen oder Plugin aus; Label übersetzt oder ein Text (2026-11-05)
  - 4 Abschnitt `PatternSetting`, eine Aktion `setFieldPattern` für alle Bausteine, Prüffunktion `meetsPattern` aus dem ProcessManager öffentlich (2026-11-05)
- Decided:
  - Höchstdatum im Builder gesperrt auf „Keines“ mit Hinweis, bis das Backend Werte speichert (2026-12-08)
  - Eine Task `TASK-121` (zuerst als `TASK-140` angelegt) für Mechanismus und Datumsgrenzen (2026-12-08)
  - Backend bekommt `field_option_attributes` (Owner); Optionen mit Wert ruhen bis dahin (2026-12-08)
  - Namen der Datumsgrenzen: `min_fieldvalue`, `max_fieldvalue`; Grenze im Format des Feldwerts (2026-12-08)
  - Keine Erinnerung für die Backend-Änderung; Owner klärt direkt (2026-12-08)
  - Zentrale Funktionen: `hasOption` (öffentlich) und `optionValues` im ProcessManager, `setOptionValues` im Builder-Modell; `isOptionOn` entfällt (2026-12-08)
  - Datum bekommt Unter- und Obergrenze (2026-12-08)
  - Hier nur der allgemeine Mechanismus, umgesetzt am Datumsfeld; Namen der Regex-Optionen separat (Vorschlag `TASK-087`) (2026-12-08)
  - Die UI liest Zusatzinfos direkt als Feld-Option mit Wert (wie `required_field`, `child_formvalue_label`); keine Umsetzung auf eigene Attribute beim Laden und Speichern; `restriction_dateField_min_date` und die Regex-Attribute entfallen (2026-12-08)
  - Zusatzinfos eines Felds (Höchstdatum, später Regex) werden über Feld-Optionen und deren Werte gespeichert; als allgemeiner Mechanismus in der Architektur zu beschreiben (2026-12-08)
  - Start mit dem Höchstdatum, weil die Umsetzung für alle gleich wird (2026-12-08)
  - Story zurückgestellt, bis das Team über Backend-Unterstützung entschieden hat (2026-11-05)
  - Eingabemuster zunächst nur für Textfelder (`str`); die Komponente bleibt allgemein, damit sie an andere Feldtypen gehängt werden kann (2026-11-05)
- References: `TASK-081` (Thema 4.3), Spec `STORY-017` Abschnitt 8, `TASK-096`, `note:NOTE-013`, `src/plugins/process-manager/replaceFieldValue.ts`, `validateForm.ts`, Altcode `PatientCoreToForm.ts`

State confirmed after entry 2026-12-08 — `TASK-121` übernimmt `TASK-140` (07326465c036)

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

## 2026-12-08 — Backend geprüft: Feld-Optionen haben keinen Wert

### Discussed

- Owner: 1 (zentrale Funktionen) ja; 2 Unter- und Obergrenze ja; Regex-Namen separat (passt `TASK-087`?); hier nur Mechanismus am Datumsfeld. Fragen: Wie werden die Daten gespeichert, sind es Zahlen, warum passt `min_fieldvalue` für Datum und Zahl? Backend selbst prüfen und Vorgehen vorschlagen.
- Befund `ezf-backend` (`main` 3.0.18 und `Development` vom 2026-12-04, Plugin `ProcessTracker`, gleiche Logik): `FieldOption` hat `value: { active, inactive }` (`OptionValues`), aber die Datenbank hat keine Spalte für einen Wert. `field_options` hält nur den Namen (global, kleingeschrieben, beim Speichern automatisch angelegt), `field_field_options` und `form_field_options` nur `active`. Beim Speichern zählt für jede Option außer `child_formvalue_label` nur `active`; `value` wird verworfen, beim Lesen kommt keiner zurück.
- `child_formvalue_label` ist ein fest eingebauter Sonderfall (`KindOfOptionType::CHILD_FORMVALUE_LABEL`): die Feld-Ids aus `value.active` werden als Verknüpfungen der Option mit den Feldern des Unterformulars in `form_field_options` gespeichert; beim Lesen setzt `STRING_AGG` daraus `value.active` wieder zusammen, `value.inactive` kommt nie zurück. Taugt nur für Feld-Ids, nicht für Werte wie `today` oder ein Datum.
- Werte in `value.active` sind Texte (JSON-Strings), keine Zahlen. `min_fieldvalue`/`max_fieldvalue` passen für Datum und Zahl, wenn die Grenze im Format des Feldwerts steht (Datum `YYYY-MM-DD` oder `today`, Zahl als Text); die Engine vergleicht je Feldtyp.
- Optionen Backend: a eine Spalte `option_value` (Text, JSON von `value`, nicht kleingeschrieben) in `field_field_options`, allgemein für alle Optionen außer `child_formvalue_label`; b Wert im Optionsnamen (`max_fieldvalue:today`) — füllt die globale Tabelle, Kleinschreibung zerstört Regex; c je Option ein eigener Sonderfall im Backend wie `child_formvalue_label` — widerspricht dem zentralen Mechanismus; d `field_option_attributes` — hängt an der Option, nicht am Feld. Empfehlung: a.

### Decided

- Siehe Kopf (zentrale Funktionen, Unter- und Obergrenze, Abgrenzung zu Regex-Namen).

## 2026-12-08 — `field_option_attributes`

### Discussed

- Owner: `min_fieldvalue`/`max_fieldvalue` passen. Laut ERD gibt es `field_option_attributes`, darüber sollten sich Werte speichern lassen; ist das im Backend integriert?
- Befund ERD: `field_option_attributes` (`id`, `field_option_id`, `option_attribute VARCHAR(256)`, `active`, Audit-Spalten). Kein Bezug zu Feld oder Formularfeld; `option_name` ist global eindeutig. Ein Wert dort gälte für alle Felder mit dieser Option.
- Befund Backend (`main`, `Development`): die Tabelle wird nur in `Queries/drop_ezf_relevant_tables.sql` geleert, sonst nirgends gelesen oder geschrieben. Ein mitgeschicktes `value` kommt nicht in der Datenbank an.
- Vorschlag: `field_option_attributes` um `field_id` ergänzen; je Wert eine Zeile, `active` 1 = `value.active`, 0 = `value.inactive`; das bildet `OptionValues` 1:1 ab; Werte nicht kleinschreiben; 256 Zeichen je Wert. Alternative: Spalte `option_value` (JSON) in `field_field_options`.

### Decided

- Namen `min_fieldvalue`, `max_fieldvalue` (Owner). Backend klärt der Owner direkt, keine Erinnerung.

## 2026-12-08 — Warten auf `field_option_attributes`

### Discussed

- Owner: `field_option_attributes` kommen noch, sind aber nicht vorhanden; bis dahin ruhen Optionen mit Wert. Das Höchstdatum soll gesperrt werden (Schalter inaktiv, auf „Keines“), damit sich niemand wundert; wieder aktivieren bei der Umsetzung.
- Owner: Frontend-Task anlegen, keine Erinnerung fürs Backend.

### Decided

- Höchstdatum gesperrt (`MaxDateSetting`, Schalter `available`), Hinweis „Noch nicht verfügbar“; Code und Modell bleiben bis `TASK-140`.
- Task `TASK-140` angelegt (eine Task für Mechanismus und Datumsgrenzen, weil der Mechanismus ohne Anwender nicht prüfbar ist).
- Open from 2026-11-05 (ob die Story umgesetzt wird) resolved: ja, sobald das Backend Werte speichert.

## 2026-12-08 — `TASK-121` übernimmt `TASK-140`

### Decided

- Die ältere Task `TASK-121` („Höchstdatum entfernen oder ins Backend verlagern“, `EPIC-003`) war dasselbe Thema. Sie ist jetzt die Umsetzungs-Task unter dieser Story; `TASK-140` liegt im Papierkorb. Verweise hier zeigen auf `TASK-121`. Begründung in den Notizen von `TASK-121`.

