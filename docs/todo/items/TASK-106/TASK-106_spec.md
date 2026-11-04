# TASK-106 — Bausteinliste „Hinzufügen“ statt Knöpfe

Stand: 2026-11-04 (Baustein „Formular“ ergänzt). Auszug aus der Spec von
`TASK-099` (Abschnitt 4);
Entscheidungen und Gründe dort und in den Notizen von `TASK-099`.
Dritter Task von `STORY-022`; nach `TASK-105`.

## 1. Ziel

Neue Formulare und Felder legt man über eine übersichtliche Liste links an,
per Klick oder Ziehen. Die Knöpfe „+ Formular hinzufügen“ und „+ Feld“ und
die bisherige Palette über der Feldliste entfallen.

## 2. Aufbau

Paper „Hinzufügen“ links unter dem Paper „Aufbau“. Optik wie im alten Stand:
aufklappbare Überschriften mit Pfeil, eingerückte Einträge mit Symbol und
Text, Griff erst beim Darüberfahren.

```
▾ Formulare
    [Blatt mit Plus]  Formular
─────────────────────────────
▾ Felder
    Text und Zahlen
      Text · Ganzzahl · Dezimalzahl
    Zeit
      Datum · Datum und Uhrzeit
    Auswahl
      Auswahl · Ja/Nein
```

- Formular und Felder müssen klar getrennt sein; „Formular“ darf nicht wie
  ein Feldtyp wirken (eigenes Symbol, eigene Gruppe, Trennlinie).
- Der Feldtyp „Unterformular“ steht nicht mehr unter „Felder“; Unterformulare
  entstehen über den Baustein „Formular“ (Abschnitt 3).
- Die Zwischentitel sind nur Beschriftung, keine eigenen Gruppen zum
  Aufklappen.

## 3. Verhalten

### Baustein „Formular“: die Zone entscheidet

- Ablage im Baum: immer ein neues Hauptformular. Eingefügt an einer Linie auf
  Ebene der Hauptformulare an der Stelle des Zeigers; über einem
  Unterformular gilt die Stelle hinter dessen Hauptformular. Im Baum gibt es
  für diesen Baustein keine Ablage „in ein Formular“; das Ziel zeigt die
  Linie, nicht die Fläche einer Zeile.
- Ablage in der Feldliste (vor die getroffene Zeile, hinter die letzte, in
  ein leeres Formular): immer ein neues Unterformular-Feld (Feldtyp `form`)
  an dieser Stelle, wie heute der Feldtyp „Unterformular“ aus der Palette.
- Das gezogene Schild (Drag-Overlay) zeigt, was entsteht: „Neues
  Hauptformular“ über dem Baum, „Neues Unterformular“ über der Feldliste.
- Klick ohne Ziehen: Hauptformular am Ende anlegen und wählen (wie bisher
  „+ Formular hinzufügen“). Unterformulare entstehen nur per Ziehen; ein
  Hinweis am Baustein (z. B. Tooltip) sagt das.
- Mit der Tastatur gleich: aufnehmen, Ziel wählen, ablegen.
- Neu in der Drop-Logik (`canDrop`, `applyDrop` in `dnd/`): Einfügestelle für
  einen neuen Hauptformular-Baustein unter den Hauptformularen des Baums,
  mit Tests zuerst (Unit-Tests der Drop-Logik, erst rot, dann grün).
  Bestehende Regeln für Felder und Unterformular-Knoten bleiben.

### Feldtypen

- Klick auf einen Feldtyp: neues Feld hinter dem gewählten Feld des
  gewählten Formulars, ohne gewähltes Feld ans Ende; das neue Feld wird
  gewählt (wie bisher „+ Feld“). Ohne gewähltes Formular Einträge ausgegraut
  mit Hinweis.
- Ziehen eines Feldtyps: wie die bisherige `FieldPalette` (`TASK-098`): in die
  Feldliste vor die getroffene Zeile, hinter die letzte, in ein leeres
  Formular oder auf ein Formular im Baum (ans Ende); auch per Tastatur.
  Drop-Logik wiederverwenden, nicht neu bauen.
- Bestehende Test-IDs für Knöpfe und Palette werden ersetzt; neue nach
  Regel 7.

## 4. Nicht anfassen

- Kopfzeile, Titel, Spaltenaufbau, Eigenschaften (`TASK-104`, `TASK-105`).
- Bestehende Drop-Regeln für Felder und Unterformular-Knoten; Vorlagenmodell
  (nur nutzen, z. B. Hauptformular an einer Position einfügen).

## 5. Abnahme

1. Liste wie in Abschnitt 2, in Hell und Dunkel geprüft.
2. Klick auf Feldtyp und auf „Formular“ wie in Abschnitt 3.
3. „Formular“ ergibt im Baum ein Hauptformular an der Linie, in der Feldliste
   ein Unterformular; das Schild zeigt es vorher; auch per Tastatur.
4. Ziehen der Feldtypen mit Maus und Tastatur wie bisher die Palette.
5. Knöpfe „+ Formular hinzufügen“, „+ Feld“ und die alte Palette sind weg;
   Tests angepasst und grün; Texte in de, en, fr.
