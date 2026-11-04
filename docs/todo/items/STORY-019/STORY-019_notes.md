# STORY-019 — Builder: Vorschau einer Vorlage

## State

- Goal/Status: Abgeschlossen; Owner hat die Story und TASK-100 bis TASK-103 am 2026-11-04 bestätigt
- Next step: Keiner; offen bleibt nur die Vormerkung zu unvollständigen Eingaben (STORY-013_spec_incomplete-input.md)
- Open:
  - Baum des Builders und `ProcessTreeView` nur im Aussehen teilen (z. B. Stil in `src/shared`)? Eigene Task, nicht Teil dieser Story (2026-11-04)
- Decided:
  - Aufteilung in vier Tasks: Prop an `FormView` (TASK-100), Umschalter und Vorschau (TASK-101), Prüfen und Testeingaben (TASK-102), Unterformular öffnen (TASK-103) (2026-11-04)
  - „Neu“ und „Öffnen“ springen zurück zu „Bearbeiten“ (2026-11-04)
  - „Prüfen“ wirkt auf die ganze Vorschau, das Ergebnis steht als Text unter dem Knopf, nicht als Banner (2026-11-04)
  - Ändert sich der Entwurf eines Formulars, beginnen dessen Testeingaben neu (2026-11-04)
  - Umschalter in der Kopfzeile; in der Vorschau nur „Aufbau“ links, Mitte `FormView`; Umzug mit dem Layout aus TASK-099 (2026-11-04)
  - TASK-103: „Unterformular öffnen“ bleibt im Vorschau-Modus; keine Eintragszahl am Subformular-Feld (2026-11-04)
  - TASK-103: Die Vorschau soll die echte `SubformField` nutzen; ihr Knopf wird über einen kleinen Kontext konfigurierbar (Standard oder eigene Aktion mit Text) statt eines Nachbaus im Builder (2026-11-04)
  - `fieldComponents` wurde entfernt; TASK-100 ist auf den konfigurierbaren Knopf von `SubformField` (`SubformOpenProvider`) umgewidmet; Spec Abschnitt 3 und Abnahmekriterium 2 der Story sind angepasst (2026-11-04)
  - Beobachtung aus der Sichtprüfung: Halb getippte Datums- und Zahleneingaben gelten als „leer“ und gültig (Erfassung und Vorschau); Entwurf einer Task und Umsetzungsvorschlag in `STORY-013_spec_incomplete-input.md`, Owner greift es später auf (2026-11-04)
- References: Spec STORY-019_spec.md; Vormerkung STORY-013_spec_incomplete-input.md; TASK-099 (Layout); TASK-100, TASK-101, TASK-102, TASK-103

State confirmed after entry 2026-11-04 — Abschluss (bb84d67aa565)

## 2026-11-04 — Zerlegung und Entscheidungen der ersten drei Tasks

### Discussed

- Zerlegung der Story nach der Spec: erst die allgemeine Erweiterung von `FormView`, dann Umschalter und Ansicht, dann Prüfen und Testeingaben, zuletzt der Knopf am Subformular-Feld.
- TASK-101: Der Umschalter sitzt vorerst in der bestehenden Kopfzeile neben „Speichern“. Das Layout der Bearbeitungsseite klärt TASK-099; dort ist der Platz des Umschalters noch offen. Der Baum behält in der Vorschau seine Ziehgriffe; das Ziehen verändert den Entwurf und passt eigentlich nicht in eine Vorschau, bleibt aber unberührt und gehört in das Layout-Thema von TASK-099.
- TASK-102: Die Testeingaben liegen auf der Seite (`usePreviewInputs`), damit sie beim Wechsel zwischen Formularen bleiben. Alternative war, sie in der Vorschau-Komponente zu halten; verworfen, weil sie dort beim Formularwechsel verfallen.

### Decided

- Siehe Kopf; der Owner hat die Pläne zu TASK-101 und TASK-102 mit diesen Entscheidungen freigegeben.

### Open

- Platz des Umschalters (TASK-099, Thema 6).

## 2026-11-04 — Ort des Umschalters: Kopfzeile (TASK-099, Thema 6)

### Discussed

- In TASK-099 (Layout der Bearbeitungsseite) wurden Kopfzeile und drei Spalten beschlossen. Optionen für die Vorschau: a Umschalter in der Kopfzeile, gleiche Seite; b eigene Seite oder großer Dialog. Empfehlung a.

### Decided

- Umschalter „Bearbeiten | Vorschau“ in der Kopfzeile neben „Speichern“; in der Vorschau bleibt links nur „Aufbau“, „Hinzufügen“ und rechte Spalte sind ausgeblendet, die Mitte zeigt `FormView`. Grund: Entscheidung des Owners. Spec Abschnitt 2 angepasst. Das Umziehen in die neue Kopfzeile gehört zur Umsetzung des Layouts (TASK-099), nicht zu TASK-101.

## 2026-11-04 — TASK-103: Subformular-Feld der Vorschau

### Discussed

- Vorschlag war eine eigene Komponente `PreviewSubformField` im Builder (Optik nachgebaut), damit `process-manager` keine neue API bekommt. Der Owner will stattdessen die echte Komponente nutzen, damit Änderungen in der Erfassung auch in der Vorschau gelten; nur der Knopf soll konfigurierbar sein (Standard oder eigene Aktion, die die Vorschau setzt).
- Umsetzung dafür: ein kleiner Kontext in `process-manager` mit Text und Aktion. Ist er gesetzt, zeigt `SubformField` Label und Knopf ohne Eintragszahl; sonst unverändert. Die Vorschau setzt Text „Unterformular öffnen“ und die Aktion `select` auf das Unterformular im Entwurf.
- Folge: `fieldComponents` (TASK-100) hat in dieser Story keinen Nutzer mehr. Spec Abschnitt 3 und das Abnahmekriterium 2 der Story nennen aber diese Erweiterung von `FormView`.
- Baum: `FormTree` (Vorlage, Unterformular direkt unter dem Formular, Ziehen, Ablegen, Fehlermarkierung) und `ProcessTreeView` (Prozess, Unterformular-Feld mit Zähler als Gruppe, Einträge darunter, Marker „ungespeichert“) haben dieselbe Basis (`SimpleTreeView`) und fast denselben Stil, unterscheiden sich aber in Daten und Verhalten.

### Decided

- Knopf bleibt im Vorschau-Modus; keine Eintragszahl.
- Die echte `SubformField` wird mit konfigurierbarem Knopf genutzt.

### Open

- `fieldComponents` lassen oder entfernen; Anpassung von Spec Abschnitt 3 und Abnahmekriterium 2.
- Teilen des Baum-Stils als eigene Task.

## 2026-11-04 — fieldComponents entfernt, TASK-100 umgewidmet

### Discussed

- Mit der echten `SubformField` und konfigurierbarem Knopf hat die Prop `fieldComponents` keinen Nutzer. Optionen: Prop behalten (allgemein, aber ohne Nutzer, gegen die Staffelung des Migrations-Scopes) oder entfernen. TASK-100 beschrieb die Prop; Optionen dafür: ablehnen (Pflicht-Kind, dann „Required for parent: No“) oder auf den neuen Kontext umwidmen (kleinerer Eingriff).

### Decided

- Der Owner lässt `fieldComponents` entfernen und TASK-100 auf `SubformOpenProvider` umwidmen. TASK-103 ist umgesetzt: echte `SubformField` mit Text „Unterformular öffnen“, Sprung per `select`, Vorschau-Modus bleibt.
- Das Tree-Thema (Stil teilen) ist nicht Teil dieser Story; der Owner sagte, es gehöre in einen anderen Chat.

### Open

- Keine.

## 2026-11-04 — Beobachtung außerhalb der Story: unvollständige Eingaben

### Discussed

- Bei der Sichtprüfung der Vorschau meldete „Prüfen“ „Alles in Ordnung“, obwohl ein Datumsfeld nur halb getippt war (`TT.MM.0004`). Ursache: Der Browser meldet für unvollständige Eingaben den Wert `""`, die Engine hält das Feld für leer und gültig. Das gilt für die Erfassung genauso; es ist kein Fehler der Vorschau.
- Eine Task dafür sollte unter `STORY-013` stehen; die ist abgeschlossen und müsste dafür wieder geöffnet werden. Der Owner will sich später darum kümmern.

### Decided

- Nichts im Backlog angelegt; Ursache, Umsetzungsvorschlag, Entscheidungen und Task-Entwurf stehen in `STORY-013_spec_incomplete-input.md`. Das Notizen-Verzeichnis des Projekts ist in `.gitignore`, deshalb eine Datei im Item-Ordner.

### Open

- Wohin die Task kommt (`STORY-013` wieder öffnen oder `EPIC-002`), Wortlaut des Fehlertextes, Reichweite; siehe die Datei.

## 2026-11-04 — Abschluss

### Discussed

- Der Owner hat die Vorschau angeschaut und dabei die Lücke bei unvollständigen Datumseingaben gefunden (siehe Eintrag davor); sie gehört nicht zu dieser Story.

### Decided

- Der Owner schließt TASK-100 bis TASK-103 und die Story ab (Resolution: freigegeben am 2026-11-04).

### Open

- Keine für diese Story; die Vormerkung zu unvollständigen Eingaben liegt in `STORY-013_spec_incomplete-input.md`.
