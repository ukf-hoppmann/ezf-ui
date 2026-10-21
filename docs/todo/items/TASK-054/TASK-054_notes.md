# TASK-054 — Schutz vor Datenverlust beim Seitenwechsel (Tab, Sidebar, Adresse)

## 2026-10-20 — Ziel verallgemeinert

### Discussed

- Anforderung des Owners: Der Core soll Seitenwechsel registrieren, damit z. B. ein neu angelegter, noch nicht gespeicherter Patient beim Tab-Wechsel nicht verloren geht.
- Option: eigener Eintrag unter EPIC-001 statt Erweiterung von TASK-054.

### Decided

- TASK-054 wird erweitert statt eines neuen Eintrags.
- Das Ziel ist allgemein: ein Mechanismus im Core, der Datenverlust beim Seitenwechsel verhindert; später auch für bearbeitete Prozesse u. Ä.
- Erster Nutzer ist `patient` mit Bearbeiten der Stammdaten und Neuanlage; daher neue Abhängigkeit zu TASK-045.
- Titel, Ziel, Abnahmekriterien und Zusammenfassung entsprechend angepasst.

### Open

- Ob der Task wegen des allgemeinen Charakters unter EPIC-001 statt STORY-006 gehören sollte.
