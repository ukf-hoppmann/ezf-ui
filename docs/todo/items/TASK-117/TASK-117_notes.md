# TASK-117 — Builder: Formular und Formular-Feld per Ziehen umwandeln, ohne Umweg über „Entfernt“

## State

- Goal/Status: Umgesetzt, aber abgeschaltet (`conversionEnabled = false`), weil das Backend das Formular nach dem Umwandeln doppelt hält; wartet auf Bestätigung (2026-11-05)
- Next step: Backend-Änderung STORY-023 abwarten, dann `conversionEnabled` einschalten und die übersprungenen Tests laufen lassen
- Open:
  - Wann STORY-023 umgesetzt wird (2026-11-05)
  - Gegenrichtung `fieldToForm` im Backend prüfen (2026-11-05)
- Decided:
  - Hauptformular in Feldliste wird Formular-Feld; Unterformular/Formular-Feld auf Linie wird Hauptformular (2026-11-05)
  - Nur mit „Nur ein Eintrag“ zum Hauptformular, sonst gesperrt mit Hinweis (2026-11-05)
  - Erst nur Ziehen, kein Menü „Umwandeln“ (2026-11-05)
  - Task unter STORY-020 (2026-11-05)
  - Umwandeln abgeschaltet über Schalter, für beide Wege (aktive Elemente und „Entfernt“); Code bleibt, Tests laufen beim Einschalten wieder (2026-11-05)
- References: `TASK-117_spec.md`, STORY-020, STORY-023, `model/edit.ts` (`formToField`, `fieldToForm`), `dnd/dragData.ts` (`conversionEnabled`)

State confirmed after entry 2026-11-05 — Umwandeln abgeschaltet: Backend hält das Formular doppelt (fd2db3544016)

## 2026-11-05 — Umwandeln per Ziehen geklärt

### Discussed

- Owner fragt (2026-11-05), ob Formular ↔ Formular-Feld nur über „Entfernt“ geht und wie es per Ziehen direkt ginge.
- Befund: nur über „Entfernt“; Modell (`formToField`, `fieldToForm`) existiert, es fehlen nur Drop-Regeln für aktive Elemente.
- Vorschlag: dieselben Gesten wie bei „Entfernt“ – Hauptformular in die Feldliste, Unterformular oder Formular-Feld auf eine Linie der Hauptformulare. Haken: Ziel ist nur das in der Mitte angezeigte Formular.
- Formular-Feld ohne „Nur ein Eintrag“ zum Hauptformular: erlauben (Einträge in Prozessen unklar) oder sperren. Empfehlung: sperren.
- Zusätzliches Menü „Umwandeln“ (Tastatur): jetzt oder später. Empfehlung: erst nur Ziehen.

### Decided

- Gesten wie vorgeschlagen.
- Nur Formular-Felder mit „Nur ein Eintrag“ werden Hauptformular.
- Erst nur Ziehen, kein Menü.
- Ablage als Task unter STORY-020.

## 2026-11-05 — Umwandeln abgeschaltet: Backend hält das Formular doppelt

### Discussed

- Fehler nach dem Speichern einer Vorlage, in der ein Hauptformular zum Formular-Feld gemacht wurde: Der Baum bricht mit „Two items were provided with the same id“ ab. Die Antwort des Backends enthält dieselbe `form_id` (1bda84f8-…, „DIZ“) einmal als Hauptformular und einmal verschachtelt im neuen Feld.
- Ursache: `formToField` löscht das Hauptformular im Entwurf (`discardForm`) und sendet es nur verschachtelt; das Backend entfernt das alte Hauptformular nicht. Betroffen sind beide Wege, das Umwandeln aktiver Elemente (diese Task) und das aus „Entfernt“ (TASK-114, TASK-115), weil beide dieselben Modellfunktionen nutzen. Die Gegenrichtung (`fieldToForm`) ist vermutlich ebenfalls betroffen, nicht geprüft.
- Optionen: A) komplett entfernen (etwa 12 bis 15 Dateien, Reste im Wiederherstellen-Code); B) abschalten über einen Schalter und später wieder einschalten (1 Code-Datei, Tests, Doku); C) beim Laden doppelte Hauptformulare verwerfen (versteckt den Fehler, das Backend bleibt falsch).

### Decided

- B: Die Umwandlung ist abgeschaltet, `conversionEnabled = false` in `dnd/dragData.ts`; gilt für beide Wege. Sortieren, Verschieben, Wiederherstellen und das Zurückholen eines entfernten Hauptformulars auf eine Linie bleiben. Entschieden vom Owner am 2026-11-05.
- Das Backend wird unter STORY-023 (EPIC-005) um die saubere Behandlung gebeten; erst danach wird der Schalter eingeschaltet.

### Open

- Wann STORY-023 umgesetzt wird (Backend-Team)
- Gegenrichtung `fieldToForm` im Backend prüfen
