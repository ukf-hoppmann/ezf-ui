# TASK-108 — Kopfzeile schlanker, Prozessname und Neu/Öffnen in den Baum

Stand: 2026-11-05. Entscheidungen: Notizen von `TASK-108` (Themen 1 bis 4).
Baut auf `TASK-104` bis `TASK-107` auf (Story `STORY-022`).

## 1. Ziel

Die Kopfzeile über den Spalten entfällt. Alles, was die ganze Vorlage
betrifft, steht in der linken Spalte: oben die Prozess-Karte mit Name, Neu und
Öffnen, darunter der Baum, darunter „Hinzufügen“, unten ein fester Fuß mit
„Bearbeiten | Vorschau“ und „Speichern“. Mitte und rechts sind reine
Arbeitsfläche.

## 2. Linke Spalte

```
┌──────────────────────────────────┐
│ [Baum-Symbol] Modellvorhaben     │  Prozess-Karte, feste Höhe für 2 Zeilen
│               Genomsequenzierung │  [Neu] [Öffnen] als Symbole
├──────────────────────────────────┤
│   ├ Koordination           [🗑]  │  Baum ohne Titel; Papierkorb nur beim
│   ├ Pathologie                   │  Darüberfahren / an der gewählten Zeile
│   └ DIZ                          │
│ Hinzufügen …                     │  (unverändert aus TASK-106)
│                                  │  ← eigener Scrollbereich
├──────────────────────────────────┤
│ [Bearbeiten | Vorschau]          │  fester Fuß, bleibt beim Scrollen stehen
│ [Speichern]                      │
└──────────────────────────────────┘
```

- Das Paper über dem Baum hat keinen Titel mehr (bisher „Aufbau“).
- Die linke Spalte scrollt in sich; der Fuß steht fest am unteren Rand der
  Spalte. Die Spalten bleiben gleich hoch (`TASK-105`).
- Im Modus „Vorschau“ bleiben Prozess-Karte, Baum und Fuß; „Hinzufügen“ ist
  ausgeblendet (wie bisher).

## 3. Prozess-Karte

- Aussehen wie die Prozess-Karte der Detailansicht (`ProcessCard` in
  `src/plugins/process-manager/ProcessCardList.tsx`): Rahmen, Symbol
  `AccountTreeOutlined`, Name fett; größer als die Zeilen des Baums. Kein
  Datum. Kein Import aus internen Dateien des ProcessManagers; das Aussehen
  wird nachgebaut oder über `src/shared` geteilt, wenn das ohne Umbau der
  Detailansicht geht.
- Der Name bricht auf bis zu zwei Zeilen um; ab der dritten Zeile „…“, dann
  zeigt das Darüberfahren den ganzen Namen. Die Karte hat immer die Höhe für
  zwei Zeilen, damit nichts springt.
- Klick auf den Namen macht ihn zum Textfeld über die Breite der Karte
  (bisher `EditableTitle` in der Kopfzeile); Neu und Öffnen sind solange
  ausgeblendet. Prüffehler (leer, Trenner) erscheinen an der Karte wie bisher
  am Titel, ohne dass sich die Höhe ändert, soweit möglich.
- Der Baum hängt optisch als Kinder unter der Karte (Einrückung,
  Führungslinie). Technisch ist die Karte kein Knoten des MUI-Baums;
  Auswahl, Sortieren und Ablegen bleiben unverändert.

## 4. Neu und Öffnen

- Zwei Symbol-Knöpfe rechts in der Prozess-Karte, oben ausgerichtet.
- Beide mit Hover-Text über `HintTooltip` (`TASK-106`): kommt verzögert,
  verschwindet beim Drücken und bleibt weg, bis der Zeiger den Knopf
  verlässt. Der Hover-Text von „Öffnen“ darf die geöffnete Liste nie
  überdecken, auch nicht, wenn die Liste per Tastatur geöffnet wurde
  (Hover-Text schließen, solange die Liste offen ist).
- „Öffnen“ nutzt `TemplatePicker` des ProcessManagers. Ein reiner
  Symbol-Knopf braucht einen zugänglichen Namen (`aria-label`); reicht
  `TemplatePicker` das nicht durch, ist eine kleine, allgemeine Prop an seiner
  öffentlichen API erlaubt (Doku in `docs/techdocs/interfaces.md`).
- Verhalten unverändert: Rückfrage bei ungespeicherten Änderungen,
  Vorlagenauswahl, „Neu“ und „Öffnen“ springen zurück zu „Bearbeiten“.
- Auch beim Laden, bei einem Fehler und bei unbekannter Vorlage (heute
  `TemplateHeader` ohne Titel) bleiben Neu und Öffnen erreichbar: dann in der
  Prozess-Karte ohne Namen.

## 5. Fuß: Bearbeiten/Vorschau und Speichern

- Umschalter „Bearbeiten | Vorschau“ unverändert in der Funktion.
- „Speichern“ ist nur aktiv, wenn es ungespeicherte Änderungen gibt, sonst
  ausgegraut; der aktive Knopf zeigt die Änderungen an. Der bisherige Hinweis
  „ungespeichert“ entfällt. Während des Speicherns ausgegraut wie bisher.
  Nach einem abgelehnten Speichern bleibt er aktiv.
- Beide über die Breite der Spalte.

## 6. Papierkorb im Baum

- An Zeilen von Hauptformularen ein Papierkorb-Symbol rechts am Zeilenende,
  sichtbar beim Darüberfahren und an der gewählten Zeile (auch bei
  Tastaturfokus), mit Hover-Text wie im Formulartitel.
- Klick entfernt (deaktiviert) das Formular sofort, ohne Rückfrage, gleiche
  Aktion wie im Titel (`actions.removeForm`). Der Klick wählt die Zeile nicht
  und startet kein Ziehen.
- Unterformulare haben kein Symbol (sie werden über ihr Feld entfernt).
- Der Papierkorb im Formulartitel (`FormEditorPanel`) bleibt zusätzlich.

## 7. Entfällt

- `TemplateHeader` (Kopfzeile) und der Hinweis „ungespeichert“.
- Der Titel „Aufbau“ über dem Baum.

## 8. Nicht anfassen

- Mitte (Formulartitel, Feldliste), rechte Spalte, „Hinzufügen“, Drop-Logik,
  Vorlagenmodell, Vorschau-Logik.

## 9. Abnahme

1. Keine Kopfzeile; linke Spalte wie in Abschnitt 2, Fuß bleibt beim Scrollen
   stehen.
2. Prozess-Karte wie in Abschnitt 3: zwei Zeilen ohne Springen, Bearbeiten
   mit Prüffehlern.
3. Neu und Öffnen als Symbole mit Hover-Text, der beim Klick verschwindet und
   die Liste von „Öffnen“ nie überdeckt; auch in Lade- und Fehlerzuständen.
4. „Speichern“ nur bei ungespeicherten Änderungen aktiv.
5. Papierkorb im Baum wie in Abschnitt 6; der im Titel bleibt.
6. Tests angepasst und grün, Test-IDs nach Regel 7, Texte in de, en, fr,
   Techdocs angepasst; Sichtprüfung in Hell und Dunkel.
