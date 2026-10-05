# TASK-004 — App-Config laden und prüfen

## 2026-09-29 — Entscheidungen aus der Konzeptphase (TASK-003)

### Discussed

- Die Config-Quelle muss austauschbar sein, weil später das Backend die Config pro User liefert.

### Decided

- Validierung per JSON-Schema mit `ajv` (Laufzeit-Abhängigkeit, freigegeben).
- Laufzeit-Config in `public/config.json`; Schema im Core unter `src/core/config/`.
- Form der Config als Map: `plugins.<id>.enabled`; ein Plugin, das in der Config fehlt, gilt als abgeschaltet. Settings kommen später unter `plugins.<id>.settings`.
- Eine ungültige Config stoppt den Start mit einer Fehlerseite.
- Die Config gilt einmal pro App-Start. Userwechsel, Abmelden und 401/407 führen zur Login-Seite und damit zum Neuladen; später wird die Config erst nach gültigem Token aus dem Backend geladen (STORY-005). Bis dahin kommt sie aus der Datei.
- Hängt von STORY-007 (Logging) ab.

## 2026-09-29 — Fehlerseite

### Decided

- Variante C: Klartext mit Zeitpunkt, technische Details (Code, Meldung, Details) zugeklappt; ähnlich wie bisher im alten `AlertModal`. Spec angepasst.
- Ob die Meldung vor dem Login ans Backend gehen kann, klärt STORY-007.

### Open

- Ob die Anzeige von Klartext, Zeitpunkt und Details als gemeinsame Komponente hier entsteht oder aus STORY-008 (Dialoge) kommt.

## 2026-09-30 — Fehleranzeige

### Decided

- Dieser Task baut die Fehleranzeige nicht; sie gehört zum Logging (STORY-007). `ConfigErrorScreen` nutzt sie. Spec angepasst.

## 2026-09-30 — Freigabe

### Decided

- Spec vom Projektverantwortlichen freigegeben.

## 2026-10-01 — Umsetzung: Schema-Format und ajv

### Discussed

- Das in node_modules liegende ajv ist Version 6 (von ESLint) und kann Draft 2020-12 nicht; für die Config wird ajv 8 als eigene Abhängigkeit gebraucht.
- Das vorhandene Teil-Schema für logging ist Draft-07; mit Draft 2020-12 müsste es umgeschrieben werden.
- public/config.json steht in der .gitignore und gehört zur jeweiligen Umgebung.

### Decided

- JSON Schema Draft-07 statt 2020-12 (vom Projektverantwortlichen bestätigt).
- ajv ^8 als Laufzeit-Abhängigkeit; die Umsetzung läuft im Worktree mit eigenem node_modules, nach dem Merge ist im Haupt-Checkout und im Container npm ci nötig.
- loadAppConfig im Core übernimmt Laden, logging.configure und Fehlermeldung; main.tsx ruft nur sie auf.
