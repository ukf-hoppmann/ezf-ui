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
