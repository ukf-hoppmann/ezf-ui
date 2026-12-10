# TASK-150 — Spec

## Zweck

Die Plugins folgen dem Fehlervertrag des Backends (`PluginEndpointError`,
siehe Spec von `TASK-149`) wie das Patient-Plugin. Außerdem zeigt
`molecular-data` Warnungen nach `display_handling`, wenn das Backend es
mitschickt. Das Backend wird nicht geändert.

## Teil A: Speichern in process-manager und process-builder

Stand: Das Backend (ProcessTracker, `Plugins/ProcessTracker/src/Api/handlers/persistence.rs`)
antwortet auf `persistProcessForm`/`persistRecursiveProcessForm` und
`persistProcessTemplate` bei Erfolg mit 204 und bei Ablehnung mit einem
Fehlerstatus und `PluginEndpointError`.

1. `src/plugins/process-manager/api.ts`: die Speicher-Mutation(en) kennen keine
   Ablehnung als 200 mit Body mehr; eine 2xx-Antwort heißt gespeichert.
   `PersistResult` mit `rejected` entfällt.
2. `src/plugins/process-manager/form/useFormSave.ts`: der eigene
   `modals.alert`-Zweig für `rejected` entfällt; jede Fehlerantwort läuft über
   `reportRequestError` (wie heute im `catch`, mit `rejectedTitle`). Das
   Verhalten nach außen (Aufrufer merkt „nicht gespeichert“, Eingaben bleiben,
   Erfolgsbanner) bleibt.
3. Dasselbe für `src/plugins/process-builder/api.ts` (`PersistTemplateResult`)
   und `src/plugins/process-builder/templates/useTemplateSave.ts`.
4. Ungenutzte Texte und Typen werden entfernt; öffentliche API (`index.ts`)
   nur ändern, wenn ein Typ dort exportiert ist (dann Aufrufer prüfen).
5. Vorbild ist `TASK-149` §4 (`src/plugins/patient/api.ts`,
   `usePatientSave.ts`, Test-Helfer `persistRejection` in
   `tests/helpers/patientHost.tsx`).

## Teil B: Warnungen in molecular-data

Stand: `SnvWarning = { code, patient_id, analysis_id, message }` in der
erfolgreichen Antwort (`src/plugins/molecular-data/types.ts`).
`state/warningBanners.ts` entscheidet nach Code:
`TEMPORARY_ANALYSIS_AUTO_SELECTION` (eigener Text, Banner; **entfallen mit
TASK-152**, 2026-12-10),
`GENERAL_ANNOTATION_MISMATCH` (Text des Backends, Banner),
`PATIENT_SPECIFIC_ANNOTATIONS_EMPTY` (nur Log); unbekannte Codes werden
ignoriert. `state/useStateBanners.ts` zeigt die Banner (Schwere `warning`,
mit X, höchstens eins je Art) und schließt sie, wenn die Warnung fehlt.

1. `SnvWarning` bekommt optional `display_handling` im selben Format wie der
   Fehlervertrag (`{ severity: "info"|"warning"|"error", behavior:
   "transient"|"dismissable"|"permanent" }`).
2. Eine Warnung mit gültigem `display_handling` wird nach dessen Vorgabe mit
   ihrem `message` angezeigt, unabhängig vom Code:
   `transient` = Banner mit Zeitablauf (6 s), `dismissable` = Banner mit X,
   `permanent` = Dialog; Schwere aus `severity`. Ungültige Werte gelten wie
   fehlendes `display_handling`.
3. Eine Warnung ohne (gültiges) `display_handling` behält die heutige
   Behandlung nach Code, unverändert
   (`TEMPORARY_ANALYSIS_AUTO_SELECTION` ist mit TASK-152 entfallen;
   `warningBanners` kennt nur noch `GENERAL_ANNOTATION_MISMATCH` und
   `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY`).
4. Lesen und Abbilden der Anzeigeart kommen aus dem Core, nicht aus dem
   Plugin (Regel 2.1 von `core.md`: Dienst erweitern statt nachbauen). Heute
   steckt das Lesen in `src/core/api/backendMessage.ts` (`readDisplay`, nicht
   exportiert) und die Abbildung in `src/core/errors/requestErrors.ts`. Der
   Plan legt fest, welcher Baustein dafür öffentlich wird.
5. Offene Banner nach `display_handling` folgen derselben Regel wie heute:
   kein doppeltes Banner bei jeder neuen Antwort; ein Banner, dessen Warnung
   in der nächsten Antwort fehlt, wird geschlossen. `transient` schließt sich
   ohnehin selbst. Ein Dialog (`permanent`) erscheint nur einmal je
   Warnung und Antwort-Stand, nicht bei jedem erneuten Laden derselben
   Antwort.

## Abnahme

1. process-manager und process-builder: Ablehnung als 4xx/5xx mit
   Fehlervertrag zeigt den Dialog mit der Meldung des Backends, kein
   Neuladen, Eingaben bleiben; 2xx gilt als gespeichert.
2. molecular-data: Warnung mit `display_handling` erscheint nach dessen
   Vorgabe; Warnung ohne erscheint wie heute; ungültige Werte wie ohne.
3. Kein Plugin liest `display_handling` oder `user_message` selbst; beides
   kommt aus dem Core.
4. Tests decken 1–3 ab; Doku (Interface-Doku der Plugins und des Core,
   Techdocs) ist aktuell.
