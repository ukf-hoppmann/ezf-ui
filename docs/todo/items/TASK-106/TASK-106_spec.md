# TASK-106 — Bausteinliste „Hinzufügen“ statt Knöpfe

Stand: 2026-11-04. Auszug aus der Spec von `TASK-099` (Abschnitt 4);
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
    [Blatt mit Plus]  Neues Hauptformular
─────────────────────────────
▾ Felder
    Text und Zahlen
      Text · Ganzzahl · Dezimalzahl
    Zeit
      Datum · Datum und Uhrzeit
    Auswahl
      Auswahl · Ja/Nein
    Verschachtelung
      Unterformular   (Symbol: Doppelordner)
```

- Formular und Felder müssen klar getrennt sein; „Neues Hauptformular“ darf
  nicht wie ein Feldtyp wirken (eigenes Symbol, eigene Gruppe, Trennlinie).
- Die Zwischentitel sind nur Beschriftung, keine eigenen Gruppen zum
  Aufklappen.

## 3. Verhalten

- Klick auf einen Feldtyp: neues Feld hinter dem gewählten Feld des
  gewählten Formulars, ohne gewähltes Feld ans Ende; das neue Feld wird
  gewählt (wie bisher „+ Feld“). Ohne gewähltes Formular nichts tun bzw.
  Eintrag ausgegraut mit Hinweis.
- Ziehen eines Feldtyps: wie die bisherige `FieldPalette` (`TASK-098`): in die
  Feldliste vor die getroffene Zeile, hinter die letzte, in ein leeres
  Formular oder auf ein Formular im Baum; auch per Tastatur. Drop-Logik
  (`canDrop`, `applyDrop`) wiederverwenden, nicht neu bauen.
- Klick auf „Neues Hauptformular“: Hauptformular am Ende anlegen und wählen
  (wie bisher „+ Formular hinzufügen“). Ziehen eines Hauptformulars ist nicht
  Teil dieses Tasks.
- Bestehende Test-IDs für Knöpfe und Palette werden ersetzt; neue nach
  Regel 7.

## 4. Nicht anfassen

- Kopfzeile, Titel, Spaltenaufbau, Eigenschaften (`TASK-104`, `TASK-105`).
- Drop-Regeln und Vorlagenmodell.

## 5. Abnahme

1. Liste wie in Abschnitt 2, in Hell und Dunkel geprüft.
2. Klick auf Feldtyp und auf „Neues Hauptformular“ wie in Abschnitt 3.
3. Ziehen mit Maus und Tastatur wie bisher die Palette.
4. Knöpfe „+ Formular hinzufügen“, „+ Feld“ und die alte Palette sind weg;
   Tests angepasst und grün; Texte in de, en, fr.
