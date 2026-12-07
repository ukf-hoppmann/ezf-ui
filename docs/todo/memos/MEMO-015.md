# MEMO-015
Uid: 480ff985-09ef-4818-9c12-9582b937eb73
Summary: Backend-Team: Filter für inaktive Prozesse in der Prozessübersicht besprechen
Status: waiting
Topic: TOPIC-001
Review: 2026-12-08T07:00:00Z
Mode: any
Created: 2026-12-04T12:04:25.771075Z
Updated: 2026-12-04T12:04:25.771075Z
Archived: false
Deleted:

Entschieden am 2026-12-07: Inaktive Prozesse sollen in der Prozessübersicht vorkommen. Standardmäßig sind sie ausgeblendet; ein Schalter in der Kopfzeile der Übersicht nimmt sie hinein, dann erscheinen sie ausgegraut. Der Schalter ist nur lokaler Zustand der Ansicht (`useState`).

**Morgen früh mit dem Backend-Team besprechen:** Für diesen Filter muss das Backend angepasst werden. Die Übersicht lädt die Zeilen seitenweise vom Backend (Sortieren, Filtern und Blättern laufen dort); im Frontend lässt sich nach „inaktiv“ nicht filtern, ohne das Blättern und die Gesamtzahl zu verfälschen.

Eckpunkte für das Gespräch:

1. **Filter im Backend:** Die Patiententabelle mit festem Parameter `pid` (Vorlage) soll einen Parameter bekommen, der inaktive Prozesse ein- oder ausschließt (etwa wie `includeInactives` bei den Formular-Endpunkten). Vorgabe der UI: ohne den Parameter bleiben inaktive Prozesse draußen. Das gilt für die Zeilen und für die Gesamtzahl.
2. **Kennzeichen je Zeile:** Wenn inaktive Prozesse dabei sind, muss jede Zeile sagen, ob ihr Prozess aktiv ist (Flag `active`), damit die UI sie ausgrauen kann.
3. **Mehrere Prozesse je Patient:** Ein Patient kann mehrere Prozesse derselben Vorlage haben, jeweils mit eigener `process_value_id`. Heute geht die Übersicht von einer Zeile je Patient aus (Zeilen-ID ist die PIZ; bei der Auswahl gilt der neueste Prozess). Zu klären: Liefert das Backend eine Zeile je Patient oder je Prozess? Wenn je Prozess, muss die Zeile die `process_value_id` mitliefern. Wenn je Patient, welcher Prozess gilt, wenn der neueste inaktiv ist und ein älterer aktiv?
4. **Zeitplan:** Die UI-Umsetzung wartet auf die Antwort; die Aufgabe im Backlog hängt an diesem Gespräch.

Danach: Ergebnis in die Notes der Aufgabe zur Übersichts-Filterung eintragen, dann das Memo auf `done` setzen.
