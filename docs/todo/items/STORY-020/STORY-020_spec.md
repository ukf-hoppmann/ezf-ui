# NEW-builder-entfernte — Entfernte Elemente anzeigen und wiederherstellen

Stand: 2026-11-03. Entscheidungen: Notizen von `TASK-081` (Thema 8).
Baut auf `NEW-builder-vorlagen` und `NEW-builder-ziehen` auf.

## 1. Ziel

Entfernte (deaktivierte) Formulare und Felder lassen sich wiederfinden und
zurückholen, an ihren alten Platz oder in ein anderes Formular.

## 2. Verhalten

- Schalter „Entfernte anzeigen“ (Vorgabe aus). Eingeschaltet erscheinen
  entfernte Hauptformulare und Unterformulare ausgegraut im Baum und entfernte
  Felder ausgegraut in der Feldliste, an ihrem Platz. Keine eigene Spalte.
- Entfernte Formulare sind wählbar; ihre Felder erscheinen ausgegraut.
- „Wiederherstellen“ am Element stellt es an seinem alten Platz her (die
  Reihenfolge bleibt dafür erhalten, Spec `NEW-builder-vorlagen` 5.3). Bei
  einem Feld, dessen Formular selbst entfernt ist, ist der Knopf ausgegraut
  mit dem Hinweis: Feld auf ein Formular im Baum ziehen oder das Formular
  wiederherstellen.
- Ein entferntes Feld (auch Subformular-Feld mit seinem Unterformular) lässt
  sich auf ein aktives Formular im Baum ziehen: es wird reaktiviert und am Ende
  eingefügt (dieselbe Funktion wie Verschieben). Auf entfernte Formulare kann
  nichts abgelegt werden.
- Mit dem Formular kommen seine Felder, mit dem Subformular-Feld sein
  Unterformular zurück.
- Optionen einer Auswahl werden weiter im Eigenschaftsbereich aktiviert.
- Ein gleiches Label nach dem Wiederherstellen verhindert das Speichern
  (Prüfung im Vorlagenmodell).

## 3. Abnahme

1. Schalter blendet entfernte Elemente ein und aus.
2. Wiederherstellen am alten Platz für Formulare und Felder; mit Inhalt.
3. Ein Feld eines entfernten Formulars lässt sich in ein aktives Formular
   ziehen; das Formular bleibt entfernt.
4. Tests; Test-IDs nach Regel 7.
