# TASK-116: Builder-Feinschliff

Quelle: Wünsche und Entscheidungen des Owners vom 2026-11-05 (Notizen dieser Task). Baut auf dem Layout aus STORY-022 (TASK-104 bis TASK-108) und dem Bereich „Entfernt“ aus STORY-020 auf; erst nach STORY-020 umsetzen.

## 1. Start mit neuer Vorlage

- Steht keine Vorlage in der Adresse (`template` fehlt), startet der Editor sofort eine neue Vorlage, als hätte der Nutzer „Neu“ geklickt (Adresse wird per `replace` zu `template=new`, kein zusätzlicher Verlaufseintrag).
- Der leere Zustand mit dem Hinweis „Öffne eine Vorlage oder lege eine neue an“ (`notice.none`) entfällt samt Text in allen Sprachen, wenn er sonst nirgends gebraucht wird.
- Eine unberührte neue Vorlage gilt wie bisher als unverändert: keine Rückfrage beim Verlassen, Speichern ausgegraut.
- Betroffen: `pages/EditorPage.tsx`.

## 2. „Eigenschaften“ und „Entfernt“ als Akkordeons

- Beide Paper der rechten Spalte haben einen klickbaren Kopf mit Pfeil wie heute „Entfernt“ (`RemovedPanel`), Titel „Eigenschaften“ bzw. „Entfernt (n)“. Die Köpfe stehen immer an derselben Stelle; nichts wird ein- oder ausgeblendet.
- Wählt der Nutzer ein Feld (Liste oder anders), klappt „Eigenschaften“ von selbst auf. Ein Wechsel auf ein anderes Feld lässt es offen.
- Zuklappen von „Eigenschaften“ hebt die Auswahl des Felds nicht auf.
- Ohne gewähltes Feld startet „Eigenschaften“ zugeklappt; klappt der Nutzer es auf, steht der bisherige Hinweis („Wähle ein Feld …“).
- „Entfernt“ verhält sich wie heute (startet zu).
- Der gemeinsame Kopf wird nicht doppelt gebaut: das Akkordeon-Verhalten (Kopf, Pfeil, `aria-expanded`) kommt in eine gemeinsame Komponente oder in `EditorPanel`, die beide nutzen.
- Betroffen: `PropertiesPanel.tsx`, `RemovedPanel.tsx`, `EditorPanel.tsx` (oder neue kleine Komponente), `EditorColumns.tsx`.

## 3. Höhe der rechten Spalte

- Beide offen: jeder bekommt die Hälfte der Höhe der Spalte; der Inhalt scrollt in seinem Paper.
- Nur einer offen: er bekommt die ganze restliche Höhe, der andere nur seinen Kopf.
- Beide zu: nur die zwei Köpfe oben, darunter leer.
- Die Seite selbst wächst dabei nie (feste Höhe wie heute).

## 4. Hover-Texte an den Einstellungen

Über `HintTooltip` (verschwindet beim Klick, bleibt zu bis die Maus die Stelle verlässt), am Schalter bzw. an der Überschrift:

| Einstellung | Hover-Text (de) |
|---|---|
| Pflichtfeld | Das Feld muss ausgefüllt sein, sonst lässt sich das Formular nicht speichern. |
| Eindeutiger Wert | Der Wert darf nicht schon in einem anderen Prozess vergeben sein, z. B. eine Fallnummer. Ein doppelter Wert verhindert das Speichern. |
| Nur ein Eintrag (Unterformular) | Das Unterformular kann pro Prozess nur einmal ausgefüllt werden. |
| Voreinstellung (Ja/Nein) | Womit das Feld in einem neuen Prozess vorbelegt ist. |

- en und fr sinngemäß übersetzen.
- Betroffen: `FieldSettings.tsx`, `BoolPresetSetting.tsx`, `locales/*.json`.

## 5. Papierkorb in der Feldzeile

- Jede Zeile der Feldliste (`FieldList.tsx`) bekommt rechts neben den Kennzeichen (Pflicht, Eindeutig, …) ein kleines Papierkorb-Symbol wie beim Formular (`DeleteOutlinedIcon`, `IconButton size="small"`).
- Sichtbar nur, wenn die Maus über der Zeile ist oder die Zeile gewählt ist; der Platz ist immer reserviert (`visibility`, nicht ein-/ausblenden), damit die Zeile nicht springt. Mit der Tastatur erreichbar.
- Klick entfernt das Feld ohne Rückfrage (`actions.removeField`), es landet in „Entfernt“; war es gewählt, endet die Auswahl. Der Klick wählt die Zeile nicht vorher aus.
- Hover-Text „Feld entfernen“ über `HintTooltip`.
- Der Knopf „Feld entfernen“ in den Eigenschaften bleibt.
- `FieldList` kennt den Entwurf nicht: das Entfernen kommt als Callback (z. B. `onRemove(fieldId)`) herein.

## Nicht anfassen

- Linke Spalte, Baum, Fuß, Vorschau; Verhalten von „Entfernt“ (Liste, Wiederherstellen, Ziehen) außer dem Kopf und der Höhe.

## Abnahme

1. Aufruf des Editors ohne `template` zeigt sofort eine neue, leere Vorlage; kein Hinweistext.
2. Rechts stehen immer zwei Köpfe „Eigenschaften“ und „Entfernt (n)“; Feldauswahl klappt Eigenschaften auf; Zuklappen behält die Auswahl.
3. Beide offen: je halbe Höhe; einer offen: volle Höhe; beide zu: nur Köpfe.
4. Die vier Einstellungen zeigen die Hover-Texte; sie verschwinden beim Klick.
5. Feldzeilen zeigen bei Hover oder Auswahl einen Papierkorb; Klick entfernt das Feld ohne Rückfrage nach „Entfernt“; die Zeilen springen nicht.
6. Tests (Komponenten- und Seitentests) und Techdocs angepasst, Texte in de, en, fr.
