# NOTE-003
Uid: 1a242cd4-65f1-4d8c-bd1c-c68f455f5f97
Summary: Seitenwechsel: alte Ansicht bleibt beim Laden kurz stehen
Status: dropped
Topic: TOPIC-001
Review: 2026-11-08T11:49:54.194764Z
Mode: any
Created: 2026-10-09T11:49:47.449953Z
Updated: 2026-10-22T19:21:53.470489Z
Archived: true
Deleted:
Links:
- reference ezf-ui:STORY-004

Auslöser: Wenn Seiten merklich langsam laden oder Nutzer einen Klick ohne Reaktion melden.

Beobachtung vom 2026-10-05 im Dev-Server: Beim ersten Klick auf einen Sidebar-Eintrag, dessen Seite noch geladen werden musste, blieb die alte Ansicht (auch die Hervorhebung des alten Eintrags) kurz stehen, bevor die neue erschien. Die Ursache ist nicht untersucht; vermutet wird, dass der Router den Wechsel zurückhält, bis die Seite geladen ist, sodass die zentrale Ladeanzeige nicht erscheint.

Dann prüfen, ob die Anzeige sofort erscheinen soll oder die Auswahl sofort wechseln soll. Erledigt, wenn die Ursache geklärt ist: entweder gewolltes Verhalten (festhalten) oder sofortige Rückmeldung beim Seitenwechsel, abgesichert durch einen Test.
