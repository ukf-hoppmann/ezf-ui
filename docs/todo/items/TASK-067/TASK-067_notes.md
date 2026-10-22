# TASK-067 — Baum-Navigation und Anzeige eines Knotens

## State

- Baum mit `@mui/x-tree-view` (freie MIT-Variante; vom Owner freigegeben, solange es nichts kostet).
- Die Prozessliste aus TASK-063 verschwindet von der Seite, die Komponente bleibt.
- Keine offenen Punkte.

State confirmed after entry 2026-10-22 — Planung: Baum-Baustein und Prozessliste (29c6fe02a5e9)

## 2026-10-22 — Planung: Baum-Baustein und Prozessliste

### Discussed

- Baum-Baustein: MUI hat keinen Baum. A) eigener schlichter Baum aus MUI `List` (kein Paket, volle Kontrolle); B) `@mui/x-tree-view` (Tastaturbedienung, Auf-/Zuklappen fertig). Geprüft: `@mui/x-tree-view` 9.16.0 steht unter MIT-Lizenz und ist kostenlos; nur `@mui/x-tree-view-pro` ist kostenpflichtig. Peer-Abhängigkeiten passen (`@mui/material` ^9, React 19).
- Prozessliste aus TASK-063 (Platzhalter bis zum Baum): A) verschwindet von der Seite, die Komponente bleibt; B) bleibt über dem Baum.

### Decided

- 2026-10-22: `@mui/x-tree-view` (nur die freie MIT-Variante, nicht die Pro-Variante) wird als Laufzeit-Abhängigkeit aufgenommen; Freigabe des Owners nach Architekturregel 9 unter der Bedingung, dass es nichts kostet.
- 2026-10-22: Die Prozessliste verschwindet von der Seite; die Komponente bleibt für eine spätere Anordnung.
