# TASK-060 — Hook `useFeature`

Konzept: Spec von TASK-056, Regel 3.6. Voraussetzung: TASK-058 (`registry.features(id)`).

## Stand heute

- `usePluginRegistry()` liefert die Registry, aber keine Aussage über Features.
- Jede Seite eines Plugins läuft in `PageHost` und `ErrorBoundary` mit `LoggerOriginProvider origin={ownerId}`; der Kontext `LoggerOriginContext` (`src/core/logging/`) trägt die Plugin-Id (oder `core`).

## Soll

1. `useFeature(feature: string): boolean` in `src/core/plugins/useFeature.ts`, exportiert aus `src/core/index.ts`. Antwort: ist das Feature des **eigenen** Plugins aktiv.
2. Das eigene Plugin kommt aus einem eigenen Kontext `PluginIdContext` im Core, den `PageHost` (und die `ErrorBoundary` eines Plugin-Bereichs) zusätzlich zum Ursprung für das Logging setzt (entschieden, Option B). Der Aufrufer nennt nur den Feature-Namen: `useFeature("table")`. Ein Aufruf außerhalb eines Plugin-Bereichs (kein Provider) wirft einen Fehler mit klarer Meldung.
3. Ein Feature, das das Manifest nicht deklariert, liefert `false` und eine einmalige Warnung im Log (Tippfehler im Komponentencode fallen auf, die App läuft weiter; Frage 2).
4. Kein Zugriff auf Features anderer Plugins (Regel 3.6): keine zweite Signatur mit Plugin-Id.
5. Nur Lesen aus der unveränderlichen Registry: kein Store, keine Neuberechnung.

## Tests (`tests/implementation/unit/core/plugins/useFeature.test.tsx`)

aktives Feature, abgeschaltetes Feature, unbekanntes Feature (false und Warnung einmal), Aufruf außerhalb eines Plugin-Bereichs (Fehler), zwei Plugins mit gleichem Feature-Namen sehen jeweils ihr eigenes.

## Betroffene Dateien

`useFeature.ts` (neu), `src/core/index.ts`, Techdocs `interfaces.md` (Abschnitt Hooks des Core) und `architecture.md`.

## Offene Fragen

Keine; beide Fragen sind entschieden.

1. ~~Woher kommt die Plugin-Id?~~ entschieden: eigener `PluginIdContext` (Option B).
2. ~~Unbekanntes Feature im Hook~~ entschieden: `false` mit einmaliger Warnung (Option A), siehe Punkt 3.
