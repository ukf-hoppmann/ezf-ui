# TASK-061 — Warnungen zu Features: Banner und Log ans Backend

Konzept: Spec von TASK-056, Regeln 6.3 und 10. Voraussetzung: TASK-058 (`registry.featureFindings()`).

## Stand heute

- `startApp.ts` ruft `startPlugins` auf (`src/app/plugins/startPlugins.ts`); die Plugin-Auswahl wird erst nach der Anmeldung geladen. Das Log hat den Ursprung `core` (`logging.forOrigin("core")`); die Backend-Ausgabe nimmt standardmäßig ab `warn`.
- `banners` (`src/core/banners/`) ist eine globale Liste, auch ohne gemounteten Host nutzbar. Beim Abmelden räumt `startApp` sie mit `banners.clear()`. Banner sind nach Regel 10 selten und für Zustände.
- Texte des Core liegen in den Sprachen de, en und fr.

## Soll

1. **Eine Funktion** im Core, die die Befunde meldet: `reportFeatureFindings(findings, { logger, banners })` in `src/core/plugins/`; `startApp` ruft sie einmal nach dem Start der Plugins auf. Es entsteht nichts, wenn es keine Befunde gibt.
2. **Unbekannte Einträge:**
   - Log-Eintrag `warn`, Aktion `resolve-features`, je Plugin ein Eintrag; Meldung (Englisch) und Daten nennen Plugin und die Namen.
   - Ein Banner (Zustand): Schwere `warning`, Titel und Text nennen Plugin und jeden Namen, damit der Tippfehler zu finden ist; `dismissible: true`, kein `autoHideMs`. Ein Banner für alle Befunde gemeinsam, je Plugin eine Zeile mit den falschen Namen (entschieden); das Backend-Log bekommt weiter je Plugin einen eigenen Eintrag.
3. **Deklariert, nicht eingetragen:** nur Log-Eintrag `warn` (je Plugin einer, mit den Namen), kein Banner. `warn`, weil nur ab diesem Level ans Backend gesendet wird (Standard); wer die Backend-Schwelle auf `error` hebt, erhält sie nicht (in den Techdocs vermerken).
4. **Lebensdauer des Banners:** Die Config wird einmal geladen und gilt bis zum Neuladen; der Zustand endet daher nur mit dem Neuladen oder dem Abmelden (`banners.clear()`). Der Nutzer kann ihn schließen. Es braucht keinen eigenen Abbau (Regel 10.3 erfüllt, weil der Zustand mit dem Neuladen endet).
5. Texte in de, en und fr im Core-Namensraum (Wortlaut siehe unten); Test-Ids für Banner und Text, falls Tests sie lesen (Regel 7).

## Tests

`tests/implementation/unit/core/plugins/reportFeatureFindings.test.ts`: kein Befund → nichts; unbekannter Eintrag → Log (warn) und Banner mit Namen; nicht eingetragen → nur Log; mehrere Plugins; Test im App-Gerüst (`startApp`), dass der Banner nach dem Start erscheint und beim Abmelden verschwindet.

## Betroffene Dateien

`reportFeatureFindings.ts` (neu), `src/app/startApp.ts`, Core-Sprachdateien, `src/core/index.ts`, Techdocs `interfaces.md` (Banner: aktuelle Nutzungen) und `operations.md` oder `configuration.md` (Log-Schwelle).

## Wortlaut

Schwere `warning`, schließbar, kein `autoHideMs`. Der Text nennt je Plugin die unbekannten Namen (`<plugin>: <name>`, getrennt durch Semikolon).

| Sprache | Titel | Text |
|---|---|---|
| de | Unbekannte Funktionen in der Konfiguration | Diese Einträge wurden nicht erkannt: {{entries}}. Die zugehörigen Funktionen sind möglicherweise abgeschaltet. Bitte wenden Sie sich an den Support. |
| en | Unknown features in the configuration | These entries were not recognised: {{entries}}. The related features may be switched off. Please contact support. |
| fr | Fonctions inconnues dans la configuration | Ces entrées n'ont pas été reconnues : {{entries}}. Les fonctions concernées sont peut-être désactivées. Veuillez contacter le support. |

## Offene Fragen

Keine; Banner (ein gemeinsamer) und Wortlaut sind entschieden.
