# TASK-108 — Builder: Kopfzeile schlanker, Prozessname und Neu/Öffnen in den Baum

## State

- Goal/Status: Angelegt, noch nicht begonnen; wartet auf Entscheidungen des Owners (2026-11-04)
- Next step: Owner entscheidet Name des Papers, Kopfzeile ganz weg oder schmale Leiste, Umgang mit langen Namen; danach Spec und Plan (2026-11-04)
- Open: Name des Papers; Kopfzeile weg oder schmal; lange Prozessnamen im Baum (2026-11-04)
- Decided: Task unter STORY-022 angelegt, required_for_parent Ja (2026-11-04)
- References: TASK-106 (Hinzufügen), TASK-104 (Kopfzeile), TASK-105 (Spalten), Notizen TASK-099 (2026-11-04)

State confirmed after entry 2026-11-04 — Anlass und Bewertung der Vorschläge des Owners (94b8ff66f76d)

## 2026-11-04 — Anlass und Bewertung der Vorschläge des Owners

### Discussed

- Anlass: Nach Sicht auf TASK-106 schlug der Owner vor: (2) „Aufbau“ besser benennen oder weglassen und den Prozessnamen als Textfeld oben in den Baum, (3) Neu/Öffnen als Symbole in den Baum, (6) Bearbeiten/Vorschau und Speichern besser platzieren, dann ist die Kopfzeile überflüssig. Die Punkte 1, 4, 5 (Hinzufügen ohne Akkordeon, Formular entfernen als Symbol, Hover-Texte) wurden schon in TASK-106 umgesetzt.
- Bewertung zu 2: Der Prozessname als Wurzel des Baums ist stimmig. Haken: Der Baum ist schmal (200–300 px), lange Namen werden eng; der Titel in der Kopfzeile hat Platz. Zum Namen des Papers: „guide tree“ wäre in en und fr wieder eigen zu übersetzen; Empfehlung ist „Struktur“ oder kein Titel.
- Bewertung zu 3: Neu und Öffnen wirken auf die ganze Vorlage; als Symbole neben dem Prozessnamen passt das (Datei-Menü). Die Vorlagenauswahl des ProcessManagers (`TemplatePicker`) braucht dafür einen Symbol-Auslöser, ist also mehr als ein Verschieben.
- Bewertung zu 6: Ohne Kopfzeile fehlt ein fester Ort für Umschalter, „ungespeichert“ und Speichern; sie dürfen beim Scrollen nicht wegrutschen. Eine schmale Leiste nur mit diesen drei Elementen wäre ehrlicher als eine versteckte Lösung.

### Decided

- Der Owner ließ den Task mit „Task anlegen“ anlegen (2026-11-04); required_for_parent Ja, weil er das Layout der Story ändert.

### Open

- Name des Papers: „Struktur“, ein englischer Name wie „guide tree“ oder kein Titel
- Kopfzeile ganz weg (Umschalter und Speichern an anderem festen Platz) oder schmale Leiste nur mit Umschalter, „ungespeichert“ und Speichern
- Prozessname im schmalen Baum: Umgang mit langen Namen (Kürzen mit Hover-Text, mehrzeilig oder im Mittelpaper)
