# STORY-016 — Builder: Eingabemuster für Felder ohne sichtbare Regex

## State

- Goal/Status: Offen, zurückgestellt: das Backend speichert keine Regex; Owner klärt im Team, ob die Story umgesetzt wird (2026-11-05)
- Next step: Owner entscheidet Namen (8) und Vorgehen im Backend (9); dann Task für Mechanismus und Datumsgrenzen anlegen, Architekturregel entwerfen (2026-12-08)
- Open:
  - Ob die Story umgesetzt wird; Owner klärt im Team (2026-11-05)
  - 5 Speicherort der Regex: Feld-Optionen mit Wert, wie beim Höchstdatum (Owner-Richtung 2026-12-08), statt Spalten; Optionsnamen offen (2026-12-08)
  - 8 Namen der Datumsgrenzen: Vorschlag `min_fieldvalue`, `max_fieldvalue` (Grenze im Format des Feldwerts, später auch für Zahlen); Regex-Namen in `TASK-087` (2026-12-08)
  - 9 Backend speichert keine Werte von Feld-Optionen (nur an/aus; `child_formvalue_label` ist Sonderfall über Verknüpfungen); Vorschlag: eine Spalte für den Wert als JSON in `field_field_options`, allgemein für alle Optionen außer `child_formvalue_label`; Umsetzung und Zuständigkeit offen (2026-12-08)
  - 1 Ein benanntes Muster trägt Sperre und Prüfung als Paar (wie die PIZ im Altcode); Ziel und Abschlusskriterien der Story („sperrt oder prüft“) wären dann anzupassen (2026-11-05)
  - 3 Musterliste in den Plugin-Einstellungen: `patterns` mit `{ id, label: { de, en, fr }, restriction?, validation? }`; ungültige Regex weglassen und loggen oder Plugin aus; Label übersetzt oder ein Text (2026-11-05)
  - 4 Abschnitt `PatternSetting`, eine Aktion `setFieldPattern` für alle Bausteine, Prüffunktion `meetsPattern` aus dem ProcessManager öffentlich (2026-11-05)
- Decided:
  - Zentrale Funktionen: `hasOption` (öffentlich) und `optionValues` im ProcessManager, `setOptionValues` im Builder-Modell; `isOptionOn` entfällt (2026-12-08)
  - Datum bekommt Unter- und Obergrenze (2026-12-08)
  - Hier nur der allgemeine Mechanismus, umgesetzt am Datumsfeld; Namen der Regex-Optionen separat (Vorschlag `TASK-087`) (2026-12-08)
  - Die UI liest Zusatzinfos direkt als Feld-Option mit Wert (wie `required_field`, `child_formvalue_label`); keine Umsetzung auf eigene Attribute beim Laden und Speichern; `restriction_dateField_min_date` und die Regex-Attribute entfallen (2026-12-08)
  - Zusatzinfos eines Felds (Höchstdatum, später Regex) werden über Feld-Optionen und deren Werte gespeichert; als allgemeiner Mechanismus in der Architektur zu beschreiben (2026-12-08)
  - Start mit dem Höchstdatum, weil die Umsetzung für alle gleich wird (2026-12-08)
  - Story zurückgestellt, bis das Team über Backend-Unterstützung entschieden hat (2026-11-05)
  - Eingabemuster zunächst nur für Textfelder (`str`); die Komponente bleibt allgemein, damit sie an andere Feldtypen gehängt werden kann (2026-11-05)
- References: `TASK-081` (Thema 4.3), Spec `STORY-017` Abschnitt 8, `TASK-096`, `note:NOTE-013`, `src/plugins/process-manager/replaceFieldValue.ts`, `validateForm.ts`, Altcode `PatientCoreToForm.ts`

State confirmed after entry 2026-12-08 — Backend geprüft: Feld-Optionen haben keinen Wert (b8c144638e44)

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

