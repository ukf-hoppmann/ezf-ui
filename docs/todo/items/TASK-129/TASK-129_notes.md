# TASK-129 — molecular-data: Patientenauswahl, Laden und Anzeige des Stands

## State

- Goal/Status: Umgesetzt (Abschnitte 1 bis 7 des Plans), Tests, Typprüfung und ESLint grün; wartet auf die Bestätigung des Owners (2026-12-03)
- Next step: Owner prüft die Seite im Browser und bestätigt; Backend ergänzt Name und PIZ im Stand; Techdocs in `TASK-130` (2026-12-03)
- Open:
  - Anzeigeart von Backend-Meldungen (Text und Art aus dem Backend): eigene Story, bis dahin die vorhandene Anzeige des Core; die Ideen „Anzeigeart am Code“ (Feld `display` oder `CODE|option`) sind vorerst verworfen (2026-12-03)
  - Fortschritt in anderen Tabs und nach dem Neuladen: eigene Story (Push) (2026-12-01)
  - Prüfung auf Variantendaten fehlt im Backend (Backend `STORY-008`); die UI lädt ungeprüft (2026-11-24)
- Decided:
  - Umsetzung: `LoadedState` heißt im Code `LoadedStatePanel` (der Typ `LoadedState` besteht schon); `LoadOutcome` liest die Antwort des Ladens selbst (Schlüssel `molecular-data.load`) und bekommt nur die Patienten der Auswahl mit Namen, weil die Chips nach `not_loaded` bleiben (2026-12-03)
  - Die Anzeige läuft mit und ohne Name und PIZ im Stand; ohne sie zeigt die Zeile eine gekürzte ID (2026-12-03)
  - Die Auswahl der Patienten ist leicht austauschbar gebaut: Logik in einem Hook, Darstellung in einer Komponente; Chips sind der Start, die endgültige Form wird bei der UI besprochen (2026-12-01)
  - Beliebig viele Patienten ohne Rollen laden; die Rollen setzt der Filter; üblich sind 1 bis 3 Patienten (2026-11-24)
  - Die Bausteine `PatientSelection`, `LoadedState` und `LoadOutcome` sind lose gekoppelt und holen sich ihre Daten selbst aus der API des Plugins (2026-11-24)
  - Geänderter Stand: übernehmen, Ereignis-Banner „Die geladenen Daten wurden geändert“; leerer Cache: „Nichts geladen“ (2026-11-25)
  - Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION`: ein Banner zum Schließen aus dem Stand bei jedem Neuladen und jedem Wechsel in den Tab, bis das Backend die Analyse wählt (Backend-TASK-007); an einer einzigen Stelle im Code (2026-12-01)
  - Beide Warnungscodes gelten für den ganzen Ladevorgang (`patient_id` und `analysis_id` sind `null`), stehen in `warnings` des Stands und erscheinen nach dem Neuladen wieder; die Texte nach `code` kommen aus der UI, die Backend-Meldung (deutsch) wird nicht ausgewertet (2026-12-03)
  - `GENERAL_ANNOTATION_MISMATCH`: schließbares Banner (`warning`, ohne `autoHideMs`), Text ist die Meldung des Backends unverändert (mit Variantenanzahl; Sprache egal, Owner 2026-12-03), ein Banner je Abruf, schließt das Plugin selbst, wenn der Stand die Warnung nicht mehr enthält; dauerhaft, keine vorläufige Anzeige (2026-12-03)
  - `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY`: kein Banner für den Nutzer; nur Logeintrag ohne Personendaten, weil nur ein Administrator es beheben kann (2026-12-03)
  - Namen im Stand: das Backend (`EZF-VariantFilter`) ergänzt je Patient `primary_hospital_id`, `first_name`, `last_name` in `getSnvState` und `loadSnvData` (eigener Typ, beim Laden in den `state`-Fakten gesetzt); die UI zeigt sie in `LoadedState`, kein Tab-Speicher, kein Nachschlagen im Plugin `patient`; bis dahin Rückfall auf Analyse und gekürzte ID (Owner, 2026-12-03)
  - Fehler des Backends über `useReportRequestError`, keine eigenen Fehlertexte, kein Schutz vor dem Verlassen der Seite (2026-11-24)
  - Personendaten werden nie geloggt (2026-11-24)
- References: Spec `TASK-129_spec.md`; Story `STORY-026`; `STORY-025`, `STORY-027`; Scope `plugins/molecular-data.md`

State confirmed after entry 2026-12-03 — Umsetzung (2763bf1e47b7)

## 2026-12-03 — Übernahme aus STORY-026

### Discussed

- Die Besprechung dieses Teils lief bisher in den Notizen von `STORY-026` (Einträge 2026-11-24 bis 2026-12-01). Dieser Eintrag übernimmt, was hier gilt; die Spec dieses Tasks enthält den Stand.
- Auswahl: Chips sind erst mal gut; der Owner ist noch nicht sicher, welche Form gut ist, deshalb muss sie ohne viel Codeänderung austauschbar sein.
- Warnung: Der Owner möchte sie als Erinnerung bei jedem Neuladen und Tab-Wechsel, auch regelmäßig; sie fliegt raus, sobald das Backend die Analyse wählt.
- Fehleranzeige: Im Rest der App zeigt die UI den Text des Backends (`userMessage`, `detailedMessage`) als Dialog. Ob das Backend künftig auch Text und Anzeigeart (kurz, dauerhaft schließbar, dauerhaft fest) liefern soll, klärt der Owner in einer eigenen Story; offen ist die Sprache der Texte.

### Decided

- Siehe Kopf (Entscheidungen aus der Besprechung am 2026-12-01).

### Open

- Siehe Kopf.

## 2026-12-03 — Warnungscodes im Backend nachgeschlagen

### Discussed

- Quelle: Backend-Repo `EZF-VariantFilter`, Branch `Development` (Schnittstellendoku `snv-load.md`, Konfiguration, `Application/load.rs`; umgesetzt in Backend-`TASK-045`, 2026-11-27).
- `GENERAL_ANNOTATION_MISMATCH`: Patienten haben für dieselbe allgemeine Annotation einer Variante verschiedene Werte. Der Ladevorgang gelingt, die Zeile zeigt alle Werte. Höchstens eine Warnung je Ladevorgang; die Meldung nennt die Anzahl der Varianten und bis zu drei Varianten-IDs, nie einen Wert. Datenhinweis ohne Handlungszwang.
- `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY`: Die Liste `annotations.patient_specific` der Backend-Konfiguration ist leer; alle Annotationen gelten als allgemein, patientenspezifische Werte wie die Zygosität werden nicht je Patient getrennt. Bei jedem Ladevorgang, solange die Liste leer ist. Konfigurationsproblem, nur ein Administrator kann es beheben. Fehlt der Eintrag oder ist er ungültig, antwortet jeder Endpunkt mit `500 variant_filter_configuration_invalid` (in der Spec schon abgedeckt).
- Beide Warnungen gehören zum ganzen Ladevorgang, nicht zu einem Patienten, und sind Teil der Fakten des Stands (`warnings`).
- Vorschlag zur Anzeige: `GENERAL_ANNOTATION_MISMATCH` als schließbares Banner mit Variantenanzahl, einmal je Abruf, ohne die Entfernung der vorläufigen Analysewarnung; `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY` nur ins Log oder als Hinweis für Administratoren statt an den Nutzer.

### Decided

- Die Bedeutung der Codes ist geklärt; der Punkt „Bedeutung im Backend klären“ entfällt.

### Open

- Open from 2026-11-30 (Weitere Warnungscodes als Banner) teilweise geklärt: Bedeutung bekannt. Offen bleibt, ob und wie die UI beide Codes anzeigt (Vorschlag oben).

## 2026-12-03 — Anzeige der Warnungscodes entschieden

### Discussed

- Vorschlag aus dem Eintrag davor: erster Code als schließbares Banner mit Variantenanzahl, zweiter nur ins Log.

### Decided

- Der Vorschlag gilt (Owner, 2026-12-03). `GENERAL_ANNOTATION_MISMATCH`: schließbares Banner mit Variantenanzahl, ein Banner je Abruf. `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY`: nur Log, kein Banner. Spec ist nachgeführt.

### Open

- Open from 2026-12-03 (Anzeige der beiden Warnungscodes) resolved: siehe Decided.

## 2026-12-03 — Anzeigeart am Warnungscode

### Discussed

- Frage des Owners: Kann das Backend am Code mitliefern, ob die UI die Meldung schließt (`GENERAL_ANNOTATION_MISMATCH|dismissable` oder `|transient`)?
- Option A, Zusatz im Code-String: parsen nötig, bricht den Vergleich mit dem reinen Code und Tabellen nach `code` (Regel 2.4).
- Option B, eigenes Feld `display` an der Warnung (`transient` kurz, `dismissible` bis zum Schließen, `sticky` fest, solange der Zustand gilt): Code bleibt ein stabiler Schlüssel; bei fehlendem oder unbekanntem Wert ein Standard. Nachteil: das Backend kennt Darstellungsbegriffe; die Sprache der Texte bleibt offen. Das Schließen bei Ende des Zustands bleibt beim Plugin (Regel 1.3 von `core.md`).
- Empfehlung: B, aber in der eigenen Story zu den Backend-Meldungen. In diesem Task steht die Anzeigeart nach `code` in einer Tabelle an einer Stelle, damit der Umbau klein bleibt.

### Decided

- Nichts entschieden; ob die Idee in diesem Task bleibt oder in die eigene Story wandert, wartet auf den Owner.

### Open

- Feld `display` statt `CODE|art`, Zeitpunkt und Ort der Umsetzung (2026-12-03).

## 2026-12-03 — Anzeigeart am Code verworfen

### Discussed

- Der Owner erwog, die Anzeigeart in den Code zu packen (`CODE|option`), weil eine Änderung im SDK nicht trivial ist; Vorschlag war eine einzige Zerlegestelle `parseWarningCode` mit Rückfall auf eine Tabelle.

### Decided

- Erst mal verworfen (Owner, 2026-12-03): weder `CODE|option` noch ein Feld `display`. Die Anzeigeart ergibt sich in diesem Task aus den entschiedenen Bannern; das Thema bleibt bei der eigenen Story zu Backend-Meldungen.

### Open

- Open from 2026-12-03 (Feld `display` statt `CODE|art`) closed: verworfen, siehe Decided.

## 2026-12-03 — Plan: Namen und Mismatch-Text

### Discussed

- Die geladenen Patienten tragen im Stand nur IDs. `PatientSearch` bezieht Namen über die Patientenliste des Backends (Filter nach PIZ oder Namen). Ein Nachschlagen nach ID im Plugin `patient` nutzt denselben Aufruf mit anderem Filter; ob das Backend nach der Spalte `id` filtern kann, ist nicht geprüft.
- Mismatch-Banner: Die Zahl steht nur im Backend-Text. Regel 2.4 verbietet das Auswerten, nicht das Anzeigen.

### Decided

- Mismatch-Banner zeigt die Meldung des Backends unverändert; die Sprache ist egal (Owner, 2026-12-03). Spec nachzuführen.

### Open


## 2026-12-03 — Namen: Auswahl ja, Anzeige des Stands offen

### Discussed

- Owner: Das Backend kann nicht nach ID nachschlagen; warum nicht das nutzen, was das Suchfeld nutzt, nur dass der Treffer als Chip erscheint?
- Das gilt für die Auswahl und ist so geplant: `PatientSearch` liefert mit `onPick` den vollen Patienten, die Chips tragen Name und PIZ.
- Grenze: Nach dem Laden werden die Chips geleert, und der Stand des Backends nennt nur IDs. Nach einem Neuladen oder in einem anderen Tab sind die Namen nicht mehr vorhanden, ohne dass wir sie in Browser-Speicher legen (Regel 4.3).
- Optionen: (a) gewählte Patienten im Speicher des Tabs behalten; (b) Backend liefert PIZ oder Namen im Stand; (c) die Liste im UI abgleichen (schwer, begrenzt).

### Decided

- Nichts zur Anzeige entschieden; Auswahl mit vollen Patienten aus `PatientSearch` steht.

### Open

- Wie `LoadedState` an Namen kommt (a, b oder c).

## 2026-12-03 — Namen kommen vom Backend

### Discussed

- Das Backend liest beim Laden schon Vorname, Nachname und PIZ (`sql/snv_loaded.sql`, `PatientRecord`), gibt im Stand aber nur IDs zurück. Option (b) aus dem Eintrag davor: das Backend ergänzt die Felder.
- Hinweis an das Backend: eigener Typ statt `AnalysisSelection` (Eingabe des Ladens), Felder beim Laden in die `state`-Fakten (eigene Timer gegenüber `raw`), beide Antworten, keine Namen in Logs und Fehlerdetails, nur Felder ergänzen.

### Decided

- Das Backend setzt es um (Owner, 2026-12-03). Die UI braucht dann weder Tab-Speicher noch einen Baustein in `patient`; der Plan entfällt an dieser Stelle. Bis zur Umsetzung zeigt `LoadedState` Analyse und gekürzte ID, wenn die Felder fehlen.

### Open

- Open from 2026-12-03 (Namen der geladenen Patienten) resolved: siehe Decided. Offen: Zeitpunkt der Backend-Änderung; ob die Abschnitte 4 und 7 darauf warten.

## 2026-12-03 — Umsetzung

### Discussed

- Umgesetzt nach dem freigegebenen Plan: Regeln für Banner und geänderten Stand (rein, mit Tests), Auswahl (Logik in `usePatientSelection`, Darstellung in `PatientChips`), Laden (`useLoadPatients`, `LoadOutcome`), `LoadedStatePanel`, `useStateBanners`, Seite `FilterPage`, Texte in de, en und fr, Test-IDs, Katalog und Zustandstabelle.
- Die Analysewarnung ist in `temporaryAnalysisWarning.ts` gekapselt; zum Entfernen gehören diese Datei, der Aufruf in `warningBanners.ts`, die Texte `warning.analysis` und ihre Testfälle.
- Der Stand der letzten Antwort des Ladens liegt im API-Cache unter dem geteilten Schlüssel, damit Ausgabe, Banner und die Unterscheidung „eigenes Laden oder anderer Tab“ ohne Props auskommen.
- Nicht im Browser gesehen; geprüft mit Unit- und Integrationstests (alle 2631 grün), `tsc -b` und ESLint ohne Befund.

### Decided

- Siehe Kopf.

### Open

- Techdocs zu „Genetics“ stehen noch aus (`TASK-130`). Name und PIZ im Stand kommen mit der Backend-Änderung; bis dahin zeigt die Anzeige die gekürzte ID.
