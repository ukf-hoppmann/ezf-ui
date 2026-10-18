# TASK-014 — Dialog-Demoseite für die Entwicklung

## 2026-09-30 — Anlass und Umfang

### Discussed

- Der Projektverantwortliche wollte das Aussehen der Dialoge sehen. Geprüft wurden ein Selenium-Test (braucht ein neues Paket, Regel 9) und eine Demo-Seite; die Bestätigung für ein Paket steht aus.

### Decided

- Vorerst eine Demo-Seite nur im Entwicklungsmodus, erreichbar unter `?demo=dialogs` (Regel 4.2: per URL erreichbar). Sie liegt in `src/app` als Entwicklerwerkzeug, nutzt nur die öffentliche API des Core und wird über einen dynamischen Import nur im Entwicklungsmodus geladen. Texte der Seite sind fest deutsch, weil es ein reines Entwicklerwerkzeug ist.
- Task unter STORY-007, nicht Pflicht für die Story, Priorität niedrig.

### Open

- Ob später ein Selenium-Test für den Dialog-Ablauf gewünscht ist (neues Paket, Freigabe nötig).
