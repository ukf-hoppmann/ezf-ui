# STORY-003 — Plugin-Registry und Aktivierung per Config

## 2026-09-29 — Planung und Zerlegung

### Discussed

- Die Plugin-Registry war nur durch die Architekturregeln 1, 3 und 6 und die Staffelung aus TASK-002 festgelegt; Form und Ablauf waren offen.
- Der Projektverantwortliche möchte erst das Vorgehen besprechen und die Story feiner in Tasks zerlegen, statt gleich umzusetzen.
- Logging muss von Anfang an mitgedacht werden; es betrifft Core und alle Plugins, nicht nur die Registry.

### Decided

- Zerlegung in TASK-003 (Konzept klären und Specs schreiben), TASK-004 (App-Config laden und prüfen), TASK-005 (Plugins erkennen, aktivieren und laden), TASK-006 (ESLint-Regel für `requires`).
- Logging wird eine eigene Story (STORY-007); STORY-003 sowie TASK-004 bis TASK-006 hängen davon ab.
- Besprechungen und Entscheidungen stehen in den Notizen des Tasks, der sie umsetzt; hier steht nur, was die Story als Ganzes betrifft. Die Einträge dieses Tages wurden entsprechend auf TASK-003 bis TASK-006, STORY-004, STORY-005 und STORY-007 verteilt.

## 2026-10-01 — Abhängigkeit von STORY-007 entfernt

### Discussed

- STORY-003 hing als Ganzes von STORY-007 ab, obwohl Ziel und Abschlusskriterien kein Logging nennen. Die Abhängigkeit stammt aus der ersten Planung vor der Zerlegung des Loggings in Tasks.

### Decided

- STORY-007 ist keine Abhängigkeit von STORY-003 mehr. Was die Registry vom Logging braucht, steht als Teilabhängigkeit in den Tasks: TASK-004 hängt von TASK-013 ab, TASK-005 von TASK-010 und TASK-013. Logging ist eingebunden; dass STORY-007 noch nicht abgeschlossen ist (Funktionstest nach Backend-Änderung, optionales TASK-012), blockiert STORY-003 nicht.

## 2026-10-01 — Abschlusskriterien geprüft

### Discussed

- Alle Pflicht-Tasks (TASK-003 bis TASK-006) sind abgeschlossen. Die Kriterien sind durch Tests abgedeckt: An- und Abschalten des Beispiel-Plugins, nicht geladener Code inaktiver Plugins, eigene i18n-Texte (`pluginStartup.test.tsx`); inaktives `requires` (`resolvePlugins.test.ts`); ungültige Config (`validateAppConfig.test.ts`, `startupConfig.test.tsx`); ESLint-Regel (`architectureBoundaries.requires.test.ts`). `npm test`: 481 von 481 Tests bestanden.

### Decided

- Status auf Awaiting confirmation gesetzt.
