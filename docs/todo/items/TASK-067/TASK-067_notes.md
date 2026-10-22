# TASK-067 — Baum-Navigation und Anzeige eines Knotens

## State

- Baum mit `@mui/x-tree-view` (freie MIT-Variante), Prozessliste aus TASK-063 jetzt als Panel über dem Baum; „Prozesse“ im Tab „Details“ von `patient`; Baum und Formular auf je einem Paper, auf Fensterhöhe begrenzt.
- Offen: Drei Wege zu „Neuer Prozess“ stehen zum Vergleichen drin (Eintrag im Auswahlfeld, Knopf „Neu“ am Feld, Panel über dem Baum); der Owner entscheidet am 2026-10-23, welche bleiben (Erinnerung NOTE-011).

State confirmed after entry 2026-10-22 — Offene Entscheidung: Wege zu „Neuer Prozess“ (954240099e0e)

## 2026-10-22 — Planung: Baum-Baustein und Prozessliste

### Discussed

- Baum-Baustein: MUI hat keinen Baum. A) eigener schlichter Baum aus MUI `List` (kein Paket, volle Kontrolle); B) `@mui/x-tree-view` (Tastaturbedienung, Auf-/Zuklappen fertig). Geprüft: `@mui/x-tree-view` 9.16.0 steht unter MIT-Lizenz und ist kostenlos; nur `@mui/x-tree-view-pro` ist kostenpflichtig. Peer-Abhängigkeiten passen (`@mui/material` ^9, React 19).
- Prozessliste aus TASK-063 (Platzhalter bis zum Baum): A) verschwindet von der Seite, die Komponente bleibt; B) bleibt über dem Baum.

### Decided

- 2026-10-22: `@mui/x-tree-view` (nur die freie MIT-Variante, nicht die Pro-Variante) wird als Laufzeit-Abhängigkeit aufgenommen; Freigabe des Owners nach Architekturregel 9 unter der Bedingung, dass es nichts kostet.
- 2026-10-22: Die Prozessliste verschwindet von der Seite; die Komponente bleibt für eine spätere Anordnung.

## 2026-10-22 — Durchsicht am Bildschirm: Platz der Seite (Punkt 1)

### Discussed

- Owner nach dem Ansehen: „Prozesse“ ist kein Eintrag der Übersicht, sondern Teil eines Haupt-Tabs „Details“ (wie `DetailViewRootLayout` im Altcode). Dazu Wünsche: Baum und Formular sichtbar trennen (Punkt 2), Baum optisch aufwerten, passend zum Rest (Punkt 3).
- Besitzer des Tabs „Details“: A) `patient` mit Sidebar-Slot `patient.details`, `process-manager` hängt „Prozesse“ ein (Details zum gewählten Patienten, offen für weitere Plugins; ohne Einträge zeigt der Tab nach Regel 4.4 den Hinweis); B) `process-manager` mit eigener Sidebar (Tab verschwindet mit dem Plugin, andere müssten `process-manager` voraussetzen).

### Decided

- 2026-10-22: Variante A. `patient` stellt den Haupt-Tab „Details“ mit Slot `patient.details`; „Prozesse“ hängt sich dort ein. Die Prozessübersicht (STORY-015) bleibt in der Übersicht.

### Open

- Punkt 2: Trennung von Baum und Formular.
- Punkt 3: Aussehen des Baums.

## 2026-10-22 — Durchsicht am Bildschirm: Trennung und Aussehen des Baums (Punkte 2 und 3)

### Discussed

- Trennung von Baum und Formular, am Mockup verglichen: Linie (senkrechte Trennlinie, schlicht) oder Panel (Baum in eigener, leicht abgesetzter Fläche mit Rand und Überschrift „Formulare“, wie die Sidebar als eigene Fläche).
- Aussehen des Baums: heute schlicht (nur Pfeile, grauer Hintergrund am gewählten) oder aufgewertet: Symbole je Art (Formular, Ordner, Punkt), Hauptformulare kräftiger, Unterformular-Felder klein und grau mit Zahl der Einträge, feine Führungslinie bei eingerückten Knoten, gewählter Knoten mit hellem Hintergrund in der Primärfarbe und farbigem Balken links; alles aus dem Theme.

### Decided

- 2026-10-22: Panel.
- 2026-10-22: aufgewerteter Baum wie im Mockup.

## 2026-10-22 — Offene Entscheidung: Wege zu „Neuer Prozess“

### Discussed

- Drei Wege stehen zum Vergleichen nebeneinander: A) Eintrag „Neuer Prozess …“ im Auswahlfeld der Kopfzeile (öffnet das Menü der Vorlagen), B) Knopf „Neu“ direkt am Feld (verbunden, gleich hoch), C) Panel „Prozesse“ mit Liste und Knopf über dem Baum. Alle rufen dasselbe auf (`startNew`). Weitere Skizzen: Prozesse als oberste Ebene im Baum mit Eintrag „Neuer Prozess“ am Ende.

### Open

- Welche Wege bleiben? Entscheidung des Owners am 2026-10-23 nach dem Ansehen in der App; die nicht gewählten werden dann entfernt (ProcessesPanel, Knopf „Neu“ bzw. Eintrag im Feld, ggf. die Spec von STORY-013 und die Techdocs anpassen).
