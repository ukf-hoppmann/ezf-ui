# TASK-046 — Kontext-Parameter im Core

## 2026-10-20 — Umsetzungsplan: Festlegungen

### Discussed

- Plan mit sechs Abschnitten (Erklären und Prüfen, Mitnehmen als reine Funktionen, Tabs/Sidebar/Umleitungen, Hook für Links, Regeln und Doku, Integration).
- Was geschieht, wenn zwei Plugins denselben Kontext-Parameter erklären: nur das spätere fällt aus oder beide.
- Verhalten des Link-Hooks bei einem Namen, den kein aktives Plugin erklärt.

### Decided

- Feld der Definition: contextParameters (Liste von Namen, kebab-case); Namen des Core (lng) sind verboten.
- Doppelung zwischen Plugins: BEIDE (alle) beteiligten Plugins werden failed, mit Statuscode context-parameter-invalid und einer englischen Meldung, die Namen und alle Plugins nennt. Es darf keine Doppelung geben; der Fehler muss auffallen (Fehler-Log ans Backend, PluginErrorNotice), damit der Namensraum angepasst wird. Zählen: alle aktivierten Plugins mit gültiger Definition, auch blockierte; abgeschaltete nicht.
- Link-Hook useViewLink() aus src/core/index.ts; ein Name, den kein aktives Plugin erklärt, wirft einen Fehler.
- Die Umleitung von / nimmt Kontext-Parameter mit.
- Tabs, Sidebar und Umleitungen bekommen die Namen als Prop von createAppRouter.
