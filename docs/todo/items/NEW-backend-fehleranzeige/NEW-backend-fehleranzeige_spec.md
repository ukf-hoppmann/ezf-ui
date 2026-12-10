# NEW-backend-fehleranzeige — Spec: Fehleranzeige nach `display_handling`

## Zweck

Das Backend kann bei einem Fehler angeben, wie die UI ihn anzeigt (Schwere und
Anzeigeart). Die UI wertet das aus und nutzt dafür ihre vorhandenen Bausteine
(Banner, Dialog). Backend- und UI-Fehler laufen über dieselben Bausteine. Die
UI übersetzt keine Backend-Texte; sie zeigt sie nur an.

## Fehlerformate des Backends

1. `PluginEndpointError` (Plugin-SDK `ukf-kohnke/EZF-Plugin-SDK`,
   `PluginContracts/src/ApiContract.rs`, Contract v12), Felder in snake_case:
   - `status` (4xx/5xx), `code`, `user_message`, `detailed_message` (optional)
   - `display_handling` (optional, fehlt im JSON, wenn nicht gesetzt):
     `{ "severity": "info" | "warning" | "error", "behavior": "transient" | "dismissable" | "permanent" }`
2. Altes `ApiError` der API-Schicht (`NetworkResponse`, z. B. 400/403/404),
   Felder in camelCase: `userMessage`, `detailedMessage`; nie `display_handling`.
3. Überlast (503, `plugin_overloaded`): `status`, `code`, `user_message`,
   `detailed_message`.

Beispiel (HTTP 500):

```json
{"status":500,"code":"patient_persistence_failed","user_message":"Failed to persist patient data","detailed_message":"plugin database operation failed: …"}
```

## Anforderungen

1. **Lesen an einer Stelle:** `backendMessageOf` (`src/core/api/backendMessage.ts`)
   liest beide Formate und liefert Text, Details, optional `code` und optional
   die Anzeigehilfe (Schwere, Anzeigeart). Unbekannte Werte von `severity`
   oder `behavior` gelten wie fehlendes `display_handling`. Kein anderer Code
   liest die Rohfelder.
2. **HTTP 500:** Ein Status ab 500, dessen Body den Fehlervertrag enthält
   (`user_message` als nicht leerer Text), ist ein normaler Backend-Fehler: kein
   `kind: "unreachable"`, kein Verbindungstest. Ein Status ab 500 ohne diesen
   Body (Gateway-Seite, kein JSON) bleibt `unreachable` wie bisher. Betroffen:
   `src/core/backend/classifyFailure.ts`, `src/core/api/createConnection.ts`.
3. **Vorrang:** Mit `display_handling` entscheidet das Backend die Anzeige,
   unabhängig von `display` des Aufrufers. Ohne `display_handling` gilt die
   heutige Anzeige (Standard Dialog, `display: "banner"` des Aufrufers).
4. **Abbildung:**
   - Schwere: `info`, `warning`, `error` gehen unverändert auf die gleichnamige
     Schwere von Banner bzw. Dialog.
   - `transient`: Banner mit Zeitablauf (`autoHideMs`, heutiger Wert 6 s) und X.
   - `dismissable`: Banner mit X, ohne Zeitablauf.
   - `permanent`: Dialog (`modals.alert`) mit den technischen Details wie heute.
5. **Texte:** `user_message` wird unverändert angezeigt, ohne Übersetzung.
   Technische Details (`detailed_message`) bleiben wie bisher.
6. **Logging:** Backend-Fehler werden wie bisher nicht zusätzlich ins Backend
   geloggt (das Backend hat sie geloggt).
7. **Patient-Plugin:** `persistPatient` (`src/plugins/patient/api.ts`) liest
   heute eine Ablehnung als 200 mit Body (`userMessage`). Der neue Vertrag
   liefert Fehler mit 4xx/5xx; der Pfad wird darauf umgestellt, sodass der
   Fehler über `reportRequestError` läuft.

## Betroffene Dateien (voraussichtlich)

- `src/core/api/backendMessage.ts`, `src/core/api/types.ts`
- `src/core/backend/classifyFailure.ts`, `src/core/api/createConnection.ts`
- `src/core/errors/requestErrors.ts`, `src/core/errors/types.ts`
- `src/plugins/patient/api.ts`, `src/plugins/patient/usePatientSave.ts`
- Test-Helfer mit Fehlerantworten: `tests/helpers/systemBackend/replayServer.ts`,
  `tests/helpers/processBuilderHost.tsx`, `tests/functional/dialogs/error_shown_to_user.test.tsx`
- Regeln und Doku: Scope `core.md` (Regeln 1 und 4),
  `docs/development/interfaces/core/errors.md`, ggf. `docs/techdocs/`

## Abnahme

1. Ein Fehler im Format `PluginEndpointError` ohne `display_handling` zeigt
   `user_message` als Dialog (bzw. als Banner bei `display: "banner"`) mit
   `detailed_message` in den Details.
2. Mit `display_handling` erscheinen `transient`, `dismissable` und `permanent`
   wie unter Anforderung 4, in der angegebenen Schwere, auch wenn der Aufrufer
   etwas anderes wählt.
3. Ein altes `ApiError` (camelCase) wird weiter angezeigt wie bisher.
4. Ein 500 mit Fehlervertrag startet keinen Verbindungstest; ein 500 ohne ihn
   schon.
5. Doppelte PIZ beim Speichern eines Patienten zeigt die Meldung des Backends.
6. Tests decken die Fälle 1–4 ab; Regeln und Schnittstellendoku sind aktuell.
