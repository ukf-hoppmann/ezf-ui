# STORY-023 — Vorlage speichern: umgewandelte Formulare nicht doppelt halten

Änderungswunsch an das Backend für das Sprint-Meeting. Umgesetzt wird er vom Backend-Team, nicht vom Frontend. Die Frontend-Seite ist TASK-117 (und die Umwandlung aus „Entfernt“, STORY-020); beides ist abgeschaltet, bis diese Story umgesetzt ist.

## Warum

Der ProcessBuilder kann ein Hauptformular in ein Formular-Feld (Unterformular-Feld eines anderen Formulars) umwandeln und umgekehrt. Dabei bleiben alle Ids gleich: Das Formular behält seine `form_id`, seine Felder behalten ihre `field_id`.

Wird eine so umgewandelte Vorlage gespeichert, hält das Backend das Formular danach **doppelt**. Der Fehler wurde am 2026-11-05 mit der vorhandenen Vorlage „Modellvorhaben“ (`process_id` `cb18ec4a-f364-4f79-9b78-256bd3d71d77`) gefunden: Das Formular „DIZ“ (`form_id` `1bda84f8-1005-45b6-bea9-0df3c6b4bbdd`) wurde vom Hauptformular zum Formular-Feld im Formular „Koordination“. Nach dem Speichern und Neuladen liefert das Backend dieselbe `form_id`

1. als Hauptformular in der Liste `forms` (`active: true`, `form_position: 2`) und
2. verschachtelt in `child_forms` des Feldes „DIZ“ (Feld `39ed9dd6-a191-4030-be8b-9202ef945caf`, `child_form_id` = dieselbe Id).

Der Baum des Builders braucht eindeutige Ids und bricht deshalb mit „Two items were provided with the same id“ ab; die Vorlage lässt sich nicht mehr öffnen.

## Was das Frontend sendet

`persistProcessTemplate` bekommt immer die **ganze** Vorlage: alle Hauptformulare mit allen Feldern, entfernte Elemente mit `active: false`. Beim Umwandeln eines gespeicherten Hauptformulars fehlt das Formular in der Liste `forms` der Anfrage; es steht nur noch verschachtelt im neuen Feld. Das Frontend sendet es nicht zusätzlich als inaktives Hauptformular, weil dieselbe `form_id` dann zweimal in der Anfrage stünde.

## Was sich ändern soll

1. **Hauptformular wird Formular-Feld:** Steht eine `form_id` in der Anfrage nur verschachtelt (`child_forms`) und ist sie in der gespeicherten Vorlage bisher ein Hauptformular, dann ist sie danach **kein** Hauptformular mehr. Die Hauptformular-Zeile verschwindet oder wird so markiert, dass sie nicht mehr in `forms` geliefert wird. Die Felder, Werte und Eintragsbeziehungen des Formulars bleiben erhalten (gleiche Ids).
2. **Formular-Feld wird Hauptformular (Gegenrichtung):** Das Feld bleibt in der Anfrage `active: false` und ohne `child_forms` und ohne `child_form_id`; die `form_id` steht in der Anfrage als Hauptformular. Danach darf das Formular nur noch als Hauptformular geliefert werden, nicht zusätzlich im alten Feld. Bitte prüfen, ob das Backend das heute schon richtig macht; im Frontend ist es nicht getestet.
3. **Eindeutigkeit:** Nach jedem Speichern kommt jede `form_id` einer Vorlage genau einmal zurück.

Offen für das Backend-Team: Wie ein Formular „kein Hauptformular mehr“ ist (Zeile löschen, Spalte, Beziehung), und ob die Regel „ein in der Anfrage fehlendes Hauptformular ist keines mehr“ allgemein gelten darf. Das Frontend sendet entfernte Formulare mit `active: false`, endgültig gelöschte (nie gespeicherte) gar nicht.

## Bestehende Daten

Die Vorlage „Modellvorhaben“ (siehe oben) hat das Formular „DIZ“ bereits doppelt. Sie muss bereinigt werden: nur die verschachtelte Variante im Feld „DIZ“ von „Koordination“ soll bleiben, die Hauptformular-Zeile (`form_position: 2`) soll weg. Ob es weitere Vorlagen mit doppelten `form_id` gibt, bitte mit einer Abfrage prüfen.

## Abnahme

1. Eine Vorlage mit einem Hauptformular wird im Builder in ein Formular-Feld umgewandelt, gespeichert und neu geladen: jede `form_id` kommt einmal vor, das Formular steht nur im Feld.
2. Dasselbe in der Gegenrichtung (Formular-Feld mit „Nur ein Eintrag“ wird Hauptformular).
3. Die Vorlage „Modellvorhaben“ lässt sich wieder im Builder öffnen.
4. Das Frontend schaltet `conversionEnabled` in `dnd/dragData.ts` ein, die zugehörigen Tests laufen (`skipIf(!conversionEnabled)`), ein Funktionstest gegen das echte Backend bestätigt es.
