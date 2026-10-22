# TASK-063 — Plugin-Gerüst, Prozessliste und Vorlagenauswahl

## State

- Rumpf der Seite zeigt bis TASK-067 die Prozessliste als Platzhalter.
- Umsetzung nach Spec STORY-013; keine offenen Punkte.

State confirmed after entry 2026-10-22 — Seitenrumpf bis TASK-067 (7d792774d1a6)

## 2026-10-22 — Seitenrumpf bis TASK-067

### Discussed

- Baum und Formular kommen erst mit TASK-066 und TASK-067. Bis dahin braucht der Rumpf der Seite „Prozesse“ einen Inhalt.
- Option A: Prozessliste (eigene Komponente laut Spec) im Rumpf als Platzhalter. Pro: Auswahl am Bildschirm prüfbar, Komponente wird ohnehin gebraucht. Contra: wird mit TASK-067 neu angeordnet.
- Option B: nur ein Hinweis auf den gewählten Prozess, Liste noch nicht bauen. Pro: weniger Code jetzt. Contra: Liste fehlt für die spätere Anordnung.

### Decided

- Owner: Option A, Prozessliste im Rumpf als Platzhalter bis TASK-067 (Empfehlung).
