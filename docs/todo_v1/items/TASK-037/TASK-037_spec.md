# TASK-037 — Spec: Store mit Plugin-Slices

Grundlage sind die Entscheidungen in den Notizen von TASK-036 (Blöcke 1 und
2, 2026-10-09). Baut auf dem Startablauf aus TASK-039 auf (Store erst nach der
Anmeldung und dem Start der Plugins).

## Ziel

Der Core baut einmal je Start einen globalen Store aus den Fächern der aktiven
Plugins, jedes unter der ID seines Besitzers (Architekturregel 5.1). Plugins
geben ihren Zustand nur über ihre öffentliche API weiter. Das Beispiel-Plugin
zeigt, wie ein Plugin eigenen Zustand liest und ändert.

## Neue Abhängigkeiten

Freigegeben (Regel 9), beide Laufzeit:

- `@reduxjs/toolkit` (2.x, aktuell 2.13)
- `react-redux` (9.x, aktuell 9.3)

`redux` und `@types/react-redux` werden nicht direkt installiert
(Legacy-Fund im Scope `migration`).

## Feld in der Plugin-Definition

`PluginDefinition` bekommt das optionale Feld `reducer`: der Reducer des
Plugin-Fachs, in der Regel `slice.reducer` eines `createSlice` des Plugins.

- Ein Plugin hat höchstens ein Fach. Braucht es mehrere Teilbereiche, fasst es
  sie selbst zusammen (z. B. `combineReducers` oder mehrere Felder im
  Zustand eines Slice).
- Den Schlüssel im Store bestimmt der Core: Das Fach liegt immer unter
  `state["<plugin-id>"]`. Der Name, den das Plugin seinem Slice gibt, spielt
  dafür keine Rolle.
- `checkDefinition` prüft: Ist `reducer` angegeben, muss es eine Funktion
  sein; sonst ist das Plugin `failed` mit `definition-invalid` und einer
  englischen Meldung, die das Feld nennt.
- Die Definition bleibt leicht (Regel 3.5): Ein Reducer ist klein und wird
  statisch importiert.

## Store bauen

- Der Core exportiert eine Funktion (Arbeitsname `createAppStore`), die den
  Store aus `registry.active()` baut: je aktivem Plugin mit `reducer` ein
  Eintrag unter seiner ID. Plugins ohne `reducer`, abgeschaltete, blockierte
  und ausgefallene Plugins haben kein Fach.
- Die Funktion nimmt außerdem Fächer des Cores entgegen (Liste, heute leer).
  Der Core hat vorerst kein eigenes Fach mit Zustand. TASK-038 erweitert sie
  um die API jedes Besitzers (Cache unter `<id>.api` und Middleware) und die
  gemeinsame Backend-Verbindung.
- `src/app/main.tsx` ruft sie einmal nach `startPlugins` und vor dem Rendern
  auf. Der Store ändert sich danach nicht mehr in seiner Form (keine
  Deaktivierung zur Laufzeit, TASK-005); es gibt kein nachträgliches
  Einhängen.
- Gebaut mit `configureStore` aus Redux Toolkit mit den Standard-Middlewares
  (Prüfung auf Serialisierbarkeit und Unveränderlichkeit nur im
  Entwicklungsmodus, wie Redux Toolkit es vorgibt). Die Redux DevTools sind
  nur im Entwicklungsmodus eingeschaltet.
- Für Tests lässt sich der Store aus einer Registry mit Fake-Plugins bauen.

## Zugriff aus React

- Der Store wird über den `Provider` von `react-redux` bereitgestellt. Er steht
  in `main.tsx` innerhalb von `PluginRegistryProvider` und um den Router, so
  dass alle Seiten ihn erreichen.
- Der Core exportiert die typisierten Hooks `useAppDispatch` und
  `useAppSelector`. Weil der Core die Plugins nicht kennt (Regel 1.3), ist der
  Gesamtzustand für ihn ein Objekt mit unbekannten Fächern
  (`Record<string, unknown>`).
- Ein Plugin liest sein eigenes Fach über Selektoren, die es selbst schreibt
  und die vom Gesamtzustand ausgehen (`state["<eigene-id>"]`). Die Plugin-ID
  ist dem Plugin bekannt (Ordnername, wie beim Namespace der Texte).
- Andere Plugins lesen ein fremdes Fach nur über Selektoren, Hooks und
  Aktionen, die der Besitzer aus seiner `index.ts` exportiert, und nur, wenn
  sie den Besitzer in `requires` haben (Regeln 5.1, 5.3). Die ESLint-Regel
  `architecture/boundaries` erzwingt das schon.

## Beispiel-Plugin

`example` bekommt ein kleines Fach, z. B. einen Zähler, wie oft der Knopf
„Hochzählen“ auf seiner Seite `overview` gedrückt wurde, mit Anzeige des
Werts. Test-IDs nach Regel 7 als Konstanten des Plugins
(`example.counter-value`, `example.counter-button`). Texte in de, en, fr. Es
ist Vorlage für Plugins mit Zustand und enthält keine Fachlogik.

## Fehlerfälle

| Fall | Ergebnis |
|---|---|
| `reducer` ist keine Funktion | Plugin `failed` (`definition-invalid`), abhängige Plugins `blocked`, App startet ohne das Plugin |
| Plugin abgeschaltet oder blockiert | kein Fach im Store, kein Fehler |
| Reducer wirft beim Erzeugen des Anfangszustands | Fehler beim Bauen des Stores; wird über den bestehenden Weg für unbehandelte Fehler gemeldet. Ein eigener Status dafür wird nicht gebaut. |

## Tests

Vitest:

- `checkDefinition`: `reducer` fehlt (gültig), ist Funktion (gültig), ist
  etwas anderes (`definition-invalid`).
- `createAppStore`: Fach je aktivem Plugin unter seiner ID; kein Fach für
  abgeschaltete, blockierte, ausgefallene Plugins und Plugins ohne `reducer`;
  der Name des Slice ändert den Schlüssel nicht; Fächer des Cores werden
  übernommen.
- Integration mit `example`: eingeschaltet zeigt die Seite den Zähler, ein
  Klick erhöht ihn; abgeschaltet fehlt das Fach `example` im Store.

## Dokumentation

- `interfaces`: Feld `reducer` in der Tabelle der Plugin-Definition, Store
  (Core-API) mit `createAppStore`, Hooks, Zugriff auf fremde Fächer.
- `architecture`: Komponente Store, Abschnitt „Zustand und Speicherung“
  (globaler Store mit Fächern je Plugin), Datenfluss beim Start.
- `README.md`: Hinweis auf `npm ci` nach dem Wechsel (neue Pakete).

## Nicht Teil dieses Tasks

- Backend-Verbindung und die APIs mit ihren Caches (TASK-038).
- Fächer des Cores mit Zustand; gemeinsamer fachlicher Zustand (STORY-006).
- Zustand über ein Neuladen hinweg (kein Speichern im Browser).
