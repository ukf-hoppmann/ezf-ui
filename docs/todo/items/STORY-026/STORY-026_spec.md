# STORY-026 — Spec: Plugin `molecular-data`, Bereich „Genetics“, Patientenauswahl und Laden

Grundlage: Notizen dieser Story (Einträge vom 2026-11-24) und der
Architektur-Scope `docs/development/architecture/plugins/molecular-data.md`
(freigegeben 2026-11-25). Backend: Plugin `VariantFilter` 0.13.1 (Branch
`Development` des Repositorys `EZF-VariantFilter`; `docs/techdocs/interfaces.md`,
`docs/development/interfaces/snv-load.md`). Stand der Spec: 2026-11-30, an das
Backend 0.13.1 angepasst (aktueller Stand und Tabelle ohne Filter sind dort
umgesetzt). Vorbild für den Aufbau:
`src/plugins/process-manager/index.ts`.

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

- Ordner `src/plugins/molecular-data/` (Gerüst liegt vor). `plugin.json`:
  `requires: ["patient"]`, `features: ["filter"]`.
- Definition wie `process-manager`: Texte de, en, fr (Namensraum
  `molecular-data`), eigene API (`molecular-data.api`), keine
  Kontext-Parameter.
- Beiträge:
  - `core.main`, Name `genetics`, Titel „Genetics“ in allen drei Sprachen,
    `layout: { header: true, sidebar: true }`, keine eigene Seite. Der Slot der
    Sidebar ist `molecular-data.genetics`.
  - `molecular-data.genetics`, Name `filter`, Titel „Filter“ (de, en, fr
    „Filter“/„Filter“/„Filtre“), `feature: "filter"`, Seite per Lazy-Import
    `pages/FilterPage`. In dieser Story enthält die Seite nur den Ladebereich;
    `STORY-025` ergänzt die Filtermaske darunter.
- Pfad der Seite: `viewPath("molecular-data", "filter", { ownerId: "molecular-data", name: "genetics" })`,
  also `/molecular-data/genetics/molecular-data/filter`. Pfade werden nie von
  Hand gebaut.
- Kopfbereich: Die Seite füllt ihn über `usePageHeader` mit dem Titel der
  Seite. Weitere Inhalte im Kopfbereich sind nicht Teil dieser Story.
- `public/plugins.json`: `"molecular-data": { "enabled": true, "features": { "filter": true } }`;
  Reihenfolge in `navigation["core.main"]` nach „Prozesse“, sofern die Datei
  eine Reihenfolge führt. `configs/plugins.example.json` entsprechend.
- Die App läuft mit abgeschaltetem `molecular-data` (Regel 1.4 von
  `plugins.md`); ohne `patient` ist `molecular-data` `blocked`.

## Was `patient` dafür anbieten muss

- Neuer Baustein `PatientSearch` in `patient`, öffentlich über `index.ts`:
  das Suchfeld (Autocomplete mit Verzögerung, Treffer, Hinweise „sucht“,
  „fehlgeschlagen“, „keine Treffer“) als eigene Komponente mit
  `onPick(patient: Patient)` und optional `label`, `disabled`, `testId`.
  Sie setzt keinen aktuellen Patienten.
- `PatientField` (Kopfzeile) nutzt danach `PatientSearch` und behält sein
  Verhalten (zeigt den aktuellen Patienten, Auswahl setzt ihn). Kein Kopieren
  der Suche (Regel 12.2).
- Der Typ `Patient` ist bereits öffentlich; `id` (UUID) ist der Schlüssel für
  das Laden.
- Die Verantwortlichkeiten in `docs/development/architecture/plugins.md` und
  der Katalog `docs/development/interfaces/plugins/patient.md` bekommen
  `PatientSearch` (Regel 12.4).

## Bausteine in `molecular-data`

Lose gekoppelt, damit sie später auf eine eigene Seite oder in eine andere
Anordnung wandern können. Jeder Baustein holt sich, was er braucht, selbst aus
der API des Plugins; keiner bekommt Daten eines anderen Bausteins per Props
durchgereicht.

| Baustein | Aufgabe |
|---|---|
| `PatientSelection` | `PatientSearch` plus die gewählten Patienten als Chips mit X; doppelt gewählte werden nicht zweimal aufgenommen; Button „Laden“ (aus bei leerer Auswahl oder während eines Ladevorgangs). Die Auswahl ist Ansichtszustand und wird nicht gespeichert (Regel 4). |
| `LoadedState` | Zeigt den geladenen Stand aus dem Backend: Status, Patienten (Name, PIZ, Analyse), Anzahl der Varianten, Zeitpunkt; „Nichts geladen“, wenn der Cache leer ist. |
| `LoadOutcome` | Zeigt das Ergebnis des letzten Ladens aus diesem Tab, wenn es nicht geladen hat (`not_loaded`): die Patienten ohne Analyse (`NO_ANALYSIS_FOUND`). |

Die Form der Auswahl (zunächst Chips) ist nicht endgültig und muss leicht
austauschbar sein: Die Logik (hinzufügen, entfernen, keine Doppelten, die
UUIDs fürs Laden) liegt in einem Hook, die Darstellung in einer einzigen
Komponente. Ein Wechsel der Form ändert weder das Laden noch die Anzeige des
Stands.

## API

Endpunkte relativ zu `api.url` (wie `getPatientList`), auf
`createPluginApi("molecular-data", …)`:

| Zweck | Endpunkt | Anfrage | Antwort |
|---|---|---|---|
| Laden | `POST loadSnvData` | `{ "patient_ids": [<uuid>, …] }`, nicht leer, ohne Doppelte | `SnvLoadResponse`: `status` (`loaded`/`not_loaded`), `load_id`, `generation`, `patients` (`{patient_id, analysis_id}`), `variant_count`, `annotation_names`, `duration_ms`, `warnings` (`{code, patient_id, analysis_id, message}`) |
| Aktueller Stand | `GET getSnvState` | — | immer `200` (außer `403`): `status` (`none`/`loaded`), `loading` (immer vorhanden); bei `loaded` zusätzlich `load_id`, `generation`, `patients` (`{patient_id, analysis_id}`), `variant_count`, `annotation_names`, `loaded_at`, `warnings` (wie beim Laden), `filter` (`null` oder `{settings, kept_variant_count, applied_at}`) |

- Typen der Antworten in `types.ts`; die Feldnamen folgen dem Backend.
  `patient_id` und `analysis_id` einer Warnung sind optional (`null`), wenn
  die Warnung zum ganzen Ladevorgang gehört.
- **Aktueller Stand:** Query `getSnvState` auf den echten Endpunkt, ohne
  Mock. `status: none` heißt „nichts geladen“ oder abgelaufen; ein erstes
  Laden, das noch läuft, ist `none` mit `loading: true`. Bei einem Nachladen
  bleibt der alte Stand `loaded` mit `loading: true`. Das Lesen erneuert die
  Zeitgeber des Backends (Sitzung, `raw`, `state`); die UI fragt deshalb nur,
  solange der Daten-Tab aktiv ist.
- `filter` im Stand gehört `STORY-025` (die Filtermaske füllt sich daraus);
  `STORY-026` reicht es nur über die API durch.
- Nach einem erfolgreichen `loadSnvData` wird `getCurrentState` neu geholt
  (Tag-Invalidierung).
- Öffentliche API für Features und abhängige Plugins: `useLoadedState()`
  (geladene Patienten, Generation, Annotationsnamen, `variant_count`,
  `loading`, angewendeter Filter). Wie `process-manager` seine Bausteine anbietet; Zusatz, nicht
  Zweck des Plugins.

## Zustand und Tabs (Regel 4 des Scopes)

- Fachlicher Zustand kommt nur aus dem Backend; keine Kopie im Store, die
  ein Neuladen überlebt, kein Browser-Speicher.
- Die UI holt den aktuellen Stand beim Start und wenn der Tab wieder in den
  Vordergrund kommt (`refetchOnFocus` von RTK Query). Dafür braucht der Core
  `setupListeners` für den Store; das ist eine Erweiterung von `core`
  (`createAppStore`, Interface-Doku `store.md`), keine eigene Lösung im Plugin
  (Regel 2.1 von `core.md`).
- Hat sich der Stand geändert, während der Tab ihn zeigte (andere
  Generation oder andere Patienten, z. B. aus einem anderen Tab), übernimmt
  die UI den neuen Stand und zeigt ein Ereignis-Banner (`info`,
  `autoHideMs: 4000`) „Die geladenen Daten wurden geändert“. Ist der Cache
  leer, zeigt `LoadedState` „Nichts geladen“, ohne Banner beim ersten Abruf.

## Laden

- Der Button „Laden“ schickt die UUIDs der Chips an `loadSnvData`. Während
  der Anfrage: Button aus, Fortschrittsanzeige im Ladebereich. Die Anfrage
  hat kein Timeout; verlässt man die Seite, läuft sie im Backend weiter, und
  der Stand wird beim nächsten Abruf übernommen. Kein Schutz vor dem
  Verlassen (`useUnsavedChanges`), weil nichts verloren geht.
- `status: loaded`: Chips leeren, Stand neu holen.
- Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION` (eine je Patient): Sie kommt aus
  `warnings` des Stands (`getSnvState`), nicht aus der Antwort des Ladens. Sie
  erscheint bei jedem Neuladen der Seite und bei jedem Wechsel in den Tab,
  solange der geladene Stand sie enthält, als ein Banner (`warning`,
  `dismissible: true`, ohne `autoHideMs`), das bleibt, bis der Nutzer es
  schließt; ein Banner je Abruf, nicht je Patient, und kein zweites, solange
  eines offen ist. Enthält der Stand sie nicht mehr (neu geladen oder
  geleert), schließt das Plugin das Banner selbst (Regel 1.3 von `core.md`:
  der Eigentümer schließt ein Zustands-Banner, sobald der Zustand endet). Es
  ist eine Erinnerung, bis das Backend die Analyse selbst wählt. Der Text
  kommt aus den eigenen Texten nach `code`, die Meldung des Backends wird nur
  gezeigt, nie ausgewertet (Regel 2.4). Diese Anzeige ist vorläufig und wird
  mit der Analyseauswahl im Backend (Backend-TASK-007) rückstandslos
  entfernt; sie steht deshalb an einer einzigen Stelle. Ob Backend-Meldungen
  künftig mit Text und Anzeigeart aus dem Backend kommen, ist offen (eigene
  Story, siehe Offen).
- `status: not_loaded`: Chips bleiben, `LoadOutcome` nennt die Patienten ohne
  Analyse; der bisher geladene Stand bleibt (das Backend ersetzt ihn nicht).
- Fehler (`400`, `403 variant_filter_owner_mismatch`,
  `503 variant_filter_cache_capacity`, `500 variant_filter_load_failed` (auch
  bei einer Analyse, die mehreren Patienten gehört, oder doppelten Werten
  einer patientenspezifischen Annotation), `500
  variant_filter_configuration_invalid` (Einstellungsdatei des Backends
  unvollständig; dann antwortet jeder Endpunkt so)): über
  `useReportRequestError` im `catch` (Regel 4 von `core.md`); keine eigenen
  Fehlertexte, kein eigenes Logging. `snv_cache_not_found` kommt beim Laden
  nicht vor.
- Personendaten werden nie geloggt (Regel 3 des Scopes).

## Test-IDs

In `testIds.ts`, Form `molecular-data.<element>`: Suchfeld, Chip je Patient
(Funktion mit Patienten-Id), Entfernen eines Chips, Button „Laden“,
Fortschritt, geladener Stand, Eintrag je geladenem Patienten, „nichts
geladen“, Ergebnis `not_loaded`.

## Doku

- Interface-Doku: der Katalog `docs/development/interfaces/plugins/molecular-data.md`
  und die Scope-Zeile (Pflichtlektüre) sind am 2026-11-30 mit den Zeilen
  „planned“ angelegt; die Umsetzung macht sie zu Stand und ergänzt die
  Interface-Dokus der Bausteine. Gleiches gilt für `PatientSearch`
  (`interfaces/plugins/patient*`) und `setupListeners` (`interfaces/core/store.md`).
- Verantwortlichkeiten in `plugins.md` (Zeilen `molecular-data` und
  `PatientSearch`) und im Scope `molecular-data` sind am 2026-11-30 angelegt.
- Technische Doku (`docs/techdocs/`) nach den Regeln von `techdocs`.

## Tests

- Unit: Abbildung der Antworten (auch `status: none`, `loading`, Warnungen
  ohne Patient), Auswahl (keine Doppelten, Entfernen),
  Auswertung der Warnungen (ein Banner je Abruf), Erkennen eines
  geänderten Stands.
- Integration: Hauptroute und Eintrag erscheinen und sind per URL
  erreichbar; Laden mit gemocktem Backend für `loaded`, `not_loaded` und
  Fehler; Banner bei der Warnung; Stand nach erneutem Abruf (Fokus);
  abgeschaltetes Plugin; `patient` aus → `molecular-data` `blocked`.
- `PatientSearch` und das unveränderte Verhalten von `PatientField`.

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
