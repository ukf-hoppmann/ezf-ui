# TASK-019 — Sprachumschalter und Hell/Dunkel in der App-Leiste

## 2026-10-15 — Planung, Block 1: Aussehen und Platz in der App-Leiste

### Discussed

- Vergleich alt (NavigationBar.tsx, alles linksbündig: Avatar-Menü, Sprachwähler, Hell/Dunkel-Schalter, Tabs) mit neu (AppFrame: links Logo und Tabs, rechts nur Abmelden).
- Befunde aus dem alten Code: der Hell/Dunkel-Schalter holt seinen Zustand nur beim ersten Rendern aus der Systemeinstellung und zeigt nach dem Neuladen teils falsch an; der Sprachwähler kopiert i18n.language in eigenen Zustand und findet bei z. B. de-DE keinen Eintrag; Flaggen-Emojis erscheinen unter Windows nur als Buchstaben; <html lang> bleibt beim Wechsel auf de.
- Speichern über das Neuladen kostet nichts: i18next-browser-languagedetector merkt die Sprache im localStorage, MUI den Modus (Entscheidung aus TASK-036).

### Decided

- Sprachwähler und Hell/Dunkel-Schalter sitzen rechts in der App-Leiste, vor dem Abmelden-Knopf (bzw. vor dem Avatar-Menü aus TASK-020).
- Hell/Dunkel ist ein einzelner Icon-Knopf (Sonne oder Mond), der bei Klick wechselt; zwei Stufen hell und dunkel, keine Stufe System.
- Der Sprachwähler zeigt Sprachnamen ohne Flagge: Deutsch, English, Français.

### Open

- Welches Symbol der Icon-Knopf zeigt (aktueller Zustand oder Ziel des Wechsels).
- Ob die Seitensprache (<html lang>) beim Wechsel nachgeführt wird.
- Wie sich der Parameter ?lng= in der URL zur Auswahl im Wähler verhält.

## 2026-10-15 — Planung, Block 2: Verhalten beim Wechseln und Neuladen

### Discussed

- Der Parameter ?lng= in der URL hat in der Spracherkennung Vorrang vor der gespeicherten Wahl und würde einen Wechsel beim Neuladen überstimmen; der Parameter selbst ist gewollt (Spec STORY-001).
- <html lang> steht fest auf de (index.html), auch wenn die Oberfläche englisch läuft; das gilt schon beim Start.
- Die Login-Seite hat eine eigene App-Leiste nur mit Logo; dort gilt zuerst die Browsersprache.

### Decided

- Der Icon-Knopf zeigt das Ziel des Wechsels (hell zeigt einen Mond, dunkel eine Sonne); Hinweistext und Label nennen die Handlung.
- <html lang> wird beim Start und bei jedem Sprachwechsel in src/app auf die aktive Sprache gesetzt; der Core bleibt frei von DOM-Zugriffen.
- Eine manuelle Sprachwahl entfernt ?lng= aus der URL (Adresse ersetzt, kein neuer Verlaufseintrag), damit die Wahl das Neuladen übersteht.
- Sprachwähler und Hell/Dunkel-Knopf stehen auch in der App-Leiste der Login-Seite.

## 2026-10-15 — Planung, Block 3: Systemmodus im Farbschema-Knopf

### Discussed

- MUI startet im Modus system (defaultMode) und folgt der Systemeinstellung live; erst ein ausdrücklicher Klick auf hell oder dunkel speichert den Modus unter mui-mode, und ohne eigenen Weg zurück folgt die App dem System nicht mehr.
- Varianten: A Menü mit drei Einträgen, B Knopf schaltet im Kreis, C zwei Zustände mit versteckter Rückkehr zum System.

### Decided

- Variante A: Der Knopf öffnet ein Menü mit Hell, Dunkel und System; der aktive Eintrag trägt einen Haken, System setzt den Modus auf system und die App folgt wieder der Systemeinstellung.
- Das Symbol im Knopf zeigt den aktuellen Zustand (Sonne, Mond, oder halb hell halb dunkel für System). Das ersetzt die Entscheidung aus Block 2, der Knopf zeige das Ziel des Wechsels.
- Die Entscheidung aus Block 1, keine Stufe System zu bauen, entfällt: der Bedarf ist jetzt da (Staffelung nach Migration 3.2).

## 2026-10-15 — Umsetzung und Prüfung

### Discussed

- Umgesetzt wie geplant in sechs Abschnitten (Commits §1 bis §6 im Branch worktree-TASK-019-app-bar-switches): Sprachwähler, html lang, Farbschema-Menü, Schalter auch auf der Login-Seite, Techdocs, Integration.
- Prüfung im Browser mit dem Vite-Server des Worktrees und einem kleinen Mock-Backend (Login per Cookie, Version, Abmelden): Sprache wechselt sofort und übersteht das Neuladen; ein Link mit ?lng=fr zeigt Französisch, die Wahl English entfernt den Parameter aus der Adresse und übersteht das Neuladen; Hell, Dunkel und System lassen sich wählen, werden unter mui-mode gespeichert und überstehen den Login-Rücksprung; Abmelden führt zur Login-Seite in der gewählten Sprache.
- Im schmalen Fenster (800 px) lief der letzte Tab unter den Sprachwähler und „Sign out“ brach um.

### Decided

- Die Tabs scrollen wie in der alten Leiste (variant scrollable), wenn die Breite nicht reicht; Schalter und Abmelden-Knopf behalten ihre Breite (kein Umbruch).
- Zusätzliche Test-ID coreTestIds.colorSchemeIcon(mode) für das Symbol im Farbschema-Knopf, damit Tests den angezeigten Zustand prüfen, ohne die automatischen IDs von MUI zu nutzen.
- Die Leiste der Login-Seite trägt wie die des AppFrame core.app-bar.
- Im Worktree liegt ein eigenes node_modules (npm ci), weil das verlinkte des Hauptprojekts nur die Linux-Variante von rolldown enthielt; Hauptprojekt und Dev-Container blieben unberührt.

### Open

- Nicht geprüft: Darstellung unter Windows und Systemtests mit Selenium (TASK-021 noch offen).
- Der Produktions-Build meldet einen Chunk über 500 kB (core); nicht mit dem Stand davor verglichen.
