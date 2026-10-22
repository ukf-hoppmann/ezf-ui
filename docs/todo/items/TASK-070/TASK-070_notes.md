# TASK-070 — Neue Unterformular-Einträge anlegen

## State

- Die reinen Baum-Funktionen zum Einhängen und Entfernen vorläufiger Knoten entstehen hier (nicht in TASK-066), Test zuerst; siehe Spec STORY-014, Abschnitt „Anlegen“.
- Offen: Aussehen des Unterformular-Felds im Formular (mit dem Owner zu klären).

State confirmed after entry 2026-10-22 — Vorläufige Knoten im Baum kommen hierher (89a417f0c305)

## 2026-10-22 — Vorläufige Knoten im Baum kommen hierher

### Discussed

- Die Spec von STORY-013 sah die reinen Baum-Funktionen zum Einhängen und Entfernen vorläufiger Knoten in TASK-066 vor. Gebraucht werden sie aber erst beim Anlegen (und Kopieren) von Einträgen.

### Decided

- 2026-10-22: TASK-066 baut nur den Baum und `findFormNode`. Die Funktionen für vorläufige Knoten entstehen in TASK-070, Test zuerst; Specs von STORY-013 und STORY-014 entsprechend angepasst.
