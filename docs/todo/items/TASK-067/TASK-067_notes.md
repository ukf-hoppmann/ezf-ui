# TASK-067 — Baum-Navigation und Anzeige eines Knotens

## State

- Baum mit `@mui/x-tree-view` (freie MIT-Variante; vom Owner freigegeben, solange es nichts kostet).
- Die Prozessliste aus TASK-063 verschwindet von der Seite, die Komponente bleibt.
- „Prozesse“ hängt im neuen Haupt-Tab „Details“ von `patient` (Slot `patient.details`), nicht mehr in der Übersicht.
- Der Baum steht in einem eigenen Panel mit Überschrift „Formulare“ und ist aufgewertet (Symbole je Art, Zahl der Einträge, Führungslinien, gewählter Knoten in der Primärfarbe mit Balken links).
- Keine offenen Punkte.

State confirmed after entry 2026-10-22 — Durchsicht am Bildschirm: Trennung und Aussehen des Baums (Punkte 2 und 3) (49d01a825e3c)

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
