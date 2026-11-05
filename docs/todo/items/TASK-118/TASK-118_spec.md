# Spec — Umwandeln wieder einschalten

## Ausgangslage

Das Umwandeln eines Hauptformulars in ein Formular-Feld und zurück ist im Builder fertig gebaut (TASK-112 Modell, TASK-114 Ziehen aus „Entfernt“, TASK-115 Menü, TASK-117 Ziehen aktiver Elemente), aber seit 2026-11-05 **abgeschaltet**: `conversionEnabled = false` in `src/plugins/process-builder/dnd/dragData.ts`.

Grund: Das Backend entfernt das alte Hauptformular nicht, wenn ein gespeichertes Formular zum Formular-Feld wird. Nach dem Neuladen steht dieselbe `form_id` doppelt in der Vorlage, und der Baum (`SimpleTreeView`, eindeutige Ids nötig) bricht ab. Gefunden an der Vorlage „Modellvorhaben“ (Formular „DIZ“). Die Backend-Änderung ist `STORY-023` (EPIC-005); dort stehen Wunsch, Abnahme und die Bereinigung der betroffenen Vorlage.

## Was abgeschaltet ist

- Ablage eines aktiven Hauptformulars in einer Feldliste (wird Formular-Feld) und eines Formular-Felds mit „Nur ein Eintrag“ auf einer Linie der Hauptformulare (wird Hauptformular).
- Dasselbe für Einträge aus „Entfernt“ (Ziehen).
- Das Menü ⋯ eines entfernten Hauptformulars (bot nur Listen an) und „Als Hauptformular“ bei einem entfernten Formular-Feld.
- Hinweis-Labels (`dropBlock`, Texte `convert.*`, `removed.dragTo*`) für diese Fälle.

Unverändert: Sortieren, Verschieben, neue Felder und Formulare, „Wiederherstellen“, Zurückholen eines entfernten Hauptformulars auf eine Linie.

## Was beim Einschalten zu tun ist

1. Voraussetzung: `STORY-023` ist umgesetzt, die Vorlage „Modellvorhaben“ im Backend bereinigt.
2. `conversionEnabled` auf `true` setzen.
3. Die Tests mit `skipIf(!conversionEnabled)` laufen wieder (`convert.test.ts`, `applyDrop.test.ts`, `restoreTargets.test.ts`, `processBuilderRemoved.test.tsx`); die Tests mit `runIf(!conversionEnabled)` (Zustand „aus“) entfernen oder anpassen. Die Konstante selbst entfernen, wenn niemand mehr ausschalten will, samt ihres Kommentars und der Abfragen in `dragData.ts` und `RemovedPanel.tsx`.
4. Techdocs `interfaces.md` („Ziehen und Ablegen“, „Entfernen und Löschen“): den Absatz „zurzeit abgeschaltet“ streichen.
5. Gegen das echte Backend prüfen (Abnahme): ein Hauptformular in ein Formular-Feld umwandeln, speichern, neu laden; jede `form_id` kommt einmal vor, der Baum zeigt das Formular nur im Feld. Dasselbe für die Gegenrichtung (Formular-Feld mit „Nur ein Eintrag“ wird Hauptformular) und für beide Wege aus „Entfernt“.

## Abnahme

1. Beide Richtungen, beide Wege (aktive Elemente, „Entfernt“), speichern und neu laden: keine doppelte `form_id`, der Baum öffnet sich.
2. Die Vorlage „Modellvorhaben“ lässt sich im Builder öffnen.
3. Alle Tests grün, Techdocs ohne den Hinweis auf die Abschaltung.

## Offen

- Die Gegenrichtung (`fieldToForm`) ist im Backend nicht geprüft; sie könnte denselben Fehler haben und gehört dann ebenfalls zu `STORY-023`.
