# STORY-034 — Spec: Vorlage als JSON in einem Popup anzeigen

## Ziel

Im Builder zeigt ein Knopf die gerade bearbeitete Vorlage im Speicherformat
(was beim Speichern ans Backend und in die DB geht), in einem Dialog des
Core, nur zum Ansehen und Kopieren.

## Aufteilung

| Task | Inhalt | Spec |
|---|---|---|
| NEW-core-modal-actions | Core-Dialog: konfigurierbare Knöpfe und Höhe, Standard gleich heutigem Verhalten | Spec des Tasks |
| NEW-builder-json-view | Knopf im Builder und Ansicht (Karten mit Details; Baum + JSON mit gekoppeltem Scrollen) | Spec des Tasks |

Reihenfolge: erst der Core-Task, dann die Ansicht.

## Abnahme der Story

1. Beide Tasks sind abgeschlossen.
2. Im echten Builder (gegen das Backend) zeigt der Knopf eine gespeicherte
   und eine ungespeicherte Vorlage korrekt an; der Owner hat es gesehen.
