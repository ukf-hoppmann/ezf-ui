# TASK-013 — reportError: Fehler loggen und dem Nutzer zeigen

## 2026-09-30 — Zeitpunkt im Dialog

### Discussed

- Die Spec wollte den Zeitpunkt in der Sprache der Oberfläche formatieren. `errors` kennt diese Sprache nicht: Die i18n-Instanz entsteht in `initI18n` und ist bewusst nicht global. Geprüft wurden eine Sprach-Quelle aus `main.tsx`, die Browser-Sprache und ein festes Format.

### Decided

- Der Zeitpunkt erscheint als lokale Zeit im festen Format `YYYY-MM-DD HH:mm:ss`, unabhängig von der Sprache. Kein neuer Mechanismus; das Format ist für den Abgleich mit dem Backend-Log durch den Support eindeutiger. Spec angepasst.
