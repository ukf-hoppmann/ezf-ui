# MEMO-013
Uid: 39da52e8-2595-4880-a70b-ae4f6d4bc505
Summary: 2026-11-17 Sprint: zu klärende Punkte (2 Themen: Eingabemuster/Höchstdatum speichern, Formular ↔ Formular-Feld umwandeln) mit Kurzabschnitt je Punkt
Status: waiting
Topic: TOPIC-003
Review: 2026-12-10T11:07:04.351282Z
Mode: any
Created: 2026-11-05T10:32:29.654136Z
Updated: 2026-11-10T11:07:04.351303Z
Archived: false
Deleted:
Links:
- reference ezf-ui:STORY-016
- reference ezf-ui:TASK-096

# Sprint: zu klärende Punkte (Stand 2026-11-05)

## Übersicht

| Nr | Thema | Mit wem | Worum es geht |
|---|---|---|---|
| 1 | Eingabemuster (Regex) und Höchstdatum speichern (STORY-016, TASK-096) | Team | Das Backend hat keinen Speicherort für Muster und Höchstdatum eines Feldes; ohne ihn gehen die Einstellungen aus dem Builder beim Speichern verloren |
| 2 | Formular ↔ Formular-Feld umwandeln (TASK-117, STORY-020) | Team | Wird ein gespeichertes Hauptformular zum Unterformular, bleibt es im Backend zusätzlich Hauptformular; der Builder zeigt dasselbe Formular dann doppelt und stürzt ab. Umwandeln ist im Builder deshalb abgeschaltet |

## Punkte im Detail

### 1. Eingabemuster (Regex) und Höchstdatum speichern

Formularfelder können Eingabemuster haben, zum Beispiel bei der PIZ:

- **Sperre** (`field_regex_restriction`, hart): falsche Zeichen lassen sich gar nicht tippen (PIZ: keine Buchstaben).
- **Prüfung** (`field_regex_validation`, weich): das Feld wird rot und das Speichern verweigert, solange der Wert nicht passt (PIZ: genau 8 Ziffern).

Das Frontend kann beides (ProcessManager). Story `STORY-016` soll es im ProcessBuilder einstellbar machen, ohne dass jemand eine Regex sieht: Auswahl aus einer Liste benannter Muster („PIZ“, „nur Buchstaben“), die der Betreiber pflegt, dazu ein Testfeld für Beispielwerte.

Das Problem: Laut ERD gibt es in der Datenbank keine Spalte dafür, weder in `fields` noch in `form_fields`. Im Altcode wurden die Muster nur im Frontend gesetzt (Stammdaten-Formular). Aus dem Builder gesendete Muster würden also nicht gespeichert.

Gleiches gilt für das **Höchstdatum** von Datumsfeldern (`restriction_dateField_min_date`), das der Builder seit `TASK-096` schon anbietet: Es hat laut ERD ebenfalls keinen Ort und geht beim Speichern verloren (vom Owner bestätigt, 2026-11-05). Der Builder schickt es als Attribut des Feldes im JSON von `persistProcessTemplate` mit; die Datenbank wurde nicht erweitert, die Tests prüfen nur den gesendeten Request gegen ein simuliertes Backend.

Stand 2026-11-10: Auch der neue Endpunkt `getTreeByProcessId` (ganzes Template in einem Aufruf) liefert weder `field_regex_restriction`/`field_regex_validation` noch `restriction_dateField_min_date`; beides gibt es im Backend derzeit nicht (vom Owner bestätigt). Das Höchstdatum (Date restriction) bleibt damit offen wie oben beschrieben.

Zu klären:
- Wollen wir Eingabemuster in Vorlagen überhaupt? Wenn nein: `STORY-016` verwerfen.
- Wenn ja: Speicherort im Backend. Vorschlag: zwei Text-Spalten in `fields` (das Frontend liest und sendet genau diese Attribute schon). Alternative: eine Tabelle benannter Muster im Backend, auf die das Feld verweist.
- Höchstdatum: ebenfalls eine Spalte in `fields`, oder die Einstellung aus dem Builder wieder entfernen.
- Danach geht es in `STORY-016` weiter (Spec Abschnitt 0 beschreibt die Wiederaufnahme).

### 2. Formular ↔ Formular-Feld umwandeln

Im Builder lässt sich ein Hauptformular in ein Unterformular-Feld umwandeln und umgekehrt (`formToField` / `fieldToForm` in `model/edit.ts`; Ziehen: TASK-117, Umwandeln aus „Entfernt“: STORY-020). Dabei behalten alle Ids ihren Wert: Das Formular behält seine `form_id`, es hängt nur anders. Der Builder schickt die ganze Vorlage mit `persistProcessTemplate`.

Das Problem (Befund aus der Session „MUI Tree View duplicate item IDs“): Wird ein bereits gespeichertes Hauptformular zum Unterformular, entfernt das Backend das alte Hauptformular nicht. Nach dem Speichern kommt dieselbe `form_id` doppelt zurück, einmal als Hauptformular und einmal als Unterformular. Der Baum des Builders (MUI `SimpleTreeView`) braucht eindeutige Ids und stürzt ab. Der Baum selbst ist also nur das Symptom; die Daten sind doppelt.

Vorläufige Lösung im Frontend: Umwandeln per Ziehen ist abgeschaltet (Schalter `conversionEnabled = false` in `dnd/dragData.ts`; Code und Tests bleiben, die betroffenen Tests laufen erst wieder bei `true`). Das Wiederherstellen eines entfernten Hauptformulars auf einer Linie des Baums ist keine Umwandlung und bleibt. Der Wunsch an das Backend wird unter EPIC-005 gesammelt.

Offen: Das ist der Befund aus dem Frontend. Wie das Backend eine Umwandlung heute genau verarbeitet (Hauptformular nur als Verweis, eigene Zeile, `form_values` bereits angelegter Prozesse), weiß das Team besser.

Zu klären:
- Wollen wir Umwandeln in gespeicherten Vorlagen überhaupt? Wenn nein, bleibt es abgeschaltet und der Teil in TASK-117 / STORY-020 wird gestrichen oder nur für noch nicht gespeicherte Vorlagen erlaubt.
- Wenn ja, wie soll `persistProcessTemplate` eine Umwandlung erkennen und behandeln? Optionen:
  - A) Das Backend erkennt dieselbe `form_id` an neuer Stelle und hängt sie um (altes Hauptformular fällt weg, Ids bleiben). Frontend ändert nichts, bestehende Eingaben (`form_values`) bleiben.
  - B) Der Builder schickt Umwandeln als Entfernen plus Neuanlegen mit neuen Ids. Backend bleibt, aber Eingaben bereits angelegter Prozesse zum alten Formular gehen verloren oder hängen am inaktiven Alten.
  - C) Der Builder kennzeichnet die Umwandlung ausdrücklich im Request (z. B. Feld „vorher Hauptformular“), das Backend setzt sie um.
- Beide Richtungen (Haupt → Unterformular-Feld und zurück) und der Weg über „Entfernt“ müssen gleich behandelt werden.
- Was mit bereits angelegten Patientenprozessen passiert, deren Formular umgewandelt wird.
- Bis zur Antwort bleibt Umwandeln abgeschaltet; nach der Antwort: Schalter einschalten (falls A oder C) und Test mit echtem Backend.
