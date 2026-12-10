# STORY-029 — Backend-Meldungen mit Anzeigeart einheitlich anzeigen

## State

- Goal/Status: Angelegt, nicht begonnen; Owner klärt noch, was besser ist (2026-12-03)
- Next step: Planung des Tasks `NEW-backend-fehleranzeige` mit dem Owner; Sprache der Texte klären (2026-12-10)
- Open:
  - Sprache der Backend-Texte: Das Backend liefert eine Sprache, die UI hat de, en, fr (2026-12-03)
  - Ob die VariantFilter-Fehler schon `userMessage` mitschicken, ist ungeprüft (2026-12-03)
  - Verhältnis zu Regel 1 und 4 von `core.md`: Dort wählt der Aufrufer Dialog oder Banner (2026-12-03)
- Decided:
  - Bis zur Entscheidung zeigt `STORY-026` Fehler mit der vorhandenen Anzeige des Core (2026-12-03)
  - Das Backend liefert die Anzeigeart bereits (`display_handling` im Plugin-SDK, Contract v12); die Umstellung der UI ist als Task angelegt (2026-12-10)
- References: `STORY-026` (Task `TASK-129`), `STORY-027`, `NEW-backend-fehleranzeige`; Scope `core.md`; `docs/development/interfaces/core/errors.md`

State confirmed after entry 2026-12-10 — Backend liefert die Anzeigeart schon (20cedf978d1f)

## 2026-12-03 — Anlage der Story

### Discussed

- Heute zeigt die UI bei Fehlern des Backends den fertigen Text (`userMessage`, `detailedMessage`) als Dialog; die Anzeigeart wählt der Aufrufer (Dialog oder Banner). Eigene Übersetzungen gibt es nur für Fehler im Frontend; nur die Warnung zur Analyseauswahl hat eigene Texte nach Code.
- Wunsch des Owners: Das Backend liefert Fehlercode, Text und Anzeigeart (kurz, dauerhaft schließbar, dauerhaft fest); die UI zeigt sie nur an und hält keine eigenen Texte vor.
- Der Owner muss noch klären, was besser ist; es wird zuerst mit dem Backend besprochen.

### Decided

- Eigene Story statt Teil von `STORY-026`; diese nutzt bis dahin die vorhandene Anzeige des Core (2026-12-03).
- Unter `EPIC-001`, nicht erforderlich für das Elternteil (Vorschlag, vom Owner bestätigt; 2026-12-03).

### Open

- Sprache der Backend-Texte: Das Backend liefert eine Sprache, die UI hat de, en, fr (2026-12-03)
- Ob die VariantFilter-Fehler schon `userMessage` mitschicken, ist ungeprüft (2026-12-03)
- Verhältnis zu Regel 1 und 4 von `core.md`: Dort wählt der Aufrufer Dialog oder Banner (2026-12-03)

## 2026-12-10 — Backend liefert die Anzeigeart schon

### Discussed

- Das Backend hat den Fehlervertrag umgebaut: `PluginEndpointError` (Plugin-SDK, Contract v12) hat das optionale Objekt `display_handling` mit `severity` (`info`/`warning`/`error`) und `behavior` (`transient`/`dismissable`/`permanent`). Details und Fundstellen stehen in den Notizen von `NEW-backend-fehleranzeige`.
- Damit ist das Format der Meldungen zum großen Teil vom Backend vorgegeben; offen bleiben die Sprache der Texte und die Abbildung auf Dialog und Banner.

### Decided

- Die Umstellung der Anzeige wird als Task `NEW-backend-fehleranzeige` unter dieser Story geplant und umgesetzt (2026-12-10).
