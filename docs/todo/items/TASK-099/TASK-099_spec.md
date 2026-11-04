# TASK-099 — Layout der Bearbeitungsseite des Builders

Stand: 2026-11-04. Entscheidungen: Notizen von `TASK-099` (Themen 1 bis 6).
Gilt für die Seite „Editor“ des Plugins `process-builder`.

## 1. Ziel

Die Bearbeitungsseite wirkt aufgeräumt wie der alte Stand: links Aufbau und
Bausteine, in der Mitte die Felder des gewählten Formulars, rechts die
Eigenschaften und die entfernten Elemente. Die Teile sind einzelne
Komponenten und lassen sich später ohne neue Logik anders anordnen.

## 2. Aufbau

```
Kopfzeile: [Vorlagenname, direkt bearbeitbar]  [Neu] [Öffnen ▾]   [Bearbeiten | Vorschau] ● ungespeichert [Speichern]
┌ links ─────────────┐ ┌ Mitte ────────────────────┐ ┌ rechts ───────────┐
│ Aufbau (Baum)      │ │ Formularname (Titel)  ⋯   │ │ Eigenschaften     │
├────────────────────┤ │ Feldliste                 │ ├───────────────────┤
│ Hinzufügen         │ │                           │ │ Entfernt          │
│  ▾ Formulare       │ │                           │ │ (STORY-020)       │
│  ▾ Felder          │ │                           │ │                   │
└────────────────────┘ └───────────────────────────┘ └───────────────────┘
```

- Die Kern-Seitenleiste bleibt (`layout: { sidebar: true }`); später wird der
  Builder einer von mehreren Einträgen.
- Jede Komponente steht in einem eigenen Paper: „Aufbau“, „Hinzufügen“,
  Feldliste, „Eigenschaften“, „Entfernt“. Kein Paper im Paper; schlicht
  (Rahmen oder leicht abgehobene Fläche), in Hell und Dunkel geprüft.

## 3. Kopfzeile

- Über allen drei Spalten. Links der Name der Vorlage als Titel, direkt
  bearbeitbar; das bisherige Feld „Name der Vorlage“ entfällt. Prüffehler
  (leer, Trenner) erscheinen am Titel.
- Daneben zwei schlanke Knöpfe „Neu“ und „Öffnen ▾“ (`TemplatePicker` des
  ProcessManagers mit Pfeil); kein Menü „Vorlage ▾“, keine Änderung an der
  API des ProcessManagers.
- Rechts der Umschalter „Bearbeiten | Vorschau“ (`STORY-019`), der Hinweis
  „ungespeichert“ bei ungespeicherten Änderungen und „Speichern“.
- Verhalten von Neu, Öffnen und Speichern unverändert (Rückfragen, Fehler).

## 4. Links: Aufbau und Hinzufügen

- „Aufbau“: der bisherige Baum der Formulare (`FormTree`), unverändert in
  Verhalten und Ablageziel. Der Knopf „+ Formular hinzufügen“ entfällt.
- „Hinzufügen“: Liste der Bausteine ohne Knöpfe, Optik wie im alten Stand:
  aufklappbare Überschriften mit Pfeil, eingerückte Einträge mit Symbol,
  Griff erst beim Darüberfahren.
  - Gruppe „Formulare“: ein Baustein „Formular“ (eigenes Symbol, Blatt mit
    Plus).
  - Trennlinie.
  - Gruppe „Felder“ mit Zwischentiteln: „Text und Zahlen“ (Text, Ganzzahl,
    Dezimalzahl), „Zeit“ (Datum, Datum und Uhrzeit), „Auswahl“ (Auswahl,
    Ja/Nein). Der Feldtyp „Unterformular“ steht nicht mehr hier.
- Baustein „Formular“: der Ort der Ablage entscheidet, was entsteht.
  - Ablage im Baum: immer ein neues Hauptformular, eingefügt an der Linie auf
    Ebene der Hauptformulare an der Stelle des Zeigers (über einem
    Unterformular: hinter dessen Hauptformular). Im Baum wird nicht zwischen
    „zwischen“ und „hinein“ unterschieden.
  - Ablage in der Feldliste (auch in ein leeres Formular): immer ein neues
    Unterformular-Feld an dieser Stelle.
  - Das gezogene Schild zeigt, was entsteht: „Neues Hauptformular“ oder
    „Neues Unterformular“.
  - Klick ohne Ziehen: Hauptformular am Ende, wird gewählt (wie bisher
    „+ Formular hinzufügen“). Unterformulare entstehen nur per Ziehen (auch
    Tastatur); ein Hinweis am Baustein sagt das.
- Klick auf einen Feldtyp fügt ein neues Feld hinter dem gewählten Feld des
  gewählten Formulars ein (wie bisher „+ Feld“); ohne gewähltes Feld ans Ende.
  Ziehen wie bisher die Palette (`TASK-098`), auch auf ein Formular im Baum.
  Der Knopf „+ Feld“ entfällt.

## 5. Mitte: Formular

- Titel ist der Formularname, direkt bearbeitbar; das bisherige Feld „Label
  des Formulars“ entfällt. Prüffehler am Titel.
- Menü ⋯ neben dem Titel mit „Formular entfernen“; der rote Knopf entfällt.
- Darunter die Feldliste (`FieldList`) mit Umsortieren und Ablageziel wie
  bisher.

## 6. Rechts: Eigenschaften und Entfernt

- „Eigenschaften“: Einstellungen des gewählten Felds (`FieldSettings`), mit
  „Feld entfernen“. Ohne gewähltes Feld ein kurzer Hinweis.
- Die Wahl des Felds gilt für die ganze Seite (heute lokaler Zustand in
  `FieldsEditor`), damit Liste und Eigenschaften in getrennten Spalten
  zusammenarbeiten.
- „Entfernt“: Paper unter „Eigenschaften“; Inhalt und Verhalten nach Spec
  `STORY-020`, umgesetzt in dieser Story, nicht mit dem Layout.

## 7. Vorschau

- Im Modus „Vorschau“ bleibt links nur „Aufbau“; „Hinzufügen“ und die rechte
  Spalte sind ausgeblendet; die Mitte zeigt das gewählte Formular mit
  `FormView`. Einzelheiten und Umsetzung in `STORY-019`.

## 8. Später prüfen

- Vorlage als Wurzel im Baum; Klick auf Vorlage oder Formular zeigt rechts
  dessen Namen zur Bearbeitung (statt Titel in Kopfzeile und Mitte).

## 9. Abnahme

1. Seite zeigt Kopfzeile und drei Spalten mit Papers wie in Abschnitt 2.
2. Name der Vorlage und des Formulars sind im Titel bearbeitbar, mit
   Prüffehlern; die alten Namensfelder und Knöpfe sind weg.
3. Bausteine per Klick und per Ziehen; „Formular“ ergibt im Baum ein
   Hauptformular, in der Feldliste ein Unterformular, per Klick ein
   Hauptformular.
4. Einstellungen des gewählten Felds stehen rechts.
5. Bestehende Tests angepasst und grün; Test-IDs nach Regel 7; Sichtprüfung
   in Hell und Dunkel.
