# TASK-016 — Hauptrouten und Navigationsleiste aus aktiven Plugins

## 2026-10-01 — Vorbereitung

### Discussed

- Vorlage im alten Code, Altlasten und offene Fragen werden in TASK-015 besprochen und stehen in dessen Notizen; die Details für diesen Task kommen mit der Spec aus TASK-015.

## 2026-10-05 — Umsetzung

### Discussed

- Umgesetzt nach Plan in 13 Abschnitten im Worktree TASK-016-navigation (je Abschnitt Test zuerst, wo der Plan es vorsah). Neuer Code in src/core/navigation/ und src/core/plugins/checkContributions.ts; AppFrame ersetzt RootLayout; ErrorBoundary hat onRetry; das Plugin example hat den Tab overview mit Seite und Kopfzeile; die Dialog-Demo liegt unter /dev/core/dialogs.
- Geprüft: npm test (613 Tests), Lint, Build; der Produktions-Build enthält weder Demo-Code noch -Chunk. Zusätzlich im Dev-Server im Browser: Weiterleitung von /, Tab gewählt, Hinweis bei toter URL, Dev-Route. Nicht geprüft: Selenium-Test (TASK-021).
- Über die Spec hinaus: Die Plugin-ID core ist wie dev reserviert (id-invalid); die Spec nannte core als schon reserviert, es war aber nicht geprüft.
