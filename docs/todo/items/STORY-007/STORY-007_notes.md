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

## 2026-09-30 — Zerlegung und erste Entscheidungen

### Discussed

- Alter Logger: Level debug/info/warn/error, Mindest-Level in `general.logLevel`, Felder element/action/message/logObject, Schalter screen/post je Aufruf, Endpunkt `persistLogFromUi` mit Cookie. Altlasten: direkter Zugriff auf Store und Config, Herkunft per Stacktrace-Zerlegung, drei fast gleiche Funktionen.
- Vor dem Login gibt es trotzdem Fehlerfälle: App-Config laden und prüfen (TASK-004), Login selbst, Backend nicht erreichbar. Sie gehen in Konsole und Dialog, nicht ans Backend.
- `logObject` soll erhalten bleiben: generisch beliebige Objekte (vom kurzen Text bis zum ganzen Formular), damit mindestens im Debug die konkreten Objekte mitgeloggt werden, die einen Fehler auslösen.

### Decided

- Zerlegung: TASK-008 Konzept, TASK-009 Logger-Kern, TASK-010 Ausgabe ans Backend, TASK-011 unbehandelte Fehler, dazu TASK-007 Dialoge. Abhängigkeiten enger gefasst: TASK-004 braucht TASK-009 und TASK-007, TASK-005 zusätzlich TASK-010, TASK-006 hängt nicht mehr am Logging.
- Level bleiben debug, info, warn, error. Mindest-Level je Ausgabe in der App-Config; vor dem Laden der Config gilt ein fester Standard (Entwicklung debug, sonst warn), Meldungen aus dieser Zeit werden gepuffert. Kein URL-Parameter vorerst.
- Das Backend nimmt Log-Meldungen nur mit Token an, also erst nach dem Login. Der Aufbau der UI (welche Module) beginnt ohnehin erst nach dem Login.
- Render-Fehler werden zentral über `onUncaughtError`/`onCaughtError` von `createRoot` (React 19) geloggt; Error Boundaries sorgen für Ersatzanzeige und Herkunft; `error`/`unhandledrejection` für alles außerhalb des Renderns.

### Open

- Welche Felder ein Eintrag genau hat (Vorschlag in Diskussion: Herkunft, element, action, message, data, error, dazu automatisch Zeit, Level, Route, Sitzungs-ID).
- Wie mit Patientendaten in mitgeloggten Objekten umgegangen wird, die ans Backend gehen.
- Ob ein Backlog-Eintrag angelegt wird, der prüft, ob es relevante Log-Fälle vor dem Login gibt (dann Backend anpassen).

## 2026-09-30 — Felder und mitgeloggte Daten

### Decided

- Felder eines Eintrags: Herkunft (automatisch aus dem Logger des Plugins bzw. `core`), `element`, `action`, `message`, optional `data` (beliebiges Objekt, Nachfolger von `logObject`) und optional `error` (Fehlerobjekt, eigenes Feld); automatisch dazu Zeit, Level, Route und Sitzungs-ID (zufällig je Seitenaufruf).
- `element` ist die Test-ID des Elements (`<owner-id>.<element>`, Regel 7).
- Das Backend ist intern: `data` darf dorthin, auch mit Patientendaten.
- In der Konsole erscheint `data` nur, wenn das Mindest-Level der Konsole auf debug steht (dann auch bei warn- und error-Einträgen); im Normalbetrieb nie. Grund: Die Konsole ist kritischer als das Backend.
- Geheimnisse (z. B. `token`, `password`, `authorization`) werden in `data` immer geschwärzt; `data` wird sicher serialisiert (zyklische Verweise) und in der Größe begrenzt.
- Die Prüfung, ob Log-Fälle vor dem Login fürs Backend relevant sind, läuft perspektivisch als TASK-012 (niedrige Priorität, nicht Pflicht für die Story).

## 2026-09-30 — reportError

### Discussed

- Die Dialoge (TASK-007) bleiben allgemein und wissen nichts vom Logging; `reportError` ist eine kleine Hilfsfunktion, die Logger und Dialoge für den Fall „Fehler loggen und dem Nutzer zeigen“ zusammen nutzt. Nur loggen und nur Dialog bleiben möglich.

### Decided

- Aufruf: `reportError({ element?, action?, userMessage, title?, message?, error?, details?, data?, severity? })`. `element` ist die Test-ID, `message` ein technischer Log-Text, `details` ein technischer Zusatztext (z. B. Backend-Details), `data` nur fürs Log. Plugins nutzen einen eigenen Zugang mit ihrer Plugin-ID als Herkunft. Wie Logger und Dialoge von überall aufrufbar, in Komponenten zusätzlich über einen Hook.
- Ablauf: (1) Log-Eintrag auf Level error bzw. warn mit allen Feldern, dem i18n-Schlüssel der Nutzermeldung und einer kurzen, je Eintrag eindeutigen Fehler-ID; (2) Hinweis-Dialog in der Warteschlange mit Titel und übersetzter Nutzermeldung, aufklappbare Details mit Fehlerart und -meldung aus `error`, `details`, Zeitpunkt, Sitzungs-ID, Fehler-ID und einem Button zum Kopieren; (3) Rückgabe eines Promise, das sich beim Schließen erfüllt.
- `userMessage` (und `title`) ist entweder `{ key, params }` oder ein fertiger Text (z. B. vom Backend). Das Log speichert den Schlüssel, wenn es einen gibt, sonst den Text.
- Fehler-ID zusätzlich zur Sitzungs-ID: die Sitzungs-ID findet alles aus der Sitzung, die Fehler-ID genau den gemeldeten Eintrag.
- Stacktrace: immer im Log; im Dialog nur, wenn das Mindest-Level der Konsole auf debug steht.
- Schweregrade nur `error` (Standard) und `warning`. Hinweise mit `info`/`success` laufen direkt über die Dialoge und werden bei Bedarf separat geloggt.
- Gleiche Fehler kurz hintereinander (gleiche Herkunft, gleiches `element`, gleiche Nutzermeldung) werden im Dialog mit Zähler zusammengefasst; im Log bleibt jeder ein eigener Eintrag.
- Fehlerantworten des Backends (`userMessage`, `detailedMessage`) in `reportError` umzuwandeln, gehört zur API-Schicht (STORY-005); `reportError` bietet dafür `userMessage` als fertigen Text und `details`.

## 2026-09-30 — Task für reportError

### Decided

- `reportError` wird als eigener Task TASK-013 umgesetzt (hängt von TASK-009 und TASK-007 ab), damit die Dialoge auch in der Umsetzung ohne Bezug zum Logging bleiben. TASK-004 und TASK-005 hängen von TASK-013 statt direkt von TASK-007 ab.
