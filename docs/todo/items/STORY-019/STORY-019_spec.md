# STORY-019 — Vorschau einer Vorlage

Stand: 2026-11-04. Entscheidungen: Notizen von `TASK-081` (Thema 7);
Ort des Umschalters und Layout aus `TASK-099` (Thema 6).
Baut auf `STORY-017` auf.

## 1. Ziel

Man prüft im Builder, wie ein Formular der Vorlage in der Erfassung aussieht
und sich verhält, ohne zu speichern.

## 2. Verhalten

- Umschalter „Bearbeiten | Vorschau“ in der Kopfzeile der Seite (Spec
  `TASK-099`, Abschnitt 3); der Modus steht als
  Ansichts-Parameter in der URL (z. B. `mode=preview`). Kein eigener
  Sidebar-Eintrag: der Entwurf lebt nur in der Seite.
- Links bleibt nur „Aufbau“ (der Baum); „Hinzufügen“ und die rechte Spalte
  sind ausgeblendet. In der Mitte steht statt der Feldliste das gewählte
  Formular mit `FormView` von `process-manager`, gefüllt aus dem
  Entwurf.
- Alle Regeln der Erfassung wirken: Pflicht, Sperren, Voreinstellungen,
  Höchstdatum, später Eingabemuster.
- Knopf „Prüfen“ zeigt die Fehler wie beim Speichern (`showAllErrors`);
  gesendet wird nichts.
- Testeingaben bleiben, solange man in der Vorschau ist; beim Wechsel zurück
  verfallen sie. Sie ändern den Entwurf nicht und zählen nicht als
  ungespeicherte Änderung.
- Subformular-Feld: zeigt sein Label und einen Knopf „Unterformular öffnen“,
  der im Entwurf zum Unterformular springt (`form=` in der URL, ohne
  Speichern, `useNavigateUnguarded`). Testeinträge in Unterformularen gibt es
  nicht; ein Unterformular testet man, indem man es öffnet oder im Baum wählt.

## 3. Änderung in `process-manager`

- `SubformField` (das Subformular-Feld der Erfassung) bekommt einen kleinen,
  optionalen Kontext `SubformOpenProvider` mit Text und Aktion des Knopfs. Ohne
  ihn ändert sich nichts. Mit ihm zeigt das Feld nur sein Label und einen
  Knopf (ohne Eintragszahl) und braucht weder Knoten noch Aktionen der
  Prozess-Seite. So nutzt die Vorschau dieselbe Komponente wie die Erfassung;
  die Vorschau liefert Text „Unterformular öffnen“ und die Aktion. Allgemein,
  ohne Wissen über den Builder; Doku in `docs/techdocs/interfaces.md`
  („Formular-Engine“). Heute zeigt `SubformField` außerhalb der Prozess-Seite
  nichts.

## 4. Abnahme

1. Umschalten zwischen Bearbeiten und Vorschau; Neuladen bleibt im Modus.
2. In der Vorschau verhalten sich alle Feldtypen wie in der Erfassung; „Prüfen“
   markiert Fehler; nichts wird gesendet.
3. „Unterformular öffnen“ springt zum Unterformular, ohne zu speichern und
   ohne Rückfrage.
4. Die Erfassung im ProcessManager ist unverändert; Tests; Test-IDs nach
   Regel 7.
