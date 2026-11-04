# STORY-020 — Entfernte Elemente anzeigen und wiederherstellen

Stand: 2026-11-04. Entscheidungen: Notizen von `TASK-081` (Thema 8);
Ort der Anzeige geändert in `TASK-099` (Thema 5).
Baut auf `STORY-017` und `STORY-018` auf; Layout nach Spec `TASK-099`.

## 1. Ziel

Entfernte (deaktivierte) Formulare und Felder lassen sich wiederfinden und
zurückholen, an ihren alten Platz oder in ein anderes Formular.

## 2. Verhalten

- Bereich „Entfernt“ als eigenes Paper in der rechten Spalte, unter
  „Eigenschaften“, aufklappbar. Er zeigt die entfernten Elemente der ganzen
  Vorlage, gruppiert nach „Formulare“ (Haupt- und Unterformulare) und
  „Felder“ (mit dem Formular, aus dem sie stammen). Ohne entfernte Elemente
  ist er zugeklappt bzw. zeigt einen kurzen Hinweis.
- Baum und Feldliste zeigen nur aktive Elemente; kein Schalter
  „Entfernte anzeigen“, kein Einblenden am Platz.
- „Wiederherstellen“ am Eintrag stellt das Element an seinem alten Platz her
  (die Reihenfolge bleibt dafür erhalten, Spec `STORY-017` 5.3). Bei einem
  Feld, dessen Formular selbst entfernt ist, ist der Knopf ausgegraut mit dem
  Hinweis: Feld auf ein Formular im Baum ziehen oder das Formular
  wiederherstellen.
- Ein entferntes Feld (auch Subformular-Feld mit seinem Unterformular) lässt
  sich aus dem Bereich auf ein aktives Formular im Baum ziehen: es wird
  reaktiviert und am Ende eingefügt (dieselbe Funktion wie Verschieben).
  Auf entfernte Formulare kann nichts abgelegt werden.
- Mit dem Formular kommen seine Felder, mit dem Subformular-Feld sein
  Unterformular zurück.
- Optionen einer Auswahl werden weiter im Eigenschaftsbereich aktiviert.
- Ein gleiches Label nach dem Wiederherstellen verhindert das Speichern
  (Prüfung im Vorlagenmodell).

## 3. Abnahme

1. Der Bereich „Entfernt“ listet entfernte Formulare und Felder gruppiert;
   Baum und Feldliste zeigen sie nicht.
2. Wiederherstellen am alten Platz für Formulare und Felder; mit Inhalt.
3. Ein Feld eines entfernten Formulars lässt sich aus dem Bereich in ein
   aktives Formular im Baum ziehen; das Formular bleibt entfernt.
4. Tests; Test-IDs nach Regel 7.
