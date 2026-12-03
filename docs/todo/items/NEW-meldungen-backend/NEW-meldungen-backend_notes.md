# NEW-meldungen-backend — Backend-Meldungen mit Anzeigeart einheitlich anzeigen

## State

- Goal/Status: Angelegt, nicht begonnen; Owner klärt noch, was besser ist (2026-12-03)
- Next step: Mit dem Backend klären: Format, Sprache der Texte, Geltung für alle Plugins (2026-12-03)
- Open:
  - Sprache der Backend-Texte: Das Backend liefert eine Sprache, die UI hat de, en, fr (2026-12-03)
  - Ob die VariantFilter-Fehler schon `userMessage` mitschicken, ist ungeprüft (2026-12-03)
  - Verhältnis zu Regel 1 und 4 von `core.md`: Dort wählt der Aufrufer Dialog oder Banner (2026-12-03)
- Decided:
  - Bis zur Entscheidung zeigt `STORY-026` Fehler mit der vorhandenen Anzeige des Core (2026-12-03)
- References: `STORY-026` (Task `NEW-md-laden-seite`), `STORY-027`; Scope `core.md`; `docs/development/interfaces/core/errors.md`

State confirmed after entry 2026-12-03 — Anlage der Story (8aa567d60da5)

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
