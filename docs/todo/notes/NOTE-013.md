# NOTE-013
Uid: 39da52e8-2595-4880-a70b-ae4f6d4bc505
Summary: Sprint: Regex klären – sollen Eingabemuster für Felder umgesetzt werden? Das Backend speichert sie bisher nicht
Status: waiting
Topic: TOPIC-003
Review: 2026-11-17T08:00:00Z
Mode: any
Created: 2026-11-05T10:32:29.654136Z
Updated: 2026-11-05T10:32:29.654136Z
Archived: false
Deleted:
Links:
- reference ezf-ui:STORY-016
- reference ezf-ui:TASK-096

# Sprint: Regex klären

## Worum es geht

Formularfelder können Eingabemuster haben, zum Beispiel bei der PIZ:

- **Sperre** (`field_regex_restriction`, hart): falsche Zeichen lassen sich gar nicht tippen (PIZ: keine Buchstaben).
- **Prüfung** (`field_regex_validation`, weich): das Feld wird rot und das Speichern verweigert, solange der Wert nicht passt (PIZ: genau 8 Ziffern).

Das Frontend kann beides (ProcessManager). Story `STORY-016` soll es im ProcessBuilder einstellbar machen, ohne dass jemand eine Regex sieht: Auswahl aus einer Liste benannter Muster („PIZ“, „nur Buchstaben“), die der Betreiber pflegt, dazu ein Testfeld für Beispielwerte.

## Das Problem

Laut ERD gibt es in der Datenbank keine Spalte dafür, weder in `fields` noch in `form_fields`. Im Altcode wurden die Muster nur im Frontend gesetzt (Stammdaten-Formular). Aus dem Builder gesendete Muster würden also nicht gespeichert.

Gleiches gilt für das **Höchstdatum** von Datumsfeldern (`restriction_dateField_min_date`), das der Builder seit `TASK-096` schon anbietet: Es hat laut ERD ebenfalls keinen Ort und geht beim Speichern verloren (vom Owner bestätigt, 2026-11-05). Der Builder schickt es als Attribut des Feldes im JSON von `persistProcessTemplate` mit; die Datenbank wurde nicht erweitert, die Tests prüfen nur den gesendeten Request gegen ein simuliertes Backend.

## Im Team zu klären

1. Wollen wir Eingabemuster in Vorlagen überhaupt? Wenn nein: `STORY-016` verwerfen.
2. Wenn ja: Das Backend braucht einen Speicherort. Vorschlag: zwei Text-Spalten in `fields` (das Frontend liest und sendet genau diese Attribute schon). Alternative: eine Tabelle benannter Muster im Backend, auf die das Feld verweist.
3. Höchstdatum: ebenfalls eine Spalte in `fields`, oder die Einstellung aus dem Builder wieder entfernen.

Danach geht es in `STORY-016` weiter (Spec Abschnitt 0 beschreibt die Wiederaufnahme).
