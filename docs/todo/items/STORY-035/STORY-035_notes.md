# STORY-035 — molecular-data: Auswahl von Analyse und Probe vor dem Laden

## State

- Goal/Status: Alle Abschlusskriterien geprüft und erfüllt, Awaiting confirmation (2026-12-15)
- Next step: Bestätigung durch den Owner (2026-12-15)
- Open:
  - Überschneidung mit `TASK-150` bei der Anzeige der Warnungen des Ladens (2026-12-10)
  - Endgültige Namen der Fehlercodes `analysis_not_of_patient` und `analysis_without_snv_data` (Backend TASK-050) (2026-12-10)
- Decided:
  - Eigene Story unter `EPIC-004`, getrennt von der Ergebnistabelle (2026-12-09)
  - Gewählt wird nur die Analyse je Patient; die Proben ergeben sich aus ihr und werden nur angezeigt (2026-12-10)
  - Daten für die Auswahl aus `GET /getPatientAnalyses` (je Patient, parallel); Übergabe als `selections` an `loadSnvData` (2026-12-10)
  - Je Patient ein klar abgetrenntes Element über die volle Breite, Spalten in allen Elementen gleich ausgerichtet (liest sich wie eine Tabelle, ist aber keine); es zeigt Auswahl, Ladestand und Geladenes und ersetzt Chips und `LoadedStatePanel` (2026-12-10)
  - Geladene Patienten erscheinen aus `getSnvState`, auch nach Page-Wechsel und in anderen Tabs (2026-12-10)
  - Einzelne Analysen geladener Patienten können geändert, Patienten hinzugefügt und entfernt werden; geladen wird immer der ganze Satz (2026-12-10)
  - Noch nicht geladene Änderungen liegen im Store-Slice von `molecular-data` (nur Speicher, nur Abweichungen); Regel 4.1 und Tabelle 4.4 des Scopes ergänzt (2026-12-10)
  - Kein `refetchOnFocus` für `getPatientAnalyses` (2026-12-10)
  - `sample_type` und `tissue_type` werden unübersetzt angezeigt, wie das Backend sie liefert (2026-12-10)
  - Zwei Tasks: `TASK-151` (Bausteine), `TASK-152` (Ansicht und Umstellung des Ladens) (2026-12-10)
  - Vorauswahl: immer die neueste Analyse mit SNV-Daten (2026-12-10)
  - Analysen ohne SNV-Daten sichtbar, aber nicht wählbar; Patient ohne ladbare Analyse sperrt das Laden (2026-12-10)
  - Angezeigt wird nur `start_of_analysis`, beschriftet „Analysedatum“; fehlt es, „–“ (2026-12-10)
  - `status`/`not_loaded`, `LoadOutcome` und die Warnungen `TEMPORARY_ANALYSIS_AUTO_SELECTION`/`NO_ANALYSIS_FOUND` entfallen in der UI (2026-12-10)
  - `getSnvState` bleibt, wie er ist (2026-12-10)
  - Das Element je Patient heißt Paper (MUI `Paper`) (2026-12-10)
  - Schmale Einhängepunkte: Modell `patientPapers` mit `toSelections`, Entwurf als reine Funktionen und Hook, Paper aus kleinen Teilen mit Spaltenliste, Formatierung in `analysisDisplay`, Slot erst bei Bedarf (2026-12-10)
- References: Spec STORY-035_spec.md; `TASK-151`, `TASK-152`; `EPIC-004`, `STORY-026`, `STORY-027`, Backend `TASK-007`/`TASK-050`; Mockup https://claude.ai/artifact/9f1ruGvBQCK2wUAbebWMAv

State confirmed after entry 2026-12-15 — Prüfung auf Abschluss (c88b2c9b4169)

## 2026-12-09 — Ausgangslage

### Discussed

Der Besitzer will vor der Tabelle das Laden klären: Ein Patient kann mehrere
Analysen haben, und wie es aussieht auch mehrere Proben. Es geht darum, die
richtige Kombination herauszusuchen. Gefragt ist, was man außer dem Patienten
vor dem Laden auswählen können muss.

Was wir wissen:

- **Heute:** `loadSnvData` bekommt nur `patient_ids`. Das Backend nimmt
  automatisch `analyses[0]` und meldet `TEMPORARY_ANALYSIS_AUTO_SELECTION`,
  „weil die UI noch keine Analyseauswahl übermittelt“. Die UI zeigt die Warnung
  als Banner. Die explizite Auswahl im Backend heißt Backend-`TASK-007`.
- **Datenmodell** (aus der Antwort von `getSnvTable`, Notiz in `EPIC-004`):
  Patient → Proben (`samples`, mit `sample_type` z. B. `germline` und
  `tissue_type`) → Sequenzen → `seq_ana_maps` → Analysen. Die Verbindung
  zwischen Sequenzen und Analysen ist n:m. Eine Analyse bestimmt also, welche
  Sequenzen und damit welche Proben (z. B. Keimbahn und Tumor) ihr zugrunde
  liegen. Eine Analyse hat `date_of_report`, `start_of_analysis`, `pipeline_id`,
  `reference_genome_id` und `qc`.
- Im Testsystem gibt es nur einen Patienten mit einer Analyse und einer Probe;
  der Fall „mehrere“ ist noch nicht gesehen.
- Der Zustand (`getSnvState`) nennt je geladenem Patienten die `analysis_id`.

Optionen, die zu klären sind (noch keine Empfehlung):

1. Nur die Analyse wählen; die Proben ergeben sich daraus. Einfach, aber nur
   richtig, wenn jede Analyse eindeutig zu ihren Proben gehört.
2. Analyse und Probe getrennt wählen. Mehr Kontrolle, aber nur sinnvoll, wenn
   das Backend beides getrennt entgegennimmt.
3. Ein Paket aus Patient und Analyse als eine Auswahlzeile (Chip pro
   Kombination), zeigt auch gleich Datum und Pipeline.

Die Wahl hängt davon ab, was das Backend dafür bereitstellt und annimmt; das
gehört zu `STORY-027`.

### Decided

- Eigene Story unter `EPIC-004`; die Ergebnistabelle (`STORY-025`) kommt danach.

### Open

- Alle Punkte unter `Open` im Kopf dieser Notizen.

## 2026-12-10 — Backend-Schnittstelle und UI-Entwurf

### Discussed

Der Besitzer hat die beiden Backend-Endpunkte für diese Story vorgegeben:

- **`GET /getPatientAnalyses?patient_id=<UUID>`** (neu): liefert `patient_id`
  und `analyses`, neueste zuerst nach `created_at` (ohne `created_at` ans Ende,
  bei Gleichstand nach `analysis_id`). Je Analyse `analysis_id`, `created_at`,
  `start_of_analysis`, `date_of_report` (Text wie aus der DB oder `null`),
  `pipeline` (`name`, `version`; ganz `null`, wenn nicht gefunden),
  `reference_genome` (`name`; ggf. `null`), `samples` (`sample_id`,
  `sample_type`, `tissue_type`, `tumor_cell_content` als Zahl, auch `60.0`) und
  `has_snv_data`. Alle Anzeigefelder können `null` sein. Analysen mit
  `has_snv_data: false` darf die UI nicht zum Laden anbieten. Kein Patient
  oder keine Analysen: 200 mit `analyses: []`. Je Patient ein Aufruf,
  parallel möglich; der Aufruf ändert nichts an der Sitzung. Demo-Modus: je
  Patient genau eine Analyse mit SNV-Daten. Fehler: 400
  `invalid_patient_id` (warning/transient), 500
  `variant_filter_analysis_list_failed` (error/dismissable), 499
  `plugin_cancelled` (info/transient).
- **`POST /loadSnvData`** (geändert): Body
  `{"selections": [{"patient_id", "analysis_id"}, …]}` in der Reihenfolge der
  Patienten; `patient_ids` wird nicht mehr angenommen, beide Felder sind
  Pflicht, das Backend wählt nichts mehr aus. Antwort ohne `status` und ohne
  den Fall „nicht geladen“; `load_id` und `generation` immer gesetzt. Es
  bleiben `load_id`, `generation`, `patients` (mit gewählter `analysis_id`,
  Name, PIZ), `variant_count`, `annotation_names`, `duration_ms`, `warnings`.
  `TEMPORARY_ANALYSIS_AUTO_SELECTION` und `NO_ANALYSIS_FOUND` entfallen;
  `GENERAL_ANNOTATION_MISMATCH` und `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY`
  bleiben. `getSnvState` und `getSnvTable` ändern sich nicht. Bei jedem
  Fehler wird nichts geladen und ein geladener Datensatz bleibt. Fehler: 400
  `invalid_snv_request`, `missing_patient_ids`, `duplicate_patient_ids`
  (warning/transient), 400 `analysis_not_of_patient`* (warning/dismissable),
  400 `analysis_without_snv_data`* (warning/transient), 500
  `variant_filter_load_failed` (error/dismissable). *Noch Vorschlag aus der
  Spec von Backend TASK-050.

Damit sind die offenen Fragen vom 2026-12-09 zu Datenquelle und Übergabe
beantwortet. Option 1 (nur die Analyse wählen) ist gesetzt, weil das Backend
nur das Paar Patient/Analyse annimmt; Optionen 2 (Probe getrennt) und 3
(Chip je Kombination) entfallen.

UI-Entwurf (Mockup: https://claude.ai/artifact/9f1ruGvBQCK2wUAbebWMAv):

- Statt Chips eine Liste mit einer Zeile je Patient: Name und PIZ, darunter
  bzw. daneben die Analyse-Auswahl (Datum · Pipeline Version ·
  Referenzgenom), darunter die Proben (`sample_type`, `tissue_type`,
  Tumorzellgehalt in %); fehlende Werte als „–“ bzw. „unbekannte Pipeline“.
- Beim Hinzufügen eines Patienten wird `getPatientAnalyses` abgefragt (eine
  Query je Zeile, dadurch parallel); bis zur Antwort zeigt die Zeile einen
  Fortschrittsbalken.
- Analysen ohne SNV-Daten stehen ausgegraut mit „keine SNV-Daten“ in der
  Liste. Hat ein Patient keine ladbare Analyse, zeigt die Zeile einen Hinweis
  und das Laden ist gesperrt, bis er entfernt ist.
- Schlägt die Abfrage fehl, zeigt die Zeile „Erneut versuchen“; der Fehler
  geht wie üblich über `useReportRequestError`.
- „Laden“ ist nur aktiv, wenn jeder Patient eine gültige Analyse hat; daneben
  „x von n Patienten bereit“.
- Nach erfolgreichem Laden wird die Liste geleert. Bei einem Fehler bleibt
  sie; bei `analysis_not_of_patient`/`analysis_without_snv_data` werden die
  Analysen der Zeilen neu abgefragt.
- Aufteilung (vorläufig): A API und Typen, Entfernen von `not_loaded`,
  `LoadOutcome` und `temporaryAnalysisWarning`; B Auswahlmodell als reine
  Funktionen; C Ansicht mit Zeilen; D Doku (Interface-Katalog, Scope-Doku
  Tabelle 4.4 und offener Punkt TASK-007, Techdocs); E Analyse-Details in
  „Geladene Daten“.

Vorauswahl bei mehreren Analysen, Optionen:

1. Immer selbst wählen müssen: sicher gegen versehentlich falsche Daten, aber
   ein Klick mehr je Patient. (Empfehlung von Claude)
2. Neueste Analyse mit SNV-Daten vorauswählen: schnell, die Liste ist schon
   neueste zuerst sortiert.

Angezeigtes Datum: Claude schlug `date_of_report` → `start_of_analysis` →
`created_at` vor.

Frage des Besitzers zu Punkt 9 (Auswahl ist Ansichtszustand): Ja, heute liegt
die Auswahl im Zustand der Komponente `PatientSelection` auf der Page
„Filter“. Wechselt man die Page (oder den Bereich) und kommt zurück, ist die
noch nicht geladene Auswahl weg; geladene Daten bleiben, weil sie im Backend
liegen. Regel 4.4 der Scope-Doku erlaubt für Ansichtszustand nur URL oder
nicht behalten, kein Browser-Speicher. Möglichkeiten:

1. Wie heute, nicht behalten: einfach, aber ärgerlich bei mehreren Patienten.
2. Zustand auf Ebene des Bereichs „Genetics“ (Layout): bleibt beim Wechsel
   zwischen dessen Pages, geht beim Verlassen des Bereichs und beim Neuladen
   verloren. (Empfehlung von Claude)
3. In der URL (Patient- und Analyse-IDs als Query): übersteht auch Neuladen
   und Links, aber lange URLs mit Patienten-IDs.

### Decided

- Gewählt wird nur die Analyse; die Proben werden angezeigt, nicht gewählt.
- Datenquelle `getPatientAnalyses`, Übergabe als `selections` an
  `loadSnvData` (Vorgabe des Besitzers).
- Vorauswahl: immer die neueste Analyse mit SNV-Daten (Besitzer, Option 2);
  Option 1 abgelehnt.
- Angezeigtes Datum: `start_of_analysis`, sonst `date_of_report` (Besitzer);
  Claudes Reihenfolge mit `date_of_report` zuerst abgelehnt.
- Task E (Analyse-Details in „Geladene Daten“) kommt gleich mit dieser Story
  (Besitzer).
- Erst weiter besprechen, noch nicht umsetzen (Besitzer).

### Open

- Open from 2026-12-09 (Was auszuwählen ist; Probe getrennt oder durch
  Analyse bestimmt; Daten und Übergabe) resolved: siehe Decided.
- Open from 2026-12-09 (Aussehen neben den Chips, nur eine Möglichkeit)
  resolved: Zeilen statt Chips, Vorauswahl der neuesten.
- Auswahl beim Wechsel der Page behalten, und wo.
- Rückfall des Datums, wenn beide Felder fehlen (`created_at` oder „–“).
- Endgültige Fehlercodes aus Backend TASK-050.

## 2026-12-10 — Karten je Patient

### Discussed

Rückmeldung des Besitzers zum ersten Mockup:

- **Karten statt Zeilen:** Je Patient eine Karte (Chip, der entsprechend groß
  wird) mit allen Angaben, quasi eine Tabelle aus einzelnen Karten. Die Karten
  zeigen den Ladestand und danach, was geladen wurde; sie sind die Übersicht,
  wer mit welcher Analyse geladen ist. Einzelne Angaben lassen sich ändern
  (Patient X mit Analyse Y statt Z laden).
- **Punkt 9:** Nach einem Wechsel der Page soll man sehen, was geladen ist.
  Vorschlag des Besitzers: ein neuer Endpunkt, der einen Teil des Caches
  zurückgibt; dann ist auch ein veralteter Tab nach dem Neuladen aktuell. Als
  vierter Weg gedacht.
- **Datum:** Angezeigt wird nur das Datum der Analyse und so beschriftet;
  wechselnde Ersatzdaten verwirren, weil man nicht weiß, welches Datum man
  sieht.
- **Umsetzung:** So bauen, dass sich später leicht etwas ändern lässt; schmale
  Einhängepunkte statt alles fest zu verdrahten.

Einschätzung von Claude zu Punkt 9: Den Teil „was ist geladen“ liefert schon
`getSnvState` (Patienten mit `analysis_id`, Name, PIZ), und die UI fragt ihn
beim Start und bei Rückkehr in den Tab neu ab (Regel 4.2 der Scope-Doku).
Die Karten der geladenen Patienten lassen sich daraus immer neu aufbauen,
auch nach Page-Wechsel und in anderen Tabs. Die Details (Datum, Pipeline,
Proben) kommen aus `getPatientAnalyses`, das jede Karte für die
Auswahlliste ohnehin abfragt. Ein neuer Endpunkt ist dafür nicht nötig.
Verloren geht beim Page-Wechsel nur, was noch nicht geladen ist (neue
Patienten, geänderte Analysen, Entfernen). Möglichkeiten dafür:

1. Nicht behalten: einfach, Änderungen gehen beim Page-Wechsel verloren.
2. Zustand auf Ebene des Bereichs „Genetics“: bleibt beim Wechsel zwischen
   dessen Pages, geht beim Verlassen des Bereichs und beim Neuladen verloren.
   (Empfehlung von Claude)
3. In der URL: übersteht Neuladen, aber lange URLs mit Patienten-IDs.
4. Entwurf im Backend speichern (neuer Endpunkt): übersteht alles, aber
   mehrere Tabs schreiben in denselben Entwurf, und es ist neuer
   Domänenzustand im Backend für etwas, das nur Ansicht ist.

Mockup überarbeitet (https://claude.ai/artifact/9f1ruGvBQCK2wUAbebWMAv):

- Board 1: Karten im Raster mit Kopfzeile „Geladen: n Patienten · Varianten ·
  Zeit · x Änderungen nicht geladen“ und Patientensuche. Zustände der Karte:
  `Geladen`, `Geändert` (mit „Geladen ist die Analyse vom … Zurücksetzen“),
  `Neu`, `Nicht ladbar`, `Wird entfernt` (mit „Rückgängig“), Analysen werden
  abgefragt. In der Karte: Analysedatum als Auswahl, Pipeline,
  Referenzgenom, Proben. Unten „Änderungen laden“ und „Änderungen verwerfen“
  mit Grund, warum Laden gesperrt ist; Hinweis, dass alle Patienten neu
  geladen werden (`loadSnvData` ersetzt den ganzen Satz).
- Board 2: Während des Ladens sind alle Karten gesperrt und tragen „Wird
  geladen“. Schlägt das Laden fehl, bleibt der alte Stand geladen und die
  Änderungen bleiben stehen.
- Die Tabelle „Geladene Daten“ (bisher `LoadedStatePanel`, Task E) geht in
  den Karten auf.

Vorschlag von Claude für schmale Einhängepunkte (noch nicht entschieden):

- Ein reines Modell `patientCards(state, draft, analyses)`, das je Patient den
  Kartenzustand berechnet (geladen, geändert, neu, nicht ladbar, wird
  entfernt, abfragend); die Ansicht liest nur dieses Modell.
- Der Entwurf (Änderungen gegenüber dem Geladenen) als eigener Hook mit
  wenigen Aktionen (hinzufügen, entfernen, Analyse wählen, zurücksetzen,
  verwerfen) und einer Funktion `toSelections`, die den Body baut.
- Die Karte aus kleinen Teilen (Kopf mit Status, Analyse-Auswahl,
  Analyse-Angaben); was in den Angaben steht, kommt aus einer Liste von
  Feldern, nicht fest im Markup.
- Formatierung an einer Stelle (`analysisDisplay`: Datum, Pipeline, Proben).
- Optional ein Slot für weitere Abschnitte der Karte, über den andere Plugins
  etwas einhängen können; erst, wenn es gebraucht wird.

### Decided

- Karten je Patient statt Zeilen; sie zeigen Auswahl, Ladestand und
  Geladenes und ersetzen die Chips und `LoadedStatePanel` (Besitzer).
- Geladene Analysen einzelner Patienten lassen sich ändern; geladen wird der
  ganze Satz (folgt aus `loadSnvData`).
- Die geladenen Karten kommen aus `getSnvState`, die Details aus
  `getPatientAnalyses`; kein neuer Endpunkt für den geladenen Stand.
- Nur das Datum der Analyse anzeigen, Beschriftung „Analysedatum“, ohne
  Ersatzdatum (Besitzer); die Reihenfolge `start_of_analysis` →
  `date_of_report` vom Vormittag ist damit aufgehoben.
- Umsetzung mit schmalen Einhängepunkten statt fester Verdrahtung
  (Besitzer).

### Open

- Open from 2026-12-10 (Auswahl beim Page-Wechsel) teilweise resolved: das
  Geladene ist immer sichtbar; offen bleibt nur der Ort der nicht geladenen
  Änderungen (Optionen 1–4 oben).
- Open from 2026-12-10 (Rückfall des Datums) resolved: kein Rückfall, „–“.
- Ob „Analysedatum“ `start_of_analysis` ist.
- Welche Einhängepunkte (Vorschlag oben).
- Endgültige Fehlercodes aus Backend TASK-050.

## 2026-12-10 — Element je Patient und Umfang von getSnvState

### Discussed

- **Form:** Der Besitzer will die Elemente über die ganze Zeile, sodass es
  weiter tabellarisch aussieht, aber jeder Patient ein klar abgetrenntes
  Element ist. „Karte“ ist nur der Begriff, der ihm einfiel; ein Paper je
  Patient oder etwas anderes geht auch. Nur keine Tabelle. Mockup
  entsprechend geändert: je Patient ein Element über die volle Breite mit den
  Spalten Patient, Status, Analysedatum, Pipeline, Referenzgenom, Proben,
  Entfernen; eine Kopfzeile darüber nennt die Spalten; geöffnete Auswahlliste
  und Hinweise stehen im Element unter der Zeile; schmal brechen die Angaben
  in zwei Spalten um.
- **`getSnvState`:** Der Besitzer meint, `getSnvState` liefere deutlich mehr
  als die Patienten und müsse vielleicht aufgebrochen oder parametrisiert
  werden; die Varianten bekommen eine eigene Ansicht, und dort braucht man
  nicht so viele Patientenangaben. Claude dazu (aus `types.ts`): `getSnvState`
  liefert keine Varianten. Es enthält `status`, `loading`, `load_id`,
  `generation`, `patients` (ID, `analysis_id`, Name, PIZ), `variant_count`,
  `annotation_names`, `loaded_at`, `warnings` und `filter` (Einstellungen,
  Zahl der behaltenen Varianten, Zeitpunkt). Die Varianten kommen aus
  `getSnvTable`. Mehr als nötig sind für die Patientenübersicht nur
  `annotation_names` und `filter`. Optionen:
  1. So lassen: eine geteilte, gecachte Abfrage für alle Ansichten, wenig
     Daten. (Empfehlung von Claude, solange `annotation_names` klein bleibt)
  2. Parametrisieren (z. B. Abschnitte wählen): spart Daten, aber mehrere
     Abfragen mit verschiedenen Parametern und Cache-Einträgen.
  3. Aufteilen in mehrere Endpunkte: klar getrennt, aber mehr Aufrufe und
     Backend-Arbeit.
- **Antworten auf die Fragen:** „Analysedatum“ ist `start_of_analysis`;
  nicht geladene Änderungen liegen auf Ebene des Bereichs „Genetics“; die
  vorgeschlagenen Einhängepunkte passen.

### Decided

- Ein abgetrenntes Element je Patient über die volle Breite, Spalten
  gleich ausgerichtet; keine Tabelle (Besitzer).
- „Analysedatum“ ist `start_of_analysis` (Besitzer).
- Nicht geladene Änderungen auf Ebene des Bereichs „Genetics“ (Besitzer,
  Option 2 vom 2026-12-10); Optionen 1, 3, 4 abgelehnt.
- Einhängepunkte wie vorgeschlagen (Besitzer).

### Open

- Open from 2026-12-10 (Analysedatum, Ort der Änderungen, Einhängepunkte)
  resolved: siehe Decided.
- Ob `getSnvState` so bleibt, parametrisiert oder aufgeteilt wird.
- Bezeichnung und Form des Elements (Karte, Paper o. ä.).
- Endgültige Fehlercodes aus Backend TASK-050.

## 2026-12-10 — Spec

### Discussed

- Besitzer: `getSnvState` so lassen, das Element heißt Paper, Spec
  schreiben.
- Beim Abgleich mit der Architektur fielen auf:
  - Regel 4.1 des Scopes erlaubt für Ansichtszustand nur URL oder „nicht
    behalten“. Der Entwurf auf Ebene „Genetics“ widerspricht dem. Die
    Hauptroute `genetics` hat zudem keine eigene Page, in der ein Context
    liegen könnte (Sidebar-Route, Layout von `core`). Optionen:
    1. Store-Slice von `molecular-data` (nur Speicher, weg nach Neuladen;
       bleibt auch beim Verlassen von „Genetics“): keine Änderung an `core`,
       nur Ergänzung von Regel 4.1 und Tabelle 4.4. (Empfehlung von Claude)
    2. `core` um einen Wrapper bzw. Provider für Hauptrouten erweitern, damit
       der Zustand genau auf Ebene „Genetics“ lebt: mehr Aufwand in `core`.
    3. Nicht behalten (Regel wie heute): Entscheidung vom 2026-12-10 wäre
       zurückgenommen.
  - Fehler beim Abfragen der Analysen: nach Regel 4.3 von `core` mit
    `LoadingState` und Retry im Paper statt eigenem Fehlertext; in der Spec
    so festgelegt.
  - `refetchOnFocus` für die neue Query muss laut Store-Scope vorgeschlagen
    werden; Vorschlag: aus.
  - Farben der Zustände aus dem MUI-Theme statt fester Werte (Mockup nur
    Beispiel).
- Spec geschrieben: `STORY-035_spec.md`.

### Decided

- `getSnvState` bleibt unverändert (Besitzer; Option 1 vom 2026-12-10).
- Das Element je Patient heißt Paper (Besitzer).

### Open

- Open from 2026-12-10 (`getSnvState`, Bezeichnung) resolved: siehe
  Decided.
- Freigabe der Architekturänderung (Optionen oben).
- `refetchOnFocus` für `getPatientAnalyses`.
- Endgültige Fehlercodes aus Backend TASK-050.

## 2026-12-10 — Freigabe und Zerlegung

### Discussed

- Besitzer gibt die Architekturänderung frei (Entwurf im Store-Slice,
  Option 1 vom 2026-12-10), unter der Annahme, dass der Store nur im Plugin
  gilt. Claude dazu: Der Store ist der eine Redux-Store von `core`; der Slice
  liegt dort unter dem Schlüssel `molecular-data`. Lesen und Schreiben darf
  nur `molecular-data` (Regel 5.1, ESLint `architecture/boundaries`); andere
  Plugins kämen nur über die öffentliche API heran, die ihn nicht anbietet.
  Er ist damit praktisch nur im Plugin sichtbar und nach dem Neuladen weg.
- `refetchOnFocus` für `getPatientAnalyses`: Besitzer: nein.
- Zerlegung: Statt vier Tasks (A–D) zwei, weil A allein nicht lauffähig
  wäre (Backend nimmt den alten Body nicht mehr an) und Doku zu dem Task
  gehört, der die Änderung macht:
  1. `TASK-151`: rein ergänzende Bausteine (Query, Entwurf,
     Modell, Anzeige), die heutige Ansicht bleibt.
  2. `TASK-152`: Umstellung von `loadSnvData` und neue Ansicht in
     einem Schritt, mit Katalog und Techdocs.
- Scope `plugins/molecular-data` angepasst (Regel 4.1, Tabelle 4.4, offener
  Punkt Backend-`TASK-007` gestrichen); Spec nachgezogen.

### Decided

- Architekturänderung freigegeben (Besitzer).
- Kein `refetchOnFocus` für `getPatientAnalyses` (Besitzer).
- Tasks `TASK-151` und `TASK-152` unter `STORY-035`
  angelegt (Besitzer: „plane die Umsetzung“).

### Open

- Open from 2026-12-10 (Freigabe, `refetchOnFocus`) resolved: siehe
  Decided.
- Überschneidung mit `TASK-150` (Warnungen des Ladens).

## 2026-12-10 — Anzeige der Probenangaben

### Discussed

- Frage von Claude: `sample_type` und `tissue_type` übersetzen (dann werden
  die möglichen Werte gebraucht) oder so zeigen, wie das Backend sie liefert?

### Decided

- Unübersetzt anzeigen (Besitzer).

### Open

- Keine neuen Punkte.

## 2026-12-15 — Prüfung auf Abschluss

### Discussed

- Kriterium 1 (Spec): `STORY-035_spec.md` legt fest, was gewählt wird (Analyse je Patient, Proben ergeben sich daraus) und warum.
- Kriterium 2 (Daten und Übergabe): `GET /getPatientAnalyses` liefert die Daten, `loadSnvData` bekommt `selections`; Backend-Punkte stehen in `STORY-027`.
- Kriterium 3 (Ansicht, Test, Warnung): Papers je Patient (`TASK-151`, `TASK-152`, beide Completed) mit Integrationstests; die Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION` wird in der UI ignoriert. `npm test` 3011 Tests grün.
- Nicht geprüft: Lauf gegen das echte Backend; die endgültigen Namen der Fehlercodes `analysis_not_of_patient` und `analysis_without_snv_data` (Backend `TASK-050`) stehen noch aus.

### Decided

- Story auf „Awaiting confirmation“ gesetzt; der Owner bestätigt den Abschluss.

### Open

- Prüfung gegen das echte Backend und endgültige Fehlercodes.
