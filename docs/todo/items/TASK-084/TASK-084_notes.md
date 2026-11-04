# TASK-084 — Kombinierte Ansicht: Prozess-Karten mit Baum, Karte „Neuer Prozess“

## State

- Goal/Status: Abgeschlossen: Prozess-Karten mit Baum, Karte „Neuer Prozess“, Sortieren (2026-11-04)
- Next step: keiner (2026-11-04)
- Open:
  - Voller Testlauf unter normaler Last wiederholen (2026-11-04)
- Decided:
  - Neuer Prozess klappt auf, erstes Formular gewählt (2026-11-03)
  - Sortier-Knopf nach Zeit oder Vorlage, neueste oder älteste oben, gemerkt bis zum Neuladen (2026-11-03)
  - Klick auf gewählte Karte klappt nur auf oder zu; kein „alle zuklappen“ (2026-11-03)
  - Vorlagen-Karte `primary`, gewählte Karte dunkleres Grau mit Rahmen (2026-11-03)
  - Kopf steht, Karten und Baum scrollen; keine Überschriften, nur Sortieren (2026-11-03)
  - Ziel und Kriterien an die Karten-Lösung angepasst (2026-11-04)
- References: TASK-080, STORY-014, EPIC-002; Commits 2e6b54b, 1a384d7, 3872c9b (2026-11-04)

State confirmed after entry 2026-11-04 — Ziel und Kriterien angepasst, Abschluss (a257e8ed2c73)

## 2026-11-04 — Kombinierter Tree-View: Besprechung und Umsetzung (2026-11-03)

### Discussed

- Ziel des Owners: die beiden Baum-Varianten kombinieren. Aus der oberen die farblich abgehobene Prozess-Fläche, aus der unteren die Prozesse als Wurzeln (mehrere Prozesse sichtbar, ein Klick öffnet den Baum darunter und schließt den vorherigen). Ganz oben eine Karte mit Dropdown für die Vorlage, Plus startet sie.
- Thema 1 Nach dem Plus: A neuer Prozess klappt auf, erstes Formular gewählt, vorheriger klappt zu; B neue Karte bleibt zu; C aufgeklappt ohne Formular. Empfehlung A.
- Thema 2 Reihenfolge: A neueste oben, B älteste oben, C nach Vorlage gruppiert. Owner wollte eine Auswahl per Sortier-Knopf. Merken: nein, im Browser (localStorage, über einen neuen Core-Dienst) oder im Backend; Owner lehnte den Core-Umbau ab und wollte nur kurzfristig merken, Optionen dann: gar nicht oder solange die App offen ist.
- Thema 3 Zuklappen: A Klick auf die offene Karte klappt zu, B wirkungslos; Knopf „alle zuklappen“ bei A entbehrlich.
- Thema 4 Aussehen: A Stil wie die Formulare im Baum, B Auswahl über Flächenfarbe, C Vorlagen-Karte als schlichte Zeile. Owner verwies auf die Farben des alten Designs (UKF-Farben); Vorschlag: Vorlagen-Karte `primary`, gewählte Karte `secondary` (UKF-Rot).
- Thema 5 Viele Prozesse: A alles scrollt, B Kopf steht, Karten scrollen, C zusätzlich Filter. Empfehlung B.
- Nach der Sichtprüfung (2026-11-03): Rot für die gewählte Karte war zu stark; Überschriften „Prozesse“/„Formulare“ und die Aktionsleiste mit „+“ über dem Baum entbehrlich.

### Decided

- Thema 1: A (Owner).
- Thema 2: Sortier-Knopf mit „Nach Zeit“ / „Nach Vorlage“ (gruppiert, darin nach Zeit) und „Neueste oben“ / „Älteste oben“; Vorgabe nach Zeit, neueste oben. Gemerkt nur solange die App offen ist (Store-Fach des Plugins), weg nach Neuladen und Abmelden; kein Core-Dienst, kein Browser-Speicher (Owner).
- Thema 3: A ohne „alle zuklappen“; Zuklappen ist nur Anzeige, der Prozess bleibt gewählt und das Formular stehen (Owner).
- Thema 4: Aufbau wie im neuen Design, Vorlagen-Karte in `primary`. Gewählte Karte nach der Sichtprüfung in dunklerem Grau mit Rahmen statt Rot (Owner); Farben dürfen später angepasst werden.
- Thema 5: B (Owner).
- Kopf ohne Überschriften, nur der Sortier-Knopf; Aktionsleiste nur im Formular-Kopf, nur Kopieren (Owner, siehe TASK-080).
- Festlegungen der Umsetzung: Vorlagen-Karte zeigt zuerst die Vorlage des gewählten Prozesses, ohne Prozess „Vorlage wählen“ und Plus gesperrt; ein neuer ungespeicherter Prozess steht immer oben; bei „Nach Vorlage“ folgen die Gruppen der Richtung.
- Umgesetzt und auf modularRefactor: 60e24cd, 2e6b54b, Merge 1a384d7, 3872c9b, 169c344.

### Open

- Ziel und Kriterien beschreiben noch den Zwischenstand („Prozess-Button als Wurzel“, „Neu-Button als Dropdown zur Prozesswahl“); Anpassung an die Karten-Lösung braucht das Ja des Owners.
- Voller Testlauf nach 169c344 nicht stabil wegen Last auf dem Laptop (auch ohne die Änderung); Wiederholung steht aus.

## 2026-11-04 — Ziel und Kriterien angepasst, Abschluss

### Discussed

- Ziel und Kriterien beschrieben den Zwischenstand vor der Besprechung (Prozess-Button als Wurzel, Neu-Button als Dropdown zur Prozesswahl).

### Decided

- Owner (2026-11-04): Titel, Ziel und Kriterien an die Karten-Lösung angepasst und die Aufgabe abgeschlossen.

### Open

- Voller Testlauf unter normaler Last steht aus (der letzte scheiterte an der Last, auch ohne die Änderung).
