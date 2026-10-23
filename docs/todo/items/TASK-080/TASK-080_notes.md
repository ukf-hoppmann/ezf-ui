# TASK-080 — Aktionen für Einträge oben im Baum und im Formular-Kopf

## State

Umgesetzt und gemergt (modularRefactor): Eine feste Leiste mit Kopieren und „+“ gilt für das angezeigte Formular und steht zum Vergleich oben im Baum und im Kopf des Formulars; die Symbole an den Zeilen sind weg. Der Baum scrollt allein unter festem Kopf. Tests, `tsc`, ESLint grün. Offen: Ansicht in der App, Entscheidung des Owners, welcher Ort bleibt.

State confirmed after entry 2026-10-23 — Umsetzung: Leiste der Aktionen statt Symbole an den Zeilen (f751e3405a30)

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
