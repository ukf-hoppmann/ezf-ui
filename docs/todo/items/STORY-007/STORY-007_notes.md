# STORY-007 — Logging im Core

## 2026-09-29 — Anlass und offene Punkte

### Discussed

- Der Projektverantwortliche möchte Logging von Anfang an mitdenken, weil Fehler aus Config und Plugin-Aktivierung (STORY-003) auffindbar sein müssen.
- Logging betrifft Core und alle Plugins, nicht nur die Registry; deshalb eigene Story unter EPIC-001 statt Task unter STORY-003.

### Decided

- Eigene Story unter EPIC-001, Pflicht für das Epic.

### Open

- Soll STORY-003 von STORY-007 abhängen (Logging zuerst)?
- Level-Satz und wo das Mindest-Level eingestellt wird (App-Config, Build, URL-Parameter).
- Ausgabeziele: nur Konsole oder später Backend; Pufferung beim Start.
- Welche Daten nicht ins Log dürfen (Patientendaten, Tokens).
- Erfassung von Render-Fehlern (Error Boundary je Plugin?) und unbehandelten Promise-Fehlern.
- Bereitstellung an Plugins: Logger mit fester Herkunft je Plugin-ID.

## 2026-09-29 — Anforderungen aus der Plugin-Registry

### Decided

- Fehler beim Aktivieren von Plugins werden an die UI (Nutzerhinweis) und an das Backend gemeldet; das Logging braucht deshalb eine Ausgabe ans Backend.
- Gewollt abgeschaltete Plugins erzeugen keine Nutzermeldung.
- Fehler beim späteren Lazy Import schwerer Plugin-Teile werden über eine Fehlergrenze je Plugin-Seite erfasst und geloggt (zusammen mit STORY-004).

### Open

- Gibt es im Backend schon einen Endpunkt für Log-Meldungen, oder muss er entstehen?

## 2026-09-29 — Meldungen vor dem Login

### Open

- Ob das Backend Log-Meldungen nur mit oder auch ohne Login annimmt; davon hängt ab, ob Fehler beim Start (z. B. eine ungültige Config, TASK-004) ans Backend gehen. Wird beim Bau des Loggers geklärt.

## 2026-09-29 — Bestand im alten Code

### Discussed

- Vorlage: `src_old/General/Logging/logger.tsx` (Funktionen `logger`, `objectLogger`, `objectLoggerScreen`; Felder `logLevel`, `element`, `action`, `message`, `logObject`; Schalter `screen` für die Konsole und `post` für das Backend) und `src_old/Redux/LoggingAndUserinteractions/LoggingApi.ts` (Endpunkt zum Senden an das Backend). Der alte Logger greift direkt auf den Redux-Store und die Config zu.

### Open

- Was davon übernommen wird und welche Altlasten es gibt; beim Bau des Loggers prüfen.

## 2026-09-30 — Fehleranzeige gehört zum Logging

### Decided

- Die Fehleranzeige für Nutzer (Klartext, Zeitpunkt, zugeklappte technische Details) gehört zum Logging und entsteht in dieser Story. Sie wird genutzt von der Config-Fehlerseite (TASK-004), dem Hinweis bei ausgefallenen Plugins (TASK-005) und dem Hinweis-Dialog (STORY-008).
- Vorbild: `src_old/Views/Basics/RootLayout/Modals/AlertModal.tsx` (Nutzertext plus aufklappbare Details); die Altlasten dazu stehen in den Notizen von STORY-008.

## 2026-09-30 — Dialoge als Teil des Loggings

### Decided

- Die Dialoge (Modals) sind die Fehleranzeige; aus STORY-008 wurde TASK-007 unter dieser Story. Die Notizen zur Vorlage und zu den Altlasten stehen dort.
