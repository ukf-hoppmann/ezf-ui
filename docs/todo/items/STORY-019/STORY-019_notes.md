# STORY-019 — Builder: Vorschau einer Vorlage

## State

- Goal/Status: In Arbeit; TASK-100, TASK-101 und TASK-102 warten auf Bestätigung, TASK-103 ist offen (2026-11-04)
- Next step: TASK-103 planen und umsetzen (Knopf „Unterformular öffnen“)
- Open:
  - Platz des Umschalters in der Kopfzeile hängt an TASK-099, Thema 6 (2026-11-04)
- Decided:
  - Aufteilung in vier Tasks: Prop an `FormView` (TASK-100), Umschalter und Vorschau (TASK-101), Prüfen und Testeingaben (TASK-102), Unterformular öffnen (TASK-103) (2026-11-04)
  - „Neu“ und „Öffnen“ springen zurück zu „Bearbeiten“ (2026-11-04)
  - „Prüfen“ wirkt auf die ganze Vorschau, das Ergebnis steht als Text unter dem Knopf, nicht als Banner (2026-11-04)
  - Ändert sich der Entwurf eines Formulars, beginnen dessen Testeingaben neu (2026-11-04)
- References: Spec STORY-019_spec.md; TASK-099 (Layout); TASK-100, TASK-101, TASK-102, TASK-103

State confirmed after entry 2026-11-04 — Zerlegung und Entscheidungen der ersten drei Tasks (125ab84f7b8d)

## 2026-11-04 — Zerlegung und Entscheidungen der ersten drei Tasks

### Discussed

- Zerlegung der Story nach der Spec: erst die allgemeine Erweiterung von `FormView`, dann Umschalter und Ansicht, dann Prüfen und Testeingaben, zuletzt der Knopf am Subformular-Feld.
- TASK-101: Der Umschalter sitzt vorerst in der bestehenden Kopfzeile neben „Speichern“. Das Layout der Bearbeitungsseite klärt TASK-099; dort ist der Platz des Umschalters noch offen. Der Baum behält in der Vorschau seine Ziehgriffe; das Ziehen verändert den Entwurf und passt eigentlich nicht in eine Vorschau, bleibt aber unberührt und gehört in das Layout-Thema von TASK-099.
- TASK-102: Die Testeingaben liegen auf der Seite (`usePreviewInputs`), damit sie beim Wechsel zwischen Formularen bleiben. Alternative war, sie in der Vorschau-Komponente zu halten; verworfen, weil sie dort beim Formularwechsel verfallen.

### Decided

- Siehe Kopf; der Owner hat die Pläne zu TASK-101 und TASK-102 mit diesen Entscheidungen freigegeben.

### Open

- Platz des Umschalters (TASK-099, Thema 6).
