# STORY-016 — Builder: Eingabemuster für Felder ohne sichtbare Regex

## State

- Goal/Status: Offen; Werte je Feld sind im Backend nicht möglich (`field_option_attributes` hängt an der globalen Option); Regex wird über globale Optionen mit Attributen umgesetzt (2026-12-14)
- Next step: Owner entscheidet Themen 10–13 (Musterquelle, Kodierung Sperre/Prüfung, Schutz beim Speichern, Zukunft von `TASK-121`); danach Spec und Ziele von `TASK-121`/`TASK-087` anpassen (2026-12-14)
- Open:
  - 10 Quelle der Musterliste: Backend kennt keinen Endpunkt, der alle Optionen liefert; a neuer Lese-Endpunkt im Backend, b Liste in den Plugin-Einstellungen mit Name = Optionsname, Regex aus dem Backend; Empfehlung a (2026-12-14)
  - 11 Kodierung Sperre/Prüfung: a je Art eine Option (`regex_restriction_<id>`, `regex_validation_<id>`, je ein Attribut = Regex), b eine Option je Muster mit Präfix im Attribut (`restriction:…`); Empfehlung a (2026-12-14)
  - 12 Schutz der globalen Attribute: Builder lässt `attributes` beim normalen Speichern weg (unverändert), sendet sie nur in der Musterpflege; Empfehlung ja (2026-12-14)
  - 13 Datumsgrenzen in `TASK-121`: a feste globale Optionen (`max_fieldvalue_today`), b aus `TASK-121` streichen, Höchstdatum bleibt gesperrt oder wird entfernt, c `TASK-121` wird nur der zentrale Mechanismus für Regex; Empfehlung c (2026-12-14)
  - 1 Ein benanntes Muster trägt Sperre und Prüfung als Paar (wie die PIZ im Altcode); Ziel und Abschlusskriterien der Story („sperrt oder prüft“) wären dann anzupassen (2026-11-05)
  - 3 Musterliste in den Plugin-Einstellungen: `patterns` mit `{ id, label: { de, en, fr }, restriction?, validation? }`; ungültige Regex weglassen und loggen oder Plugin aus; Label übersetzt oder ein Text (2026-11-05)
  - 4 Abschnitt `PatternSetting`, eine Aktion `setFieldPattern` für alle Bausteine, Prüffunktion `meetsPattern` aus dem ProcessManager öffentlich (2026-11-05)
- Decided:
  - Werte je Feld über `field_option_attributes` gehen nicht; die Regex-Muster werden als global gespeicherte Feld-Optionen mit Attributen umgesetzt (Owner nach Klärung mit dem Backend, 2026-12-14)
  - Speicherort der Regex: Feld-Optionen (Thema 5, Owner 2026-12-08), konkret globale Option mit Attributen (2026-12-14)
  - Höchstdatum im Builder gesperrt auf „Keines“ mit Hinweis, bis das Backend Werte speichert (2026-12-08)
  - Eine Task `TASK-121` (zuerst als `TASK-140` angelegt) für Mechanismus und Datumsgrenzen (2026-12-08)
  - Namen der Datumsgrenzen: `min_fieldvalue`, `max_fieldvalue`; Grenze im Format des Feldwerts (2026-12-08)
  - Zentrale Funktionen: `hasOption` (öffentlich) und `optionValues` im ProcessManager, `setOptionValues` im Builder-Modell; `isOptionOn` entfällt (2026-12-08)
  - Datum bekommt Unter- und Obergrenze (2026-12-08)
  - Die UI liest Zusatzinfos direkt als Feld-Option (wie `required_field`, `child_formvalue_label`); keine Umsetzung auf eigene Attribute beim Laden und Speichern; `restriction_dateField_min_date` und die Regex-Attribute entfallen (2026-12-08)
  - Zusatzinfos eines Felds werden über Feld-Optionen gespeichert; als allgemeiner Mechanismus in der Architektur zu beschreiben (2026-12-08)
  - Story zurückgestellt, bis das Team über Backend-Unterstützung entschieden hat (2026-11-05); aufgehoben, Story wird umgesetzt (2026-12-08)
  - Eingabemuster zunächst nur für Textfelder (`str`); die Komponente bleibt allgemein (2026-11-05)
- References: `TASK-121` (Notizen und `TASK-121_datenmodell.md`), `TASK-087`, `TASK-081` (Thema 4.3), Spec `STORY-017` Abschnitt 8, `TASK-096`, Backend `EZF-Backend` Branch `Development` (`Plugins/ProcessTracker`), `src/plugins/process-builder/model/wire.ts`

State confirmed after entry 2026-12-14 — Globale Optionen mit Attributen für Regex (ecd5418d9f94)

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

## 2026-12-14 — Globale Optionen mit Attributen für Regex

### Discussed

- Befund Backend (`Development`): `field_option_attributes` hängt nur an `field_options` (Name global eindeutig, kleingeschrieben); anders als `enum_options` (Spalte `field_id`) gibt es keinen Feldbezug. Ein Wert je Feld (Datumsgrenze) ist damit nicht speicherbar; ein zweites Feld würde den Wert des ersten überschreiben. Details in den Notizen von `TASK-121`.
- Owner hat mit dem Backend geklärt: Werte je Feld gehen nicht. Die Regex braucht aber genau globale Optionen mit Attributen: ein benanntes Muster ist eine globale Option, die Regex steht im Attribut, ein Feld nutzt das Muster, indem es die Option bekommt.
- Passt dazu: `attribute` wird nicht kleingeschrieben (Regex bleibt erhalten), bis 256 Zeichen; mehrere Attribute je Option; inaktive Attribute werden mitgeladen.
- Themenplan (offen, je mit Empfehlung):
  - 10 Musterquelle. Das Backend liefert Optionen nur an Feldern (`getTreeByProcessId`, `getFormById`); ein Muster, das in der Vorlage noch kein Feld hat, ist der UI unbekannt. a neuer Lese-Endpunkt „alle Feld-Optionen mit Attributen“ (eine Quelle, Pflege im Backend); b Liste in den Plugin-Einstellungen (Name, Label), Regex im Backend (zwei Quellen, können auseinanderlaufen). Empfehlung a.
  - 11 Sperre und Prüfung. a je Art eine Option `regex_restriction_<id>` / `regex_validation_<id>` mit genau einem Attribut: Wahl je Feld bleibt wie in der Story („sperrt oder prüft“), Auswertung einfach; Nachteil: zwei Optionen je Muster. b eine Option je Muster, Attribute mit Präfix `restriction:` / `validation:`: kompakt, aber Feld kann die Art nicht wählen (berührt Thema 1). Empfehlung a.
  - 12 Speichern. `persistProcessTemplate` ersetzt die Attributmenge global, sobald `attributes` gefüllt ist; der Builder sendet heute geladene Optionen unverändert zurück (`wire.ts`) und könnte so mit altem Stand die Muster aller Vorlagen überschreiben. Vorschlag: beim normalen Speichern `attributes` weglassen (bleibt unverändert), nur die Musterpflege sendet sie.
  - 13 `TASK-121`. Datumsgrenzen je Feld sind nicht speicherbar. a feste globale Optionen (`max_fieldvalue_today`, `min_fieldvalue_today`): nur relative Grenzen, kein freies Datum; b Datumsgrenzen streichen, Höchstdatum bleibt gesperrt oder wird entfernt; c `TASK-121` wird zum zentralen Mechanismus „Feld-Option mit globalen Attributen“, erster Anwender die Regex, Datum entfällt oder kommt als a. Empfehlung c (Ziel und Kriterien von `TASK-121` ändern sich, Owner-Freigabe nötig).

### Decided

- Regex-Muster werden als global gespeicherte Feld-Optionen mit `field_option_attributes` umgesetzt (Owner, 2026-12-14).
- Werte je Feld über Attribute sind verworfen (Backend unterstützt keinen Feldbezug; Owner, 2026-12-14). Offen 9 erledigt.
