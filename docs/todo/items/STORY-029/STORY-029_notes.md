# STORY-029 — Backend-Meldungen mit Anzeigeart einheitlich anzeigen

## State

- Goal/Status: Core zeigt Backend-Meldungen nach `display_handling` an (`TASK-149` abgeschlossen, v2.1.3); Plugins noch nicht umgestellt (2026-12-10)
- Next step: `TASK-150` planen und umsetzen (2026-12-10)
- Open:
  - Keine (2026-12-10)
- Decided:
  - Kriterium 3 neu gefasst: Fehler des Ladens über den Core, Warnungen nach `display_handling` wenn mitgeschickt, sonst nach Code (2026-12-10)
  - Bis zur Entscheidung zeigt `STORY-026` Fehler mit der vorhandenen Anzeige des Core (2026-12-03)
  - Das Backend liefert die Anzeigeart bereits (`display_handling` im Plugin-SDK, Contract v12); die Umstellung der UI ist als Task angelegt (2026-12-10)
  - Sprache: Die UI übersetzt keine Backend-Texte und zeigt sie nur an; Lokalisierung ist Sache des Backends (2026-12-10)
  - Format gilt für alle Plugins: jeder dynamische Plugin-Endpunkt liefert Fehler als `PluginEndpointError`, auch VariantFilter (2026-12-10)
  - Regeln 1 und 4 von `core.md`: Mit `display_handling` entscheidet das Backend, ohne gilt die Wahl des Aufrufers wie bisher (2026-12-10)
- References: `STORY-026` (Task `TASK-129`), `STORY-027`, `TASK-149`; Scope `core.md`; `docs/development/interfaces/core/errors.md`, `TASK-150`

State confirmed after entry 2026-12-10 — Kriterium 3 neu gefasst (9338aaccba84)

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

- Das Backend hat den Fehlervertrag umgebaut: `PluginEndpointError` (Plugin-SDK, Contract v12) hat das optionale Objekt `display_handling` mit `severity` (`info`/`warning`/`error`) und `behavior` (`transient`/`dismissable`/`permanent`). Details und Fundstellen stehen in den Notizen von `TASK-149`.
- Damit ist das Format der Meldungen zum großen Teil vom Backend vorgegeben; offen bleiben die Sprache der Texte und die Abbildung auf Dialog und Banner.

### Decided

- Die Umstellung der Anzeige wird als Task `TASK-149` unter dieser Story geplant und umgesetzt (2026-12-10).

## 2026-12-10 — Offene Fragen der Story geklärt

### Discussed

- Die drei offenen Punkte der Story wurden bei der Planung von `TASK-149` mit entschieden (Details dort).

### Decided

- Sprache: keine Übersetzung in der UI; reine Anzeige der Backend-Texte (Owner, 2026-12-10).
- Gilt für alle Plugins, da jeder dynamische Plugin-Endpunkt den Fehlervertrag `PluginEndpointError` nutzt; damit ist auch die Frage nach den VariantFilter-Fehlern beantwortet (2026-12-10).
- Vorrang von `display_handling` vor der Wahl des Aufrufers; ohne das Feld gilt die heutige Regel (Owner, 2026-12-10).

## 2026-12-10 — TASK-149 abgeschlossen

### Discussed

- `TASK-149` ist vom Owner bestätigt (Release v2.1.3). Bei der Integration fiel auf, dass process-manager (`persistForm`) und process-builder (`persistTemplate`) eine Ablehnung noch als 200 mit Body lesen; `molecular-data` ist noch nicht umgestellt (Kriterien 3 und 4).

### Decided

- Keine neue Entscheidung; die Umstellung der Plugins folgt als eigene Tasks (2026-12-10).

## 2026-12-10 — Umstellung der Plugins als ein Task

### Discussed

- Vorschlag: Task für Speichern in process-manager/process-builder, Backend-Wunsch „Warnungen mit Anzeigeart“, Task für `molecular-data` nach dem Backend-Wunsch.

### Decided

- Alle UI-Änderungen in einem Task `TASK-150` (Owner, 2026-12-10).
- Kein Backend-Wunsch: Liefert das Backend `display_handling` an Warnungen, zeigt die UI danach an; sonst bleibt der Weg nach Code (Owner, 2026-12-10).
- Die temporäre Warnung zur Analyseauswahl bleibt; sie fällt mit dem nächsten Umbau weg (Owner, 2026-12-10).

### Open

- Neufassung von Kriterium 3 (2026-12-10)

## 2026-12-10 — Kriterium 3 neu gefasst

### Discussed

- Kriterium 3 verlangte, dass vorläufige Texte nach Code entfallen. Das widerspricht der Entscheidung, ohne `display_handling` beim Weg nach Code zu bleiben.

### Decided

- Neue Fassung: „`molecular-data` zeigt Fehler des Ladens über den Core und Warnungen nach `display_handling`, wenn das Backend es mitschickt; ohne bleibt die Behandlung nach Code.“ (Owner, 2026-12-10)
