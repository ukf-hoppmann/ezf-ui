# STORY-006 — Patientendaten als Basis-Plugin, Core bleibt reines Gerüst

## 2026-10-09 — Erweiterung: keine Fachdomäne im Core, Patient als Basis-Plugin

### Discussed

- Der Core soll keine fachliche Domäne enthalten, auch nicht den Patienten. Er ist nur das Gerüst, das alles verdrahtet; Patientendaten sind eine Erweiterung (Plugin) wie die anderen.
- Das Patienten-Plugin ist vermutlich zentral: Fast alles baut auf Patienten auf, die meisten Plugins brauchen also Zugriff darauf. Es steht damit in einer anderen Rolle als ein gewöhnliches Fach-Plugin (Basis-Plugin).
- Stand der Architektur: Regel 1.2 erlaubt Plugin-Importe in Plugins aus `requires` (nur über deren `index.ts`); Regel 3.4 macht ein Plugin inaktiv, wenn ein benötigtes inaktiv ist; Regel 5.3 weist Zustand, den voneinander unabhängige Plugins teilen, dem Core zu, und erlaubt das Teilen über `requires`. Die Registry löst `requires` transitiv in topologischer Reihenfolge auf und erkennt Zyklen und unbekannte Einträge. Der Mechanismus trägt ein Basis-Plugin im Grundsatz schon; offen ist, ob er in der Praxis reicht.

### Decided

- STORY-006 ändert Ziel und Titel: kein Core-Domänenaufbau mehr, stattdessen Patientendaten als Basis-Plugin und Prüfung des Abhängigkeitsmodells. Die Vorgabe kam vom Projektverantwortlichen.
- Der Core bleibt frei von Fachlogik; Regel 5.3 (gemeinsamer Zustand gehört in den Core) ist für Fachdaten neu zu fassen.

### Open

- Reicht das bestehende `requires` für ein Basis-Plugin, oder braucht es eine eigene Stufe (z. B. ein Feld im Manifest, ein Rang im Katalog oder eine Regel, welche Plugins von welchen abhängen dürfen)? Ein Fach-Plugin dürfte dann Basis-Plugins nutzen, aber nicht umgekehrt; ein Basis-Plugin dürfte nur von niedrigeren Stufen abhängen.
- Wie wirkt sich das aus, wenn das Patienten-Plugin ausfällt oder abgeschaltet ist? Fast die ganze App wäre dann inaktiv (Regel 3.4). Was zeigt die App dann?
- Brauchen manche Plugins den Patienten nur optional (z. B. eine Übersicht ohne gewählten Patienten)? Dann wäre eine optionale Abhängigkeit zu klären.
- Wie vertragen sich Regel 5.3 und der Store (Slices mit genau einem Besitzer, STORY-005) mit einem Patienten-Plugin, das den Zustand besitzt und lesend an viele Plugins gibt?
- Wohin gehört das Lesen des Patienten aus der URL (`?piz=`): ins Patienten-Plugin oder als Mechanismus in den Core?

## 2026-10-19 — Klärung läuft in TASK-001

### Discussed

- Die Klärung der Story wird in `TASK-001` („STORY-006 klären und spezifizieren“) besprochen; das vollständige Protokoll (Themenplan, Optionen, Entscheidungen, offene Punkte) steht in dessen Notizen. TASK-041 ist darin aufgegangen.
- Die offenen Fragen vom 2026-10-09 werden dort als Themen geführt: URL/`?piz=` unter C, Stufen und optionale Abhängigkeit unter E, Ausfall des Patienten-Plugins unter F, Regel 5.3 und Store unter D/E.
- Die geteilte Tabelle in `src/shared` ist als `TASK-044` ausgelagert.

## 2026-10-20 — Prüfung der Tasks auf Umsetzbarkeit

### Discussed

- TASK-047 (exakte PIZ) und TASK-049 (Suchfeld) brauchen die Übersetzung in das Backend-Filterformat aus dem Adapter von TASK-044.

### Decided

- TASK-044 ist Abhängigkeit von TASK-047 und TASK-049; TASK-044 hat das Kriterium 7 (Adapter auch ohne Tabelle nutzbar).
- Die Bausteine der Stammdaten-Maske werden vor Beginn von TASK-050 geklärt (Notizen von TASK-050).

## 2026-10-20 — Spec auf die Tasks aufgeteilt

### Discussed

- Damit jede Task ohne den Kontext der Klärung umgesetzt werden kann, bekommt sie ihren Anteil der Spec (Weg c, Vorgabe des Projektverantwortlichen). Was mehrere Tasks betrifft, bleibt nur in der Spec der Story.

### Decided

- Task-Specs angelegt für TASK-044, TASK-046, TASK-047, TASK-048, TASK-049 und TASK-050; TASK-045 bekommt ihre Spec nach der Klärung.
- Die Story-Spec behält Ziel, Umfang, Aufteilung, Grundsätze zum aktuellen Patienten, Regeln für abhängige Plugins, Abhängigkeitsmodell, Ausfall, Datenschutz, Altlasten, Nachweis und „Neu in der Spec“.

### Open

- Bei der Aufteilung neu festgelegt, noch zu bestätigen: Kopfzeile der Übersicht bis TASK-049 leer; „Neuer Patient“ bis TASK-045 ohne Funktion oder ausgeblendet; bei geänderter PIZ nach dem Speichern wird mit der neuen PIZ navigiert.

## 2026-10-20 — Festlegungen aus der Aufteilung bestätigt

### Decided

- Die Kopfzeile der Übersicht ist zunächst leer und wird gefüllt, sobald ihre Elemente entstehen.
- Der Knopf „Neuer Patient“ ist Teil von TASK-045 (nicht TASK-049); Ziel und Abschlusskriterien von TASK-045 und die Spec von TASK-049 sind angepasst. TASK-045 bekommt eine eigene Spec nach der Klärung.
- Ändert sich beim Speichern der Stammdaten die PIZ, wird mit der neuen PIZ navigiert (TASK-050).
