# NEW-builder-ziehen — Vorlagen per Ziehen umbauen

Stand: 2026-11-03. Entscheidungen: Notizen von `TASK-081` (Thema 5, Altlast 5).
Baut auf `NEW-builder-vorlagen` auf (Spec dort, Abschnitte 5, 7, 8).

## 1. Ziel

Felder, Hauptformulare und Optionen lassen sich durch Ziehen umsortieren,
neue Felder aus einer Palette ziehen und Felder sowie Unterformulare durch
Ziehen auf ein Formular im Baum verschieben.

## 2. Technik

- `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` als
  Laufzeit-Abhängigkeiten (Regel 9, vom Owner freigegeben am 2026-11-03).
- Ein Drag-&-Drop-System für Liste, Palette und Baum; der Baum bleibt
  `SimpleTreeView`, seine Knoten werden Ablageziele bzw. sortierbar. Keine
  weitere Baum-Bibliothek.
- Typisierte Drag-Daten (`data: { kind, … }`), keine IDs mit Präfix; die
  Verzögerung des Ziehens wird je ziehbarem Element gesetzt.
- Jede Bewegung geht auch per Tastatur (Griff fokussieren, Pfeiltasten,
  Enter).
- Das Ablegen ruft die Funktionen des Vorlagenmodells auf (einfügen,
  verschieben, umsortieren); keine eigene Logik im Drag-&-Drop-Code.

## 3. Umsortieren (`NEW-builder-sortieren`)

| Wo | Was |
|---|---|
| Feldliste | alle Felder des Formulars, auch Subformular-Felder |
| Baum | nur Hauptformulare untereinander |
| Eigenschaftsbereich einer Auswahl | Optionen |

Unterformulare werden im Baum nicht umsortiert (der Baum zeigt die normalen
Felder dazwischen nicht); ihre Reihenfolge gilt in der Feldliste.

## 4. Palette und Verschieben (`NEW-builder-palette-verschieben`)

- Palette mit den acht Feldtypen; Ziehen in die Feldliste an eine Stelle oder
  auf ein Formular im Baum (dann ans Ende). Dieselbe Funktion wie „+ Feld“.
- Feld aus der Feldliste auf ein aktives Formular im Baum ziehen (Haupt- oder
  Unterformular) = verschieben, auch bei benutzten Vorlagen.
- Unterformular-Knoten im Baum auf ein anderes Formular ziehen = sein
  Subformular-Feld verschieben.
- Regeln: das Subformular-Feld nimmt sein Unterformular mit; nicht in sich
  selbst oder darunter; das Feld landet am Ende; das Ziel wird kurz
  hervorgehoben. Ein gleiches Label im Ziel verhindert das Speichern
  (Prüfung im Vorlagenmodell).

## 5. Abnahme

1. Felder, Hauptformulare und Optionen lassen sich per Maus und Tastatur
   umsortieren; die Reihenfolge bleibt nach dem Speichern erhalten.
2. Ein Feldtyp aus der Palette landet an der Stelle des Ablegens.
3. Felder und Unterformulare lassen sich auf ein anderes Formular im Baum
   ziehen; Ablegen in sich selbst ist nicht möglich.
4. Tests (auch für die Tastatur); Test-IDs nach Regel 7.
