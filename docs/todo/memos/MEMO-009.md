# MEMO-009
Uid: 44e72b57-ab57-4b75-b6cd-2a18b239ea88
Summary: Menü-Slot für Plugins (`core.menu`) bauen, sobald das erste Plugin Einträge im Avatar-Menü braucht
Status: waiting
Topic:
Review: 2026-11-18T08:58:47.032948Z
Mode: any
Created: 2026-10-19T08:58:47.049477Z
Updated: 2026-11-18T13:39:56.213826Z
Archived: false
Deleted: 2026-11-18T13:39:56.213826Z

Anlass: TASK-020 baut das Avatar-Menü nur mit Core-Einträgen; der Plugin-Slot wurde nach Migrationsregel 3.2 verschoben (erst mit dem ersten echten Verbraucher).

Vorbereitet in TASK-020: Das Menü rendert eine Liste von Einträgen (Name, Titel, Icon, Aktion); Test-Ids `core.menu-item.<besitzer>.<name>`.

Wenn es so weit ist, als Task anlegen (Story zur Navigation/Slots):
- Slot `core.menu` in den Beitragstypen und in `checkContributions`/`checkSlots`
- Beiträge aus der Registry in `AppFrame` an die Liste anhängen (nur nach dem Login)
- Reihenfolge über `navigation` wie bei den anderen Slots
- Vorschlag zur Form eines Eintrags: Titel, Icon und Aktion (Link oder Dialog); Seiten im Menü erst bei Bedarf
