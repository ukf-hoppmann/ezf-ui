# STORY-035 — Spec: Auswahl der Analyse je Patient vor dem Laden

Grundlage: Notizen dieser Story (Einträge vom 2026-12-09 und 2026-12-10),
Architektur `docs/development/architecture.md` mit den Scopes `core`,
`shared`, `plugins`, `plugins/molecular-data`, Spec von `STORY-026`. Backend:
Plugin `VariantFilter` mit dem neuen Endpunkt `getPatientAnalyses` und dem
geänderten `loadSnvData` (Backend `TASK-007`; zwei Fehlercodes noch aus der
Spec von Backend `TASK-050`). Mockup:
https://claude.ai/artifact/9f1ruGvBQCK2wUAbebWMAv. Stand: 2026-12-10.

## Ziel

Vor dem Laden wählt man je Patient die Analyse, deren SNV-Daten geladen
werden; das Backend wählt nichts mehr selbst aus. Die Proben ergeben sich aus
der Analyse und werden nur angezeigt. Ein **Paper je Patient** zeigt Auswahl,
Ladestand und Geladenes an einer Stelle und ist die Übersicht, wer mit welcher
Analyse geladen ist. Einzelne Analysen geladener Patienten lassen sich ändern,
Patienten hinzufügen und entfernen; geladen wird immer der ganze Satz.

## Nicht Teil dieser Story

- Filtermaske und Rollen (`STORY-025`), Ergebnistabelle der Varianten.
- Änderungen an `getSnvState` und `getSnvTable` (bleiben, wie sie sind;
  entschieden 2026-12-10).
- Ein Slot für weitere Abschnitte des Papers (erst, wenn ihn jemand braucht).
- Einen geladenen Satz ganz leeren (das Backend lehnt leere `selections` ab).
- Asynchrones Laden mit Rückmeldung des Backends (eigene Story, siehe
  `STORY-026`).

## Architektur: nötige Änderungen (Freigabe des Besitzers nötig)

Der Entwurf (noch nicht geladene Änderungen) soll beim Wechsel zwischen den
Pages von „Genetics“ erhalten bleiben (entschieden 2026-12-10). Regel 4.1 des
Scopes `plugins/molecular-data` erlaubt für Ansichtszustand nur „URL oder
nicht behalten“. Die Hauptroute `genetics` hat keine eigene Page, in der ein
Context liegen könnte (Sidebar-Route ohne `page`, Layout von `core`).

Vorschlag:

1. Der Entwurf liegt in einem Store-Slice von `molecular-data` (Schlüssel
   `molecular-data`, Rule 5.1; Store von `core`). Er lebt im Speicher, geht beim
   Neuladen verloren, wird nie in Browser-Speicher geschrieben (Regel 4.3).
   Er bleibt damit auch beim Verlassen von „Genetics“ erhalten, bis zum
   Neuladen; das ist mehr als „Ebene Genetics“ und braucht keine Änderung an
   `core`.
2. Der Slice hält nur Abweichungen vom geladenen Stand (neue Patienten,
   gewählte Analyse je Patient, zu entfernende Patienten), keine Kopie von
   `getSnvState` (Verantwortlichkeit „keep a copy of the loaded state“).
3. Regel 4.1 wird ergänzt: „View state lives in the URL, in the plugin's
   store slice (memory only, gone after a reload), or is not kept.“
4. Tabelle 4.4: Zeile „Patients chosen but not loaded yet (chips)“ wird
   ersetzt durch „Draft of the next load (new patients, chosen analysis per
   patient, patients to remove) | view | store slice of `molecular-data`,
   gone after a reload“; neue Zeile „Analyses of a patient | domain (read
   only) | backend (`getPatientAnalyses`), API cache per patient“. Die Zeile
   zur Antwort des letzten Ladens verliert den Zweck `not_loaded`. Offener
   Punkt Backend `TASK-007` wird gestrichen.

Ohne Freigabe gilt die Alternative: Entwurf nicht behalten (Regel 4.1 wie
heute), alles andere bleibt gleich.

## Backend-Schnittstelle

Endpunkte relativ zu `api.url`, nur über `molecular-data.api` (Regel 2.1 des
Scopes). IDs vergleicht die UI mit `===` (Regel 7 von `core`).

### `GET getPatientAnalyses?patient_id=<UUID>` (neu)

Antwort 200:

```json
{
  "patient_id": "…",
  "analyses": [
    {
      "analysis_id": "…",
      "created_at": "2026-11-03T10:12:00",
      "start_of_analysis": "2026-11-01T08:00:00",
      "date_of_report": "2026-11-05T00:00:00",
      "pipeline": { "name": "…", "version": "…" },
      "reference_genome": { "name": "GRCh38" },
      "samples": [ { "sample_id": "…", "sample_type": "…", "tissue_type": "…", "tumor_cell_content": 60 } ],
      "has_snv_data": true
    }
  ]
}
```

- Reihenfolge: neueste zuerst nach `created_at`; ohne `created_at` ans Ende,
  bei Gleichstand nach `analysis_id`. Die UI sortiert nicht selbst.
- Alle Anzeigefelder können `null` sein; `pipeline` und `reference_genome`
  ganz `null`, wenn nicht gefunden. `tumor_cell_content` ist eine Zahl, auch
  `60.0`. Datumsfelder sind Text wie aus der Datenbank.
- `has_snv_data: false`: Die Analyse darf nicht zum Laden angeboten werden.
- Kein Patient oder keine Analysen: 200 mit `analyses: []`.
- Je Patient ein Aufruf; mehrere laufen parallel. Der Aufruf ändert nichts an
  der Sitzung.
- Demo-Modus: je Patient genau eine Analyse mit `has_snv_data: true`.
- `refetchOnFocus`: Vorschlag aus (Analysen ändern sich selten; neu
  abgefragt wird beim Hinzufügen, mit „Erneut versuchen“ und nach den
  Analysefehlern beim Laden). Entscheidung des Besitzers offen (Store-Scope
  von `core`).

Fehler (Anzeige über den Core nach `display_handling`):

| Status | Code | Wann | severity / behavior |
|---|---|---|---|
| 400 | `invalid_patient_id` | `patient_id` fehlt, leer, keine UUID | warning / transient |
| 500 | `variant_filter_analysis_list_failed` | Lesen aus der DB fehlgeschlagen | error / dismissable |
| 499 | `plugin_cancelled` | Aufruf abgebrochen | info / transient |

### `POST loadSnvData` (geändert)

Body: `{ "selections": [ { "patient_id": "…", "analysis_id": "…" }, … ] }`,
Reihenfolge der Paare = Reihenfolge der Patienten. `patient_ids` wird nicht
mehr angenommen; beide Felder je Paar sind Pflicht.

Antwort 200: `load_id`, `generation` (immer gesetzt), `patients` (je Patient
`patient_id`, gewählte `analysis_id`, `primary_hospital_id`, `first_name`,
`last_name`), `variant_count`, `annotation_names`, `duration_ms`,
`warnings`. Kein `status`, kein Fall „nicht geladen“. Warnungen nur noch
`GENERAL_ANNOTATION_MISMATCH` und `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY`
(Anzeige wie bisher, `warningBanners`).

Bei jedem Fehler wird nichts geladen; ein geladener Satz bleibt.

| Status | Code | Wann | severity / behavior |
|---|---|---|---|
| 400 | `invalid_snv_request` | Body ungültig (auch alter Body, fehlendes Feld) | warning / transient |
| 400 | `missing_patient_ids` | `selections` leer | warning / transient |
| 400 | `duplicate_patient_ids` | Patient mehrfach | warning / transient |
| 400 | `analysis_not_of_patient`* | Analyse gehört nicht zum Patienten oder unbekannt | warning / dismissable |
| 400 | `analysis_without_snv_data`* | Analyse ohne SNV-Daten | warning / transient |
| 500 | `variant_filter_load_failed` | interner Fehler | error / dismissable |

\* Vorschlag aus Backend `TASK-050`, noch nicht endgültig. Die UI hängt an
diesen beiden Codes nur das erneute Abfragen der Analysen (siehe „Laden“);
sie stehen als Konstante an genau einer Stelle (Regel 2.4 des Scopes: nach
`code` unterscheiden, Text nur zeigen).

### `GET getSnvState`, `GET getSnvTable`

Unverändert. Aus `getSnvState` (über `useLoadedState`) entstehen die Paper der
geladenen Patienten; es wird wie bisher beim Start, bei Rückkehr in den Tab
und nach dem Laden neu geholt.

## Bedienung

### Aufbau

Auf der Page „Filter“ ersetzt der Abschnitt „Patienten“ die Chips
(`PatientChips`), `LoadOutcome` und `LoadedStatePanel`:

1. Kopf: Titel „Patienten“, Zusammenfassung „Geladen: n Patienten ·
   Ladezeit“, bei Änderungen „x Änderungen nicht geladen“; daneben
   `PatientSearch` zum Hinzufügen. Ohne geladene Daten und ohne Entwurf:
   „Nichts geladen“ wie bisher; Lade- und Fehlerzustand von `getSnvState` mit
   `LoadingState` wie bisher.
2. Eine Spaltenkopfzeile: Patient, Status, Analysedatum, Pipeline,
   Referenzgenom, Proben, (Entfernen).
3. Je Patient ein **Paper** (MUI `Paper`) über die volle Breite, klar
   abgetrennt, keine Tabelle. Die Spalten sind in allen Papern gleich
   ausgerichtet (gemeinsame Spaltenliste, siehe „Bausteine“). Unter der Zeile
   im Paper stehen bei Bedarf die geöffnete Liste und Hinweise. Schmal (unter
   ca. 900 px) brechen die Angaben in zwei Spalten um, die Kopfzeile entfällt.
4. Darunter „Änderungen laden“ und „Änderungen verwerfen“; daneben der Grund,
   warum Laden gesperrt ist, und der Hinweis, dass alle Patienten neu geladen
   werden. Während des Ladens der Fortschritt wie bisher (`loadProgress`).

Farben der Zustände aus dem MUI-Theme (`success`, `warning`, `info`, `error`,
`grey`), keine festen Farbwerte (Scope `core`, Theme).

Reihenfolge der Paper: erst die geladenen in der Reihenfolge von
`getSnvState`, dann neu hinzugefügte in der Reihenfolge des Hinzufügens. Das
ist auch die Reihenfolge der `selections`.

### Inhalt eines Papers

| Spalte | Inhalt |
|---|---|
| Patient | Name, darunter „PIZ …“; aus `PatientSearch` (neu) bzw. `getSnvState` (geladen); fehlt der Name, die gekürzte ID (`patientDisplay`) |
| Status | Etikett mit Text (Farbe nur zusätzlich), dazu Farbstreifen am linken Rand |
| Analysedatum | Auswahl der Analyse, angezeigt mit `start_of_analysis` als Datum in der Sprache der UI; fehlt es, „–“. Kein Ersatzdatum, Beschriftung immer „Analysedatum“ |
| Pipeline | `name` und `version`; `pipeline` oder Teile `null`: „–“ |
| Referenzgenom | `reference_genome.name`, sonst „–“ |
| Proben | je Probe `sample_type` (`tissue_type`, Tumorzellgehalt in % ohne Nachkommastellen, wenn gesetzt), durch „·“ getrennt; keine Proben: „–“ |
| Entfernen | Knopf mit X; bei einem geladenen Patienten wird das Paper „Wird entfernt“ |

Die Auswahlliste zeigt je Analyse Analysedatum · Pipeline · Referenzgenom ·
Proben. Analysen mit `has_snv_data: false` stehen ausgegraut mit „keine
SNV-Daten“ darin und sind nicht wählbar. Die geladene Analyse ist mit
„(geladen)“ markiert.

### Zustände eines Papers

| Zustand | Wann | Darstellung |
|---|---|---|
| Abfragend | Analysen werden abgefragt | `LoadingState` (laden) statt der Angaben |
| Abfrage fehlgeschlagen | `getPatientAnalyses` mit Fehler | `LoadingState` (fehlgeschlagen) mit „Erneut versuchen“; Meldung über `useReportRequestError` mit `display: "banner"` bzw. nach `display_handling` (Regel 4.3 von `core`), kein eigener Fehlertext |
| Geladen | geladen, Auswahl gleich der geladenen Analyse | Etikett „Geladen“ |
| Geändert | geladen, andere Analyse gewählt | Etikett „Geändert“, Hinweis „Geladen ist die Analyse vom … · Zurücksetzen“ |
| Neu | hinzugefügt, nicht geladen, Analyse gewählt | Etikett „Neu“ |
| Nicht ladbar | neu, keine Analyse mit SNV-Daten (`analyses` leer oder alle ohne) | Etikett „Nicht ladbar“, Hinweis „Keine Analyse mit SNV-Daten vorhanden. Bitte entfernen, um laden zu können.“ |
| Wird entfernt | geladen, zum Entfernen markiert | ausgegraut, Name durchgestrichen, „Fällt beim nächsten Laden weg · Rückgängig“ |
| Wird geladen | ein Laden läuft (eigener Aufruf oder `loading` in `getSnvState`) | alle Paper gesperrt, Etikett „Wird geladen“ |

Ein geladener Patient, dessen geladene Analyse in `getPatientAnalyses` fehlt,
bleibt „Geladen“; die Angaben zeigen „–“ und die Auswahl die gekürzte
`analysis_id`.

### Vorauswahl

Beim Hinzufügen wird die neueste Analyse mit `has_snv_data: true` gewählt
(die erste solche in der Reihenfolge des Backends). Bei geladenen Patienten
ist die geladene Analyse gewählt.

### Laden

- „Änderungen laden“ ist aktiv, wenn es Änderungen gibt (neu, geändert, wird
  entfernt), kein Paper abfragt, fehlgeschlagen oder nicht ladbar ist, nach
  dem Entfernen mindestens ein Patient bleibt und kein Laden läuft. Sonst
  steht daneben der Grund.
- Gesendet wird `selections` aller Paper außer „Wird entfernt“, in der
  Reihenfolge der Paper (`toSelections`).
- Erfolg: Der Entwurf wird geleert; die Paper zeigen den neuen Stand aus
  `getSnvState` (nach dem Laden neu geholt, wie bisher).
- Fehler: Meldung über `useReportRequestError` (Anzeige des Backends); der
  Entwurf bleibt. Bei `analysis_not_of_patient` und
  `analysis_without_snv_data` werden die Analysen aller Paper neu abgefragt.
- „Änderungen verwerfen“ leert den Entwurf; übrig bleibt der geladene Stand.

### Wenn sich der geladene Stand ändert

Ändert ein anderer Tab den geladenen Stand, zeigt die UI das bekannte
Ereignis-Banner (`STORY-026`). Der Entwurf bleibt und wird gegen den neuen
Stand verglichen (er hält nur Abweichungen): Ein neuer Patient, der jetzt
geladen ist, wird mit seiner Auswahl „Geladen“ oder „Geändert“; eine
gewählte Analyse, die jetzt geladen ist, ergibt „Geladen“; „Wird entfernt“
für einen nicht mehr geladenen Patienten fällt weg.

## Bausteine (schmale Einhängepunkte)

Ziel: Form und Inhalt lassen sich später ändern, ohne Laden, Modell und
Ansicht gemeinsam anzufassen. Ordner nach Regel 5.1 von `plugins`: Wurzel nur
`api.ts`, `types.ts`, `testIds.ts`, `index.ts`, `plugin.json`, `locales`,
`pages`; der Rest unter `selection/`, `loading/`, `state/`.

- **API** (`api.ts`): Query `getPatientAnalyses` (Argument `patient_id`,
  Cache je Patient), Mutation `loadSnvData` mit `SnvSelection[]`.
- **Typen** (`types.ts`): `PatientAnalysis`, `PatientAnalyses`,
  `AnalysisSample`, `SnvSelection`; `SnvLoadResponse` ohne `status`.
- **Entwurf** (`selection/draft.ts` + Slice): reine Funktionen `addPatient`,
  `removePatient`, `chooseAnalysis`, `resetPatient`, `restorePatient`,
  `discard`; der Slice ruft nur sie auf; Hook `usePatientDraft` liest und
  ändert ihn. Nur im Plugin genutzt.
- **Modell** (`selection/patientPapers.ts`): reine Funktion
  `patientPapers(loaded, draft, analysesByPatient)` → Liste von
  `PatientPaperModel` (Patient, Zustand, gewählte und geladene Analyse,
  Optionen) und `loadReadiness(papers, loading)` (aktiv oder Gründe);
  `toSelections(papers)` baut den Body. Die Ansicht liest nur dieses Modell.
- **Vorauswahl** (`selection/defaultAnalysis.ts`): eine Funktion, damit die
  Regel an einer Stelle steht.
- **Anzeige** (`selection/analysisDisplay.ts`): Analysedatum, Pipeline,
  Referenzgenom, Proben als Text; einzige Stelle, die Felder einer Analyse
  formatiert.
- **Ansicht**: `PatientPapers` (Abschnitt mit Kopf, Spaltenkopf, Knöpfen),
  `PatientPaper` (ein Paper) aus kleinen Teilen: `PaperStatus`,
  `AnalysisPicker`, Angaben. Welche Spalten ein Paper zeigt, kommt aus einer
  Spaltenliste (`paperColumns`: Kopf und Inhalt je Spalte); Kopfzeile und
  Paper nutzen dieselbe Liste.
- **Laden** (`loading/useLoadPatients`): nimmt `SnvSelection[]`, sonst wie
  bisher (Fehler über `useReportRequestError`).

Entfallen: `PatientChips`, `PatientSelection` (aufgegangen in
`PatientPapers`), `usePatientSelection`, `selection.ts`, `LoadOutcome`,
`LoadedStatePanel`, `loading/loadResult.ts` (Fall `not_loaded`),
`state/temporaryAnalysisWarning.ts` mit seinem Aufruf in `warningBanners.ts`
und den Texten `warning.analysis` und `outcome.*`.

Die öffentliche API (`useLoadedState`, Typen, `molecularDataTestIds`) bleibt;
nur die Test-IDs ändern sich (Katalog im selben Schritt, Regel 12.4).

## Texte

Neue Texte in `locales` de, en, fr (u. a. „Patienten“, „Analysedatum“,
„Pipeline“, „Referenzgenom“, „Proben“, die Zustandsetiketten, „keine
SNV-Daten“, „(geladen)“, „Zurücksetzen“, „Rückgängig“, „Änderungen laden“,
„Änderungen verwerfen“, die Gründe der Sperre, „Geladen ist die Analyse vom
…“, „Fällt beim nächsten Laden weg“). Texte zu `not_loaded` und
`TEMPORARY_ANALYSIS_AUTO_SELECTION` entfallen.

## Test-IDs

`molecularDataTestIds` bekommt: `patientPapers`, je Patient `paper(id)`,
`paperStatus(id)`, `paperAnalysis(id)`, `paperRemove(id)`, `paperRestore(id)`,
`paperReset(id)`, `paperRetry(id)`; `loadChanges`, `discardChanges`,
`loadBlockedReason`. Entfallen: `chip`, `chipRemove`, `loadOutcome`,
`outcomePatient`, `loadedPatient`, `loadedState`, `loadButton` (ersetzt durch
`loadChanges`). `filterPage`, `patientSearch`, `loadProgress`,
`nothingLoaded`, `loadedStateRetry` bleiben.

## Tests

- Unit (reine Funktionen, zuerst geschrieben): `defaultAnalysis`, die
  Entwurfsfunktionen, `patientPapers` mit allen Zuständen und dem Wechsel des
  geladenen Stands, `loadReadiness`, `toSelections` (Reihenfolge, ohne „Wird
  entfernt“), `analysisDisplay` mit `null`-Feldern und `60.0`.
- Integration API: `getPatientAnalyses` (Query-Parameter, Fehler),
  `loadSnvData` mit `selections`.
- Integration Ansicht: Hinzufügen mit Vorauswahl, Ändern und Zurücksetzen
  einer geladenen Analyse, Entfernen und Rückgängig, nicht ladbarer Patient
  sperrt, Abfragefehler mit Erneut versuchen, Body des Ladens, Fehler beim
  Laden (Entwurf bleibt, bei Analysefehlern erneute Abfrage), Entwurf bleibt
  beim Wechsel der Page, Stand aus einem anderen Tab.

## Doku

- Interface-Katalog `molecular-data`: neue Endpunkte und Typen, Paper statt
  Chips, Test-IDs, `LoadedStatePanel` entfällt.
- Scope `plugins/molecular-data`: Änderungen aus „Architektur“ nach
  Freigabe.
- Techdocs, soweit sie Laden und Auswahl beschreiben.

## Zerlegung (Vorschlag)

| Task | Inhalt | Abhängig von |
|---|---|---|
| A | API und Typen: `getPatientAnalyses`, `loadSnvData` mit `selections`, `SnvLoadResponse` ohne `status` | – |
| B | Entwurf (Funktionen, Slice, Hook), Modell, Vorauswahl, Anzeige als reine Funktionen mit Unit-Tests (Tests zuerst) | A (Typen) |
| C | Ansicht: Paper, Spaltenliste, Laden mit `selections`; Entfernen von Chips, `LoadOutcome`, `LoadedStatePanel`, temporärer Warnung; Texte, Test-IDs, Integrationstests | A, B |
| D | Doku (Katalog, Scope nach Freigabe, Techdocs) und Gesamtprüfung | C |

A und C gehen zusammen live: Das Backend nimmt den alten Body nicht mehr an,
und die alte Ansicht kann ohne Analyse nicht laden.

## Abnahme

1. Je Patient zeigt ein Paper Analysedatum, Pipeline, Referenzgenom und
   Proben; die neueste Analyse mit SNV-Daten ist vorgewählt; Analysen ohne
   SNV-Daten sind nicht wählbar.
2. `loadSnvData` bekommt `selections` in der Reihenfolge der Paper;
   `TEMPORARY_ANALYSIS_AUTO_SELECTION` und `not_loaded` sind aus der UI
   entfernt.
3. Geladene Patienten erscheinen als Paper aus `getSnvState`, auch nach
   Page-Wechsel und in anderen Tabs; ihre Analyse lässt sich ändern und
   zurücksetzen, sie lassen sich entfernen; der Entwurf bleibt beim Wechsel
   zwischen Pages von „Genetics“.
4. Zustände und Fehler wie oben; Fehler laufen über den Core.
5. Texte de, en, fr; Doku und Scope aktuell; Tests grün.

## Offen

- Freigabe der Architekturänderung (Entwurf im Store-Slice, Regel 4.1 und
  Tabelle 4.4).
- `refetchOnFocus` für `getPatientAnalyses` (Vorschlag: aus).
- Endgültige Namen von `analysis_not_of_patient` und
  `analysis_without_snv_data` (Backend `TASK-050`).
