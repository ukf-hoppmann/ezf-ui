# TASK-080 — Aktionen für Einträge oben im Baum und im Formular-Kopf

## State

- Goal/Status: Entschieden und umgesetzt: Leiste nur im Formular-Kopf, nur Kopieren (2026-11-03)
- Next step: keiner (2026-11-03)
- Open: keine (2026-11-03)
- Decided: Ort der Leiste ist der Formular-Kopf; „+“ der Leiste entfällt, neue Einträge über den Knopf am Unterformular-Feld (2026-11-03)
- References: STORY-014; Seite „Prozesse“ mit Prozess-Karten (Commits 3872c9b, 1a384d7) (2026-11-03)

State confirmed after entry 2026-11-03 — Entscheidung: Leiste nur im Formular-Kopf, nur Kopieren (ef01b0b8e84f)

## 2026-10-23 — Umsetzung: Leiste der Aktionen statt Symbole an den Zeilen

### Discussed

- Der Owner will die Symbole nur beim Überfahren sehen, damit der Baum nicht voll wird. Das kollidiert mit dem Aufklappen langer Namen (TASK-079): Das aufgeklappte Feld deckt das Zeilenende zu. Varianten: Symbole wandern mit, Name unter der Zeile, Aufklappen verzögert.
- Einwand des Owners: Bei langen Namen müsste die Maus weit über ein enges Feld, und beim Verrutschen verschwindet es. Seine Idee: die Aktionen oben im Baum-Kopf (wo „Forms“ steht), für das gerade angezeigte Formular.
- Haken, die genannt wurden: Ein Hauptformular mit Unterformular-Feldern braucht ein „+“, nur eines ganz ohne Felder bleibt leer. Das „+“ gehört zu einem Feld, bei mehreren Feldern ein Menü. Man muss den Eintrag erst wählen, um ihn zu kopieren. Bei ungespeicherten Formularen ausgegraut mit Grund. Feste Höhe, damit nichts springt. Der Wegfall des „+“ an der Zeile ändert die frühere Entscheidung zu TASK-070.
- Alternative: die Leiste im Kopf des Formular-Panels.

### Decided

- Owner (2026-10-23): ja zur Leiste. Sie steht zum Vergleich an beiden Orten (oben im Baum und im Kopf des Formulars), die Symbole an den Zeilen entfallen.
- Der Baum wird höchstens so hoch wie das Fenster und scrollt allein; Kopf und Leiste scrollen nicht mit (Owner).
- Kopieren: nur bei Einträgen, bei „nur ein Eintrag“ fehlt es, bei ungespeichertem Eintrag ausgegraut. „+“: je Unterformular-Feld, das noch einen Eintrag aufnimmt; ein Feld startet sofort, mehrere öffnen ein Menü; bei ungespeichertem Formular ausgegraut.

### Open

- Aussehen und Verhalten in der App nicht gesehen, nur Tests (jsdom hat kein Layout).
- Owner entscheidet, welcher Ort bleibt (Baum oder Formular-Kopf); danach den anderen samt Test-IDs entfernen.

## 2026-10-23 — Feinschliff nach dem Ansehen: Leiste auch in der Prozessliste, kein „+“ im Formular-Kopf

### Discussed

- Im Kopf des Formulars hat das Unterformular-Feld schon einen eigenen Knopf „Neuer Eintrag“ (Zeile im Formular); das „+“ in der Leiste dort ist doppelt.
- Über der Prozessliste (der zweite Baum mit den Prozessen als Liste) fehlte die Leiste; dort stehen rechts „+“ für einen neuen Prozess und „Alles einklappen“.

### Decided

- Das „+“ entfällt in der Leiste im Formular-Kopf (Owner); Kopieren bleibt dort.
- Die Leiste steht zusätzlich über der Prozessliste, links von den Knöpfen für neuen Prozess und Einklappen (Owner): Kopieren und das „+“ für den Eintrag des Formulars links, „+“ neuer Prozess rechts. Jetzt drei Orte zum Vergleich: oben im Baum, über der Prozessliste, im Formular-Kopf (ohne „+“).

### Open

- Welche Orte bleiben (Owner nach dem Ansehen).
- Aussehen in der App nicht von der KI geprüft.

## 2026-10-23 — Beschriftete Zeilen in der Prozessliste

### Discussed

- Über der Prozessliste standen links Kopieren und „+“ für den Eintrag, rechts „+“ für einen neuen Prozess und „Alles einklappen“ in einer Zeile. Man sieht nicht, welches Symbol wozu gehört.
- Vorschlag des Owners: oben „Prozesse“ mit seinen Symbolen, darunter „Formulare“ mit seinen. Eine Überschrift in der Mitte des Baums (über den Formularen des gewählten Prozesses) wäre natürlicher, scrollt aber weg; die Aktionen sollen nicht wegscrollen.

### Decided

- Zwei beschriftete Zeilen über der Liste (Owner-Vorschlag umgesetzt): „Prozesse“ mit „+“ neuer Prozess und „Alles einklappen“, darunter „Formulare“ mit Kopieren und „+“ für das angezeigte Formular. Die Zeile „Formulare“ steht nur, wenn ein Prozess offen ist.
- Beide Zeilen stehen fest, nur der Baum darunter scrollt; das Panel ist höchstens 480 Pixel hoch.

### Open

- Aussehen in der App nicht von der KI geprüft.
- Welche Orte der Leiste bleiben (Owner).

## 2026-11-03 — Entscheidung: Leiste nur im Formular-Kopf, nur Kopieren

### Discussed

- Beim Umbau der Seite „Prozesse“ zu Prozess-Karten (zwei Baum-Varianten zusammengelegt) fiel der Ort über der Prozessliste (`list`) weg; die Leiste stand danach über den Karten (`tree`) und im Formular-Kopf (`form`).
- Nach der Sichtprüfung wollte der Owner über den Karten nur noch den Sortier-Knopf: keine Überschriften „Prozesse“/„Formulare“ und keine Leiste mit „+“ für Unterformulare.
- Damit waren „+“ in der Leiste und der Ort `tree` ungenutzter Code; Vorschlag: entfernen und TASK-080 abschließen.

### Decided

- Die Leiste steht nur im Kopf des Formulars und enthält nur Kopieren (Owner, 2026-11-03).
- Neue Einträge entstehen über den Knopf „Neuer Eintrag“ am Unterformular-Feld im Formular; das „+“ der Leiste samt Menü der Felder entfällt.
- `EntryActionsBar` ohne `place` und `withAdd`; `nodeActions` liefert nur noch `key` und `copy`; Test-IDs `entryActions` und `entryActionCopy` ohne Ort; Texte `subform.addBlocked` und `subform.newEntryIn` entfernt.
