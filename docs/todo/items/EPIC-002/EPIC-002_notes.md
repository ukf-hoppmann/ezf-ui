# EPIC-002 — ProcessManager als Plugin

## State

- Goal/Status: Wieder geöffnet für STORY-014 (Form-Feld ohne Einträge) (2026-12-11)
- Next step: NEW-formfeld-aus-formular unter STORY-014 umsetzen (2026-12-11)
- Open:
  - keine
- Decided:
  - Ein Plugin `process-manager` (requires `patient`) mit den Features `processes` und `process-overview`; Engine und Vorlagenauswahl ohne Feature (2026-10-22)
  - Formular-Engine: `FormView` mit Feldtyp-Register, Daten und `setForm` per Props, kennt weder Store noch Backend (2026-10-22)
  - Viewer navigiert über das Gerippe des Prozesses als Baum, kein Stepper (2026-10-22)
  - Datenverlust-Schutz mit `scope: "query"` und `useNavigateUnguarded()` (2026-10-22)
  - Epic wieder geöffnet, weil Prozesse inaktivieren neue Arbeit im ProcessManager ist (2026-12-04)
  - Epic am 2026-12-07 wieder geöffnet, weil die Prozessübersicht inaktive Prozesse behandeln soll (2026-12-07)
  - Epic wieder geöffnet für STORY-014: Form-Feld ohne Einträge (2026-12-11)
- References: Notizen von STORY-013, STORY-014, STORY-015, STORY-032

State confirmed after entry 2026-12-11 — Wieder geöffnet für STORY-014 (e11a71559bac)

## 2026-09-28 — Zuordnung der Formular-Engine

### Discussed

- Die Formular-Engine (Feldtypen, Feldkomponenten, Validierung, rekursive
  Unterformulare) wird heute auch vom ProcessBuilder genutzt, vor allem für
  die Vorschau.
- Alternative war eine eigene fachliche Bibliothek, von der ProcessManager
  und ProcessBuilder abhängen.

### Decided

- Die Feldtypen gehören zum ProcessManager. Andere Plugins bringen eigene
  Felder mit; dass ein anderes Plugin die Feldtypen des ProcessManagers
  erweitert, ist unwahrscheinlich.
- Der ProcessBuilder nutzt die Formular-Engine über die öffentliche API des
  ProcessManagers.

### Open

- Die Formular-Engine gilt als kritisch und wird vor der Umsetzung gesondert
  und genauer geplant (Schnittstelle nach außen, Feldtyp-Register,
  Zusammenspiel mit der Builder-Vorschau).

## 2026-10-02 — Dialog-Demo entfernen

### Discussed

- Die Dialog-Demo (`src/app/dev/DialogDemo.tsx`, aus TASK-014) dient nur dem Projektverantwortlichen, um das Aussehen der Dialoge zu sehen, solange es keine echten Ansichten gibt. Mit STORY-004 wird sie zur Entwicklungsroute `/core/dev/dialogs` (nur im Entwicklungsmodus).

### Open

- Sobald echte Ansichten (z. B. des ProcessManagers) Dialoge zeigen, muss die Demo ganz aus dem Produktionscode heraus: löschen oder, falls sie noch gebraucht wird, abseits des eigentlichen Codes bei den Tests ablegen.

## 2026-10-20 — Vormerkung aus STORY-006: Formular-Bausteine und Anbindung an `patient`

### Discussed

- Die Stammdaten-Maske von `patient` (TASK-050) hat eigene, einfache Felder auf MUI-Basis bekommen, weil die alten Feld-Bausteine (`FlexibleTypeField`, `TextField.tsx`, `DateField.tsx`, `EnumField.tsx`) fest am ProcessManager hängen (`IFormField`, Feld-Erweiterungen aus dem Backend, `validateField`, Unterformulare).

### Open

- Beim Neubau des ProcessManagers bewerten, ob gemeinsame Formular-Bausteine nach `src/shared` wandern, die auch die Felder von `patient` ersetzen (Entscheidung des Projektverantwortlichen vom 2026-10-20, Notizen von TASK-050).
- Der ProcessManager baut auf `patient` auf: Regeln für abhängige Plugins in der Spec von STORY-006 (u. a. `requires: ["patient"]`, `useCurrentPatient()`, keine Kopie im eigenen Store, Wechsel ohne Ereignis, `RequirePatient`, Einträge in `patient.overview`).

## 2026-10-20 — Zusatzparameter der Prozesstabelle (aus TASK-044)

### Discussed

- Die alte Tabelle (`BaseTable`) bekam über `searchPrefix` einen festen Zusatzparameter an die Anfrage, in `ProcessOverviewMainView` als `pid=<process_id>`, damit nur die Zeilen eines Prozesses erscheinen. Dazu gab es Spalten mit `queryType: "id"` und `queryTable` je Feldtyp statt der Patiententabelle.
- Die geteilte Tabelle aus TASK-044 hat noch keinen Nutzer dafür; die Patiententabelle braucht es nicht.

### Decided

- 2026-10-20: TASK-044 lässt die Zusatzparameter für jetzt weg (Migrationsregel 3.2: erst mit dem ersten echten Nutzer). Der Standard-Adapter kennt sie nicht.

### Open

- Wer die Prozessübersicht baut, muss den Standard-Adapter um feste Zusatzparameter (z. B. `pid=<process_id>`) erweitern, soweit das Backend sie weiter so erwartet, und prüfen, ob die Spalten mit `queryType: "id"` über das Überschreiben je Spalte reichen. Vorbild: `src_old/Views/PatientManager/Overview/ProcessOverview/ProcessOverviewMainView.tsx` und `src_old/Views/Basics/BasicElements/BaseTable/Filter/AgGridFilterAdapter.ts`.

## 2026-10-22 — Aufteilung des ProcessManagers in Stories, Formular-Engine und neuer Viewer

### Discussed

- Themenplan: 1. Plugin-Grenze, 2. Story für die Prozessliste, 3. wer die Formulardaten hält (Engine), 4. Reihenfolge; dazu kam der neue Viewer mit Baum-Navigation.
- Inhalt des alten Codes (`src_old/Views/PatientManager/DetailView/ProcessManager`, `Overview/ProcessOverview`): Prozessliste mit Vorlagenauswahl, Formular-Stepper (nur aktive Formulare, `current_step`, Warnung bei ungespeicherten Änderungen, Ja/Nein-Voreinstellung), Feldtypen (Text, Ganzzahl, Kommazahl, Datum, Datum+Zeit, Auswahl, Ja/Nein, Unterformular), Validierung (Pflicht, Regex, eindeutige Werte über Feld-Erweiterungen), Speichern, rekursive Unterformulare (einer/mehrere, Breadcrumb, Kopieren, Beschriftung aus Feldwerten), Prozessübersicht als Tabelle.
- Thema 1 Plugin-Grenze: a) ein Plugin für Erfassung und Übersicht (einfach, nur gemeinsam schaltbar); b) zwei Plugins, `process-overview` requires `process-manager` (einzeln schaltbar, testet die öffentliche API früh); c) ein Plugin mit Einstellung zum Ausblenden der Übersicht (bräuchte Plugin-Settings). Empfehlung war b.
- Thema 2 Prozessliste: a) eigene Story (früh prüfbar, aber ohne Formulare kaum nützlich); b) erster Teil der Formular-Story (fachlich vollständig, aber große Story); c) Liste plus Stepper nur lesend (zieht die Engine nach vorne). Empfehlung war a.
- Thema 3 Engine: a) wie bisher, Felder greifen teils selbst auf Store und Backend zu (Doppelungen bleiben: `updateFieldValue` in Stepper, Unterformular-API und Builder); b) Engine nur Anzeige und Umrechnung, Daten und Schreibziel vom Aufrufer; c) Engine mit eigenem Store-Teil (Builder-Vorschau müsste in den Store des ProcessManagers schreiben). Empfehlung b. Vorschlag des Owners präzisierte b: Daten und `setForm` werden immer übergeben, die Umrechnung einer Eingabe hat einen Standard und kann ersetzt werden. Erste Idee eines Standards als Hook (`useFormValues`) verworfen, weil ein Standard mit Store-Bindung die Engine wieder an den Store hängt.
- Pattern-Begriffe: `FormView` ist eine Facade (einfache Oberfläche vor Register, Validierung, Feldkomponenten); die Wahl der Feldkomponente ist ein Register (Lookup-Tabelle statt `switch`); Konfiguration über Props mit Standards entspricht im Ergebnis einer Factory, ohne eine Komponente zur Laufzeit zu erzeugen (das würde beim Rendern Fokus und Eingabe verlieren).
- Neuer Viewer (Owner): Beim Wählen eines Prozesses kommt sein Gerippe, der ganze Baum aus Formularen und Unterformular-Einträgen nur mit Labels und IDs. Der Baum zeigt, wo man ist, und ein Klick springt; die Daten eines Knotens werden erst dann geladen. `form_value_id` eines Formulars bleibt beim Speichern gleich (nur Feldwerte bekommen neue IDs); der Baum ändert sich nur, wenn ein neues Formular entsteht (erstes Speichern eines Formulars aus der Vorlage oder neues Unterformular). Bei einem neuen Prozess kommt der Baum aus der Vorlage mit leeren Formularen.
- Position halten nach dem Speichern, Optionen: a) Speichern meldet die neue ID (Backend-Änderung); b) Knoten über den Weg wiederfinden (fehleranfällig bei geänderter Reihenfolge); c) feste ID je Eintrag (größte Backend-Änderung). Nach der Klärung, dass Formular-IDs stabil bleiben, Vorschlag: ID beim Anlegen im Frontend vergeben.
- Backend geprüft (`EZF-Backend`, Branch `DynamicRestAPI`, `Plugins/ProcessTracker/sql/`): `persist_process_form.sql` übernimmt eine neue `process_value_id` vom Frontend; eine mitgeschickte `form_value_id` eines Hauptformulars muss schon existieren (sonst Fehler 51006), ohne ID findet das Backend das aktive Hauptformular dieses Typs oder legt es mit eigener ID an, die Antwort enthält keine ID. `persist_recursive_process_form.sql` übernimmt die `form_value_id` eines Unterformulars vom Frontend und legt ein fehlendes übergeordnetes Formular mit an.
- Nebenbefund Backend: Wird ein Prozess mit `isNew` gespeichert, der schon existiert und `current_step` <> 1 hat, legt `persist_process_form.sql` einen Prozess mit `NEWID()` an und sucht danach den alten, was mit Fehler 51005 endet. Das Frontend schickt `isNew` deshalb nur beim ersten Speichern.

### Decided

- 2026-10-22: Ein Plugin `process-manager` mit den Sidebar-Einträgen „Prozesse“ und „Prozessübersicht“ (Thema 1, Option a). Einzeln schaltbare Teile kommen mit den Feature-Schaltern (TASK-062); der Owner klärt die Feature-Steuerung separat.
- 2026-10-22: Die Prozessliste ist Teil der Story „Prozesse erfassen“ (Thema 2, Option b). Wird sie zu groß, wird sie wieder geteilt; natürliche Trennstelle zwischen Engine (Tasks 1–3) und Baum mit Speichern (Tasks 4–7).
- 2026-10-22: Formular-Engine: `FormView` bekommt `form` und `setForm` per Props, der Aufrufer entscheidet über das Schreibziel (Store, Context oder nur vorübergehend). Die Umrechnung einer Eingabe in ein neues Formular hat den Standard `replaceFieldValue` (Wert ersetzen, Regex-Sperre, leer wird `null`); ein Aufrufer kann eine eigene reine Umrechnung `(form, field, value) => form` übergeben, geschrieben wird immer über `setForm`. Varianten, die mehrere brauchen, exportiert die Engine als weitere Funktionen. Feldkomponenten werden über ein Register gewählt. Die Engine kennt weder Store noch Backend; Werte vom Backend (z. B. für eindeutige Felder) reicht der Aufrufer über eine Funktion herein. Gebaut wird nur, was heute gebraucht wird, erweiterbar über Register-Einträge und optionale Props.
- 2026-10-22: Der neue Viewer mit Baum-Navigation wird direkt gebaut, ohne Stepper; ein Stepper kann bei Bedarf nachgezogen werden.
- 2026-10-22: Das Gerippe liefert vorerst eine Funktion mit festem Ergebnistyp (`ProcessTree`), die es aus den bestehenden Endpunkten (Prozess, Formulare, Unterformulare) zusammenbaut; später wird nur ihr Inneres durch den Endpunkt des Backend-Teams ersetzt. Kein Item unter EPIC-005, der Endpunkt steht als Punkt 9 in der Sprint-Liste der offenen Fragen.
- 2026-10-22: IDs neuer Knoten: Prozess und Unterformular bekommen ihre ID beim Anlegen im Frontend und werden nach dem Neuziehen des Baums über sie wiedergefunden; ein neues Hauptformular wird ohne `form_value_id` gespeichert und über seine `form_id` wiedergefunden (pro Prozess ein aktives Hauptformular je Typ). Keine Backend-Änderung nötig.
- 2026-10-22: Stories: STORY-013 „Prozesse erfassen“, STORY-014 „Unterformulare“ (abhängig von STORY-013), STORY-015 „Prozessübersicht“ (braucht aus STORY-013 nur Vorlagenauswahl, Prozessmodell und Feldtypen, frei einschiebbar). Reihenfolge STORY-013 → STORY-014, STORY-015 jederzeit nach den ersten Tasks von STORY-013.

### Open

- Tasks von STORY-013 noch nicht angelegt; geplanter Zuschnitt: 1 Plugin-Gerüst, API, Prozessliste, Vorlagenauswahl, Prozess in der URL; 2 Engine-Kern (Modell, Validierung, `replaceFieldValue`, Test zuerst); 3 `FormView`, Register, Feldkomponenten; 4 Gerippe-Funktion und Baum-Modell (Test zuerst); 5 Baum-Navigation, Knoten laden und anzeigen, Knoten in der URL; 6 Speichern, Validierungsdialog, Warnung bei ungespeicherten Änderungen, neue Knoten und Neuziehen des Baums; 7 eindeutige Werte.
- Tasks von STORY-014: 1 neue Einträge anlegen (einer/mehrere); 2 Kopieren und Beschriftung aus Feldwerten. Wie das Unterformular-Feld im Formular aussieht, wenn der Baum navigiert (bisher Auswahlfeld mit allen Einträgen), wird mit STORY-014 geklärt.
- Gemeinsame Formular-Bausteine in `src/shared`, die auch die Felder von `patient` ersetzen (aus TASK-050): in den Engine-Tasks von STORY-013 bewerten.
- Altlasten aus `src_old` (Migrationsregel 2.2) dem Owner beim Portieren vorlegen: Speichern+Weiter wartet nicht aufs Speichern; „Verwerfen“ bei ungespeicherten Änderungen unklar (Speichern auskommentiert); `setCurForm` zweimal mit gegensätzlichen Flags; `saveChildForm` meldet `true` trotz Backend-Fehler; Entfernen der Feld-Erweiterungen wirkungslos; `updateFieldValue` doppelt; `current_step` ab 1, `form_position` ab 0; `RegExp` im Redux-State; Prozess nicht in der URL; feste englische Texte; Warnung bei ungespeicherten Unterformularen als Alert statt Dialog (Regel 10).

## 2026-10-22 — Tasks von STORY-013 angelegt

### Decided

- 2026-10-22: Tasks unter STORY-013 nach dem Zuschnitt vom selben Tag: TASK-063 Plugin-Gerüst, Prozessliste, Vorlagenauswahl; TASK-064 Engine-Kern (nach keinem); TASK-065 FormView und Register (nach TASK-064); TASK-066 Gerippe und Baum-Modell (nach TASK-063); TASK-067 Baum-Navigation (nach TASK-065 und TASK-066); TASK-068 Speichern und Schutz vor Datenverlust (nach TASK-067); TASK-069 eindeutige Werte (nach TASK-068). TASK-063 und TASK-064 können parallel laufen. STORY-015 kann nach TASK-063 und TASK-064 eingeschoben werden. Die Bewertung gemeinsamer Bausteine in src/shared ist Teil von TASK-065.

## 2026-10-22 — Tasks von STORY-014 und STORY-015 angelegt

### Decided

- 2026-10-22: Unter STORY-014 TASK-070 neue Einträge anlegen (inkl. Klärung des Unterformular-Felds im Formular) und TASK-071 Kopieren und Beschriftung aus Feldwerten (nach TASK-070). Unter STORY-015 TASK-072 Tabelle mit Spalten je Feld und festen Zusatzparametern der geteilten Tabelle, TASK-073 Formulare ausblenden und Patient wählen (nach TASK-072).

### Open

- Noch keine Specs für STORY-013, STORY-014, STORY-015.
- Nicht besprochen: wie Prozess und Knoten in der URL stehen (View- oder Kontext-Parameter, Regel 4.3), Anordnung von Prozessliste, Baum und Formular auf der Seite, Verhalten bei Patientenwechsel mit ungespeicherten Änderungen.

## 2026-10-22 — Offene Punkte geklärt, Specs geschrieben

### Discussed

- Die Punkte URL, Seitenaufteilung und ungespeicherte Änderungen wurden in den Notizen von STORY-013 entschieden.

### Decided

- 2026-10-22: Specs für STORY-013, STORY-014 und STORY-015 geschrieben. Der Core-Schutz vor Datenverlust wird so erweitert, dass eine Seite auch reine Query-Wechsel anhalten lassen kann (Notizen von STORY-013); dafür braucht es einen Task unter EPIC-001 vor TASK-068.

### Open

- Task für die Core-Erweiterung unter EPIC-001 anlegen (Zustimmung des Owners ausstehend).
- Vorschläge in den Specs, die noch nicht besprochen wurden: STORY-015 Vorlage als Ansichts-Parameter `template`, Doppelklick öffnet „Prozesse“ des Patienten; STORY-014 Eintrag nur unter gespeichertem Elternformular (wie `src_old`), Beschriftung aus Feldwerten trotz Gerippe ohne Werte (TASK-071).

## 2026-10-22 — Core-Task für den Datenverlust-Schutz, Korrektur einer Altlast

### Discussed

- Altlast „Warnung bei ungespeicherten Unterformularen als Alert statt Dialog (Regel 10)“ aus dem Eintrag vom 2026-10-22 war falsch: `openAlert` in `src_old` öffnet ebenfalls einen modalen Dialog (`AlertModal` aus `ModalProvider`). Übernommen wird es über die Dialoge des Cores (`modals`), es ist keine Altlast.

### Decided

- 2026-10-22: TASK-074 „Schutz vor Datenverlust auch bei reinen Query-Wechseln“ unter EPIC-001 angelegt (Freigabe des Owners); TASK-068 hängt von TASK-074 ab.

## 2026-10-22 — Vorschläge aus den Specs entschieden

### Decided

- 2026-10-22: Die Vorschläge aus den Specs sind übernommen: Vorlage als `template` in der URL und Doppelklick öffnet „Prozesse“ (Notizen von STORY-015), Eintrag nur unter gespeichertem Elternformular mit Dialog des Cores, Beschriftung von Einträgen vorerst „Label : Datum“ bis das Backend fertige Labels im Gerippe liefert (Notizen von STORY-014).

## 2026-10-22 — Abgleich mit umgesetzten Features und Query-Schutz

### Discussed

- Inzwischen fertig: STORY-003 mit Features (Manifest `features`, `feature` am Beitrag, `useFeature`) und TASK-074/TASK-075 (Query-Schutz, `useNavigateUnguarded`). Die Specs nahmen noch an, die Features kämen erst mit TASK-062 am Ende.

### Decided

- 2026-10-22: TASK-062 wird aufgeteilt: TASK-063 deklariert die Features und bindet „Prozesse“, TASK-072 bindet „Prozessübersicht“, TASK-073 prüft beim Doppelklick `useFeature("processes")`. TASK-062 liegt im Papierkorb.
- 2026-10-22: Das Gerippe trägt je Knoten ein fertiges Anzeige-Label; die Zwischenlösung (TASK-066) bildet es nach der Regel des künftigen Backends (Label : Datum oder gewählte Feldwerte). STORY-014 heißt jetzt „Unterformulare: Einträge anlegen und kopieren“, TASK-071 „Unterformular-Einträge kopieren“ (Notizen von STORY-014).

## 2026-12-04 — Epic wieder geöffnet für „Prozesse inaktivieren“

### Discussed

- Der Owner will im ProcessManager Prozesse inaktivieren und wiederherstellen; das Backend bietet dafür seit kurzem `setProcessValueActiveState`. Die neue Story STORY-032 gehört fachlich zum ProcessManager.
- `EPIC-002` war seit 2026-11-11 bestätigt abgeschlossen (alle Kinder abgeschlossen, Abschlusskriterien erfüllt). Unter einem abgeschlossenen Epic darf keine aktive Story stehen. Alternative war eine eigenständige Story ohne Parent; sie wäre vom Prozessmanager-Bereich getrennt.

### Decided

- 2026-12-04: Das Epic wird wieder geöffnet (Status Open, Resolution entfällt), die Story bleibt darunter (Owner, auf Vorschlag). Grund: neue Arbeit im ProcessManager. Der frühere Abschlussvermerk lautete: „Vom Projektinhaber bestätigt am 2026-11-11: alle Kinder abgeschlossen, Abschlusskriterien erfüllt.“
- Der Kopf dieser Notizen ist auf die Marker des Formats umgestellt; Inhalt unverändert.

## 2026-12-07 — Epic wieder geöffnet für die Prozessübersicht

### Discussed

- Beim Besprechen der Prozessübersicht fiel auf, dass inaktive Prozesse dort ankommen, aber nicht behandelt werden. Der neue Task (Filter, vorgegeben ausgeblendet, sonst ausgegraut) gehört zu STORY-032.

### Decided

- 2026-12-07: STORY-032 und dieses Epic werden wieder geöffnet (Owner). Grund: neue Arbeit im ProcessManager. Der letzte Abschlussvermerk lautete: „Vom Projektinhaber bestätigt am 2026-12-07; alle Kinder sind abgeschlossen.“

## 2026-12-09 — Erneut zur Bestätigung

### Discussed

- STORY-032 ist samt Task zur Prozessübersicht vom Owner bestätigt; damit sind alle Kinder des Epics abgeschlossen.
- Die Abschlusskriterien des Epics waren bei der früheren Vorlage erfüllt (Baum statt Stepper laut Entscheidung vom 2026-10-22); die neue Arbeit erweitert nur Prozessliste und Prozessübersicht.

### Decided

- Epic auf „Awaiting confirmation“ gesetzt; Bestätigung durch den Owner steht aus.

## 2026-12-09 — Abschluss bestätigt

### Discussed

- Der Projektverantwortliche bestätigt den Abschluss.

### Decided

- Status Completed, ins Archiv verschoben (Projektverantwortlicher, 2026-12-09).

### Open

- keine

## 2026-12-11 — Wieder geöffnet für STORY-014

### Discussed

- Form-Felder ohne Einträge fehlen in Formular und Baum (siehe STORY-014, NEW-formfeld-aus-formular).

### Decided

- Epic mit Zustimmung des Owners wieder geöffnet, damit STORY-014 wieder geöffnet und der Task darunter angelegt werden kann.

### Open

- keine
