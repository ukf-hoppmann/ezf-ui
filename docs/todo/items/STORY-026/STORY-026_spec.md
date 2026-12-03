# STORY-026 — Spec: Plugin `molecular-data`, Bereich „Genetics“, Patientenauswahl und Laden

Grundlage: Notizen dieser Story (Einträge vom 2026-11-24) und der
Architektur-Scope `docs/development/architecture/plugins/molecular-data.md`
(freigegeben 2026-11-25). Backend: Plugin `VariantFilter` 0.13.1 (Branch
`Development` des Repositorys `EZF-VariantFilter`; `docs/techdocs/interfaces.md`,
`docs/development/interfaces/snv-load.md`). Stand der Spec: 2026-11-30, an das
Backend 0.13.1 angepasst (aktueller Stand und Tabelle ohne Filter sind dort
umgesetzt). Vorbild für den Aufbau:
`src/plugins/process-manager/index.ts`.

## Zerlegung

Die Story ist in sechs Tasks zerlegt; ihre Specs enthalten die Einzelheiten.

| Task | Inhalt | Abhängig von |
|---|---|---|
| `NEW-store-fokus` | Core: Store holt Daten bei Fokus neu | – |
| `NEW-patient-search` | `PatientSearch` aus `PatientField` herauslösen | – |
| `NEW-md-rahmen` | Plugin eintragen, Route „Genetics“, Eintrag „Filter“ | – |
| `NEW-md-api` | Endpunkte, Typen, `useLoadedState` | `NEW-md-rahmen`, `NEW-store-fokus` |
| `NEW-md-laden-seite` | Auswahl, Laden, Anzeige, Banner, Fehler | `NEW-md-api`, `NEW-patient-search` |
| `NEW-md-doku` | Doku und Gesamtprüfung | `NEW-md-laden-seite` |

## Ziel

Das Plugin `molecular-data` bildet den Bereich „Genetics“ für molekulare
(zunächst genetische) Daten. Man sucht Patienten, stellt eine Auswahl
zusammen und lädt ihre SNV-Daten in den Cache der Backend-Session. Den
geladenen Stand zeigt die UI, wie das Backend ihn meldet, in allen Tabs gleich.
Die Filtermaske selbst ist `STORY-025`; diese Story liefert den Rahmen und das
Laden.

## Nicht Teil dieser Story

- Filtereinstellungen, Rollen (Index, Vater, Mutter) und Ergebnistabelle
  (`STORY-025`).
- Visualisierung der genetischen Daten.
- Prüfung, ob zu einem Patienten Varianten vorliegen (Backend `STORY-008`,
  bei uns `STORY-027` Block 2; noch offen, die UI lädt ungeprüft). Die
  Tabelle ohne Filter (Backend `STORY-009`/`TASK-042`) ist im Backend fertig
  und gehört zu `STORY-025`.
- Eigene Sidebar-Seite für das Laden (später möglich, siehe „Bausteine“).
- Selenium-Abläufe (`STORY-012`).

## Plugin und Navigation

Verschoben nach `NEW-md-rahmen` (Spec dort).

## Was `patient` dafür anbieten muss

Verschoben nach `NEW-patient-search` (Spec dort).

## Bausteine in `molecular-data`

Verschoben nach `NEW-md-laden-seite` (Spec dort), einschließlich der austauschbaren Form der Auswahl.

## API

Verschoben nach `NEW-md-api` (Spec dort): Endpunkte, Typen, `getSnvState`, `useLoadedState`.

## Zustand und Tabs (Regel 4 des Scopes)

- Fachlicher Zustand kommt nur aus dem Backend; keine Kopie im Store, die
  ein Neuladen überlebt, kein Browser-Speicher.
- Die UI holt den Stand beim Start und beim Zurückkehren in den Tab: Erweiterung des Core in `NEW-store-fokus` (Spec dort).
- Wechselt der angezeigte Stand (andere Generation oder Patienten), übernimmt die UI ihn und zeigt ein Ereignis-Banner; leerer Cache: „Nichts geladen“: `NEW-md-laden-seite` (Spec dort).

## Laden

Verschoben nach `NEW-md-laden-seite` (Spec dort): Laden, Warnung zur Analyseauswahl, `not_loaded`, Fehler.

## Test-IDs

Verschoben nach `NEW-md-laden-seite` (Spec dort).

## Doku

Verschoben nach `NEW-md-doku` (Spec dort).

## Tests

Die Tests stehen bei den Tasks (`NEW-store-fokus`, `NEW-patient-search`, `NEW-md-rahmen`, `NEW-md-api`, `NEW-md-laden-seite`); die Gesamtprüfung macht `NEW-md-doku`.

## Abnahme

1. „Genetics“ erscheint mit Kopfbereich und Sidebar, der Eintrag „Filter“
   ist per URL erreichbar; Texte de, en, fr.
2. Patienten werden gesucht, als Chips gewählt und geladen; Status,
   Warnung (Banner bis zum Schließen) und `not_loaded` werden angezeigt;
   Fehler laufen über den Core.
3. Der geladene Stand kommt aus `getSnvState`, ist über
   `useLoadedState` verfügbar und wird beim Zurückkehren in den Tab neu
   geholt; eine Änderung zeigt das Ereignis-Banner.
4. Die App läuft mit abgeschaltetem `molecular-data`.
5. Architektur, Verantwortlichkeiten und Interface-Doku sind aktuell; Tests
   grün.

## Offen

- Fortschritt in anderen Tabs und nach dem Neuladen der Seite: Das Laden
  blockiert die Anfrage; ein Tab, der mitten im Laden neu lädt oder neu
  öffnet, sieht `loading: true` und erfährt das Ende erst beim nächsten Abruf
  (Start oder Fokus). Der Owner möchte, dass das Backend asynchron lädt und
  der UI Bescheid gibt (Push, SSE oder WebSocket); das ist eine eigene Story
  (Core-Kanal und Backend, `STORY-027`). `STORY-026` baut zunächst mit dem
  blockierenden Laden; der Umbau ändert nur den Auslöser des Neuholens.
- Anzeigeart von Backend-Meldungen: Der Owner möchte, dass das Backend Code,
  Text und Anzeigeart (kurz, dauerhaft schließbar, dauerhaft fest) liefert und
  die UI nur anzeigt; offen ist die Sprache der Texte. Eigene Story;
  `STORY-026` nutzt bis dahin die vorhandene Anzeige des Core.
- Vorgeschlagen, nicht entschieden: auch `GENERAL_ANNOTATION_MISMATCH` und
  `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY` als Banner zeigen (Text nach `code`).
- Die Prüfung auf Variantendaten (Backend `STORY-008`) fehlt; bis dahin lädt
  die UI ungeprüft.
- Backend `TASK-047` (neueste Analyse nach `created_at`) ändert die
  automatische Analyseauswahl; die Warnung
  `TEMPORARY_ANALYSIS_AUTO_SELECTION` bleibt bis Backend-`TASK-007`.
