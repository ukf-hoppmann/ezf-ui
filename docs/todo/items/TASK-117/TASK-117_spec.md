# TASK-117: Formular und Formular-Feld per Ziehen umwandeln

Quelle: Besprechung mit dem Owner am 2026-11-05 (Notizen dieser Task). Erweitert die Umwandlung aus STORY-020 (dort nur für Einträge aus „Entfernt“) auf aktive Elemente.

## Bestand

- Umwandeln gibt es im Modell schon: `formToField(template, formId, targetFormId, index?)` und `fieldToForm(template, fieldId, index?)` in `model/edit.ts`; alle Ids bleiben, das Formular wird echt umgehängt.
- Heute nur über „Entfernt“: `canDropRemoved` in `dnd/dragData.ts`, Ausführung in `dnd/applyDrop.ts`, Ziehlabel „wird Hauptformular / Formular-Feld“ in `dnd/BuilderDnd.tsx`.
- Linien zwischen Hauptformularen im Baum: `formGap` (`FormTree.tsx`).

## Gesten

| Gezogen | Ziel | Ergebnis |
|---|---|---|
| Aktives Hauptformular im Baum (`form`) | Feldliste der Mitte: Ende (`fieldList`) oder vor ein Feld (`field`) | wird Formular-Feld an dieser Stelle (`formToField`) |
| Unterformular im Baum (`subform`) | Linie zwischen Hauptformularen (`formGap`) | sein Formular-Feld wird Hauptformular an dieser Stelle (`fieldToForm`) |
| Formular-Feld in der Feldliste (`field`, Typ `form`) | Linie im Baum (`formGap`) | wird Hauptformular an dieser Stelle (`fieldToForm`) |

## Regeln

- Zum Hauptformular nur Formular-Felder mit „Nur ein Eintrag“ (`single_child_formvalue`) und Unterformular, wie bei „Entfernt“. Sonst ist das Ziel gesperrt und das Ziehlabel sagt, dass erst „Nur ein Eintrag“ eingeschaltet werden muss.
- Ein Hauptformular geht nur in eine Liste eines aktiven Formulars, das nicht es selbst ist und nicht darunter liegt (`isFormWithin`); sonst gesperrt mit Hinweis im Ziehlabel. Ziel ist das Formular, das gerade in der Mitte angezeigt wird.
- Das Ziehlabel sagt vor dem Loslassen, was passiert (vorhandene Texte wiederverwenden).
- Bisherige Gesten bleiben unverändert: Hauptformulare untereinander sortieren, Unterformular/Feld auf eine Formularzeile des Baums verschieben, Felder in der Liste sortieren.
- Nach dem Umwandeln: Auswahl wie beim Ziehen aus „Entfernt“ (ein neues Hauptformular wird gewählt; ein neues Formular-Feld lässt das angezeigte Formular stehen).
- Kein Menü „Umwandeln“ in dieser Task (Owner: erst nur Ziehen).
- Kein doppelter Code: dieselbe Regel- und Ausführungslogik wie für „Entfernt“ nutzen (gemeinsame Hilfsfunktionen statt Kopie).

## Nicht anfassen

- Bereich „Entfernt“ und sein Menü, Palette „Hinzufügen“, Vorschau.

## Abnahme

1. Hauptformular aus dem Baum in die Feldliste eines anderen Formulars ziehen macht es dort zum Formular-Feld; Ids bleiben.
2. Unterformular aus dem Baum oder Formular-Feld aus der Liste auf eine Linie der Hauptformulare ziehen macht es dort zum Hauptformular, wenn „Nur ein Eintrag“ an ist; sonst gesperrt mit Hinweis.
3. Ziehen in sich selbst oder darunter ist gesperrt.
4. Ziehlabel sagt jeweils, was entsteht.
5. Bestehende Ziehgesten und „Entfernt“ funktionieren unverändert (Tests grün).
6. Tests (Regeln in `canDrop`, `applyDrop`, Integration), Techdocs, Texte in de, en, fr.
