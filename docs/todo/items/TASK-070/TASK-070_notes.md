# TASK-070 — Neue Unterformular-Einträge anlegen

## State

Umgesetzt und gemergt (modularRefactor, f66639e2): Neue Unterformular-Einträge lassen sich über den Knopf in der Zeile des Felds im Formular und über das „+“ im Baum anlegen, ausfüllen, speichern und verwerfen. Der Eintrag hängt bis zum Speichern als ungespeicherter Knoten im Baum und lebt nur auf der Seite. Die Baum-Funktionen dafür (`provisionalEntries.ts`) sind hier entstanden. Tests, `tsc`, ESLint grün. Offen: Prüfung gegen das echte Backend (im Browser vergebene `form_value_id`). Kopieren folgt in TASK-071.

State confirmed after entry 2026-10-22 — Umsetzung: neue Unterformular-Einträge (8fe535a7b331)

## 2026-10-22 — Vorläufige Knoten im Baum kommen hierher

### Discussed

- Die Spec von STORY-013 sah die reinen Baum-Funktionen zum Einhängen und Entfernen vorläufiger Knoten in TASK-066 vor. Gebraucht werden sie aber erst beim Anlegen (und Kopieren) von Einträgen.

### Decided

- 2026-10-22: TASK-066 baut nur den Baum und `findFormNode`. Die Funktionen für vorläufige Knoten entstehen in TASK-070, Test zuerst; Specs von STORY-013 und STORY-014 entsprechend angepasst.

## 2026-10-22 — Umsetzung: neue Unterformular-Einträge

### Discussed

- Wie sieht das Unterformular-Feld im Formular aus? Zur Wahl standen eine Zeile mit Knopf im Formular, ein Knopf nur im Baum und ein Auswahlfeld wie im Altcode (Mockups gezeigt).
- Wo lebt ein neuer, noch nicht gespeicherter Eintrag, und wann verschwindet er?

### Decided

- Zeile im Formular mit Knopf „Neuer Eintrag“ (bei einem Feld mit nur einem Eintrag, das ihn hat, „Eintrag öffnen“) und zusätzlich ein „+“ am Feld im Baum; beide rufen dieselbe Aktion (Entscheidung des Owners, 23.10.).
- Ein neuer Eintrag ist ein vorläufiger Knoten im Zustand der Seite mit einer im Browser erzeugten `form_value_id`. Er verschwindet beim Wechsel zu einem anderen Knoten (still, wenn unberührt; mit Rückfrage des Cores, wenn getippt), wenn das neu geladene Gerippe ihn enthält und beim Neuladen der Seite (dann der Hinweis „Dieses Formular gibt es im Prozess nicht“).
- `SubformNode` bekommt `child_form_id` (Vorlage der Einträge), `FormNode` die Markierung `provisional`.
- Das vorläufige Label ist „<Feld-Label> neu“, so wie in der Spec vorgeschlagen.

### Open

- Gegen das echte Backend ungeprüft: Nimmt `persistRecursiveProcessForm/` eine im Browser vergebene `form_value_id` an (für Hauptformulare lehnt das Backend sie mit 51006 ab)?
- Unter einem noch nicht gespeicherten Eintrag lässt sich kein weiterer Eintrag anlegen; sein eigenes Unterformular-Feld zeigt nichts. Falls das gewünscht ist, in TASK-071 oder einem eigenen Task klären.
