# NOTE-006
Uid: c34a1cc8-1708-4b2e-a81a-c54ce855edab
Summary: Beim ersten gemeinsamen Daten-Plugin klären: wie fein es Hooks, Mutationen und das Ungültigmachen seines Caches freigibt
Status: waiting
Topic: TOPIC-001
Review: 2026-11-13T09:35:10.665456Z
Mode: any
Created: 2026-10-14T09:35:10.668676Z
Updated: 2026-10-14T09:35:10.668676Z
Archived: false
Deleted:

Aus der Spec-Prüfung von TASK-038 (2026-10-14).

Grundsatz: Andere Plugins nutzen nur, was der Besitzer über seine index.ts freigibt (Regeln 2.1, 5.1, 5.3). Offen ist, wie fein ein reines Daten-Plugin (z. B. processes für ProcessManager und ProcessBuilder) freigibt:

- Hooks und Mutationen einzeln freigeben (eine Zeile je API) ist billig.
- Für jedes Ungültigmachen eine eigene Funktion zu schreiben (api.util.invalidateTags) kann bei Daten-Plugins lästig werden.
- Das ganze API-Objekt freizugeben wäre bequem, erlaubt aber jedem abhängigen Plugin, beliebige Einträge ungültig zu machen oder den Cache direkt zu ändern.

Zu prüfen, sobald das erste gemeinsame Plugin entsteht; ggf. Muster in interfaces.md beschreiben.
