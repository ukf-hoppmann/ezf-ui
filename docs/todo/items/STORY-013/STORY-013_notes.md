# STORY-013 — Prozesse erfassen: Prozessliste, Formulare im Baum, Speichern

## State

- Prozess und Formular stehen als Ansichts-Parameter `process` und `form` in der URL; `form` = `form_id` bei Hauptformularen, `form_value_id` bei Unterformularen; jeder Wechsel ist ein Verlaufseintrag. Ein neuer, ungespeicherter Prozess steht als `process=new&template=<process_id>` darin, nach dem ersten Speichern ersetzt durch `process=<id>`.
- Seitenaufteilung: Prozesswahl und „Neuer Prozess“ in der Kopfzeile, darunter Baum und Formular (zum Ausprobieren); einzelne Komponenten ohne eigene Auswahl über einen gemeinsamen Hook an der URL. Ohne Prozesse ein Hinweis.
- Validierungsfehler: Felder rot, kurzer Warn-Banner; nach dem Speichern Erfolgs-Banner; Backend-Fehler als Dialog.
- Datenverlust-Schutz mit `scope: "query"`, eigenes Weiternavigieren mit `useNavigateUnguarded()`.
- Gerippe mit fertigen Anzeige-Labels; Feature `processes`, gebunden in TASK-063.
- Auswahlfelder vorerst nativ; ob sie bleiben, entscheidet TASK-076 (blockiert den Abschluss der Story).
- Rückgabeformen des Backends sind nur aus dem Altcode abgeleitet (Swagger beschreibt keine Antworten); weiter ohne Beispielantworten.
- Weitere Entscheidungen zur Aufteilung stehen in den Notizen von EPIC-002.
- Offen: Rückgabeformen mit echten Antworten abgleichen; `param` oder `query` als Parametername; Schreibweise der Parameter von `getFieldExtension` (TASK-069).

State confirmed after entry 2026-10-22 — Rückgabeformen des Backends und Swagger-Abgleich (615c4700e0e6)

## 2026-10-22 — Prozess und Formular in der URL

### Discussed

- Der Core kennt Kontext-Parameter (wandern bei jedem Wechsel mit, z. B. `piz`) und Ansichts-Parameter (gehören der Seite, fallen beim Wechsel weg; Regel 4.3). Gebraucht werden der gewählte Prozess und das gewählte Formular im Baum.
- a) Beides Ansichts-Parameter: nach einem Abstecher in eine andere Ansicht öffnet sich wieder der neueste Prozess; beim Patientenwechsel fallen beide automatisch weg (`selectPatient` verwirft Ansichts-Parameter), Prozess und Patient passen immer zusammen.
- b) Prozess als Kontext-Parameter, Formular als Ansichts-Parameter: der Prozess bleibt beim Abstecher erhalten, aber der Core trägt ihn auch beim Patientenwechsel weiter, der ProcessManager müsste einen fremden Prozess erkennen und verwerfen.
- c) Beides Kontext-Parameter: am bequemsten, das Problem aus b) doppelt.
- Empfehlung a: keine widersprüchliche URL möglich; ein Sprung in einen bestimmten Prozess (z. B. aus der Prozessübersicht) geht trotzdem, weil beide Seiten zum selben Plugin gehören.
- Schlüssel im Parameter `form`: Hauptformulare haben in einem neuen Prozess noch keine `form_value_id`. Vorschlag: `form_id` bei Hauptformularen (pro Prozess eindeutig), `form_value_id` bei Unterformularen; dann ändert sich die URL beim Speichern nie.
- Zurück-Taste: jeder Wechsel von Prozess oder Formular ist ein eigener Verlaufsschritt; bei ungespeicherten Änderungen greift der vorhandene Schutz.

### Decided

- 2026-10-22: Option a. `process` (process_value_id) und `form` sind Ansichts-Parameter der Seite „Prozesse“. `form` trägt bei Hauptformularen die `form_id`, bei Unterformularen die `form_value_id`. Jeder Wechsel von Prozess oder Formular erzeugt einen Verlaufseintrag (push), „Zurück“ führt zum vorherigen. Ohne `process` öffnet sich der neueste Prozess. Betrifft TASK-063 und TASK-067.

## 2026-10-22 — Seitenaufteilung

### Discussed

- Auf der Seite „Prozesse“ brauchen Prozessliste, Baum und Formular Platz; der Core belegt links schon die Sidebar (etwa ein Sechstel), oben die Kopfzeile mit dem Patientenfeld.
- a) Drei Spalten Prozessliste, Baum, Formular: alles sichtbar, aber mit Sidebar vier Spalten, Baum und Formular schmal.
- b) Prozesswahl (Auswahlfeld mit Name und Datum, neueste oben) und „Neuer Prozess“ in der Kopfzeile neben dem Patientenfeld, darunter Baum und Formular: Patient und Prozess als seitenweite Auswahl nebeneinander, Baum und Formular mit vollem Platz; Prozesse aber nicht mehr als Liste sichtbar.
- c) Linke Spalte mit kompakter Prozessliste über dem Baum, rechts das Formular: beides sichtbar, aber viele Prozesse schieben den Baum nach unten.
- Empfehlung b.

### Decided

- 2026-10-22: b wird ausprobiert, ein Wechsel zu c bleibt möglich. Deshalb werden Prozess-Auswahlfeld, „Neuer Prozess“ (Vorlagenauswahl), Prozessliste, Baum und `FormView` als einzelne, wiederverwendbare Komponenten gebaut, die der Owner frei an verschiedene Stellen legen kann. Keine von ihnen hält die Auswahl selbst: Prozess und Formular kommen aus der URL (Ansichts-Parameter `process`, `form`) über einen gemeinsamen Hook, damit jede Anordnung ohne Umbau funktioniert. Feinheiten (Breiten, Einklappen des Baums, Symbole für den Speicherstatus) werden in TASK-067 am Bildschirm geklärt. Betrifft TASK-063 und TASK-067.

## 2026-10-22 — Ungespeicherte Änderungen bei Patienten-, Prozess- und Formularwechsel

### Discussed

- Der Core-Schutz (TASK-054) hält nur Wechsel des Pfads an; reine Query-Wechsel nicht, der Zurück-Knopf innerhalb einer Seite war als Lücke in Kauf genommen.
- Auf der Seite „Prozesse“ ändern alle wichtigen Wechsel nur die Query: Formular (`form`), Prozess (`process`), Patient über das Patientenfeld (`piz`, das Feld gehört `patient` und kennt das Formular nicht), Browser-Zurück. Durch „Zurück = vorheriges Formular“ wird die Lücke zum Normalfall.
- a) Umgehen im Plugin: Patientenfeld sperren, Formularwechsel ersetzen den Verlaufseintrag; ohne Core-Änderung, nimmt aber die Zurück-Entscheidung teilweise zurück.
- b) Core-Schutz erweitern: eine Meldung kann auch reine Query-Wechsel anhalten lassen; deckt alle Fälle an einer Stelle; erster echter Nutzer ist der ProcessManager (Migrationsregel 3.2).
- c) Einzeln verdrahten (eigene Klicks, Haken am Patientenfeld); verteilt, Zurück bleibt offen.
- Empfehlung b. Beobachtung: Die Stammdaten von `patient` haben vermutlich dieselbe Lücke (`selectPatient` verwirft `?edit=`), nicht ausprobiert.

### Decided

- 2026-10-22: Option b. Der Core-Schutz hält auf Wunsch der meldenden Seite auch reine Query-Wechsel an (z. B. `useUnsavedChanges(isDirty, { scope: "query" })`); der ProcessManager meldet ungespeicherte Formulare so. Navigiert er nach einer bestätigten eigenen Rückfrage selbst weiter, nimmt er seine Meldung vorher zurück, damit nicht doppelt gefragt wird. Die Core-Erweiterung muss vor TASK-068 fertig sein.

### Open

- Task für die Core-Erweiterung unter EPIC-001 anlegen (Zustimmung des Owners ausstehend).
- Prüfen, ob `patient` (Stammdaten) die Erweiterung ebenfalls nutzen soll.

## 2026-10-22 — Prüfung der Spec: Features, neuer Prozess, leere Liste, Erfolgsmeldung

### Discussed

- Ungespeicherter neuer Prozess: existiert nur im Frontend; stünde er in der URL, kennt das Backend ihn nach dem Neuladen nicht.
- Patient ohne Prozesse: Anzeige war nicht festgelegt.
- Erfolgsmeldung: Regel 10.3 nennt „Gespeichert“ als Beispiel für einen Banner; `patient` zeigt ihn nach jedem Speichern (`usePatientSave()`), `src_old` hatte nur das Häkchen.

### Decided

- 2026-10-22: Features `processes` (diese Story) und `process-overview` (STORY-015); Engine und Vorlagenauswahl ohne Feature; Bindung in TASK-062 (Notizen dort).
- 2026-10-22: Ein ungespeicherter neuer Prozess steht nicht in der URL; nach dem ersten Speichern wird `process` gesetzt (Ersetzen, kein neuer Verlaufseintrag).
- 2026-10-22: Ohne Prozesse zeigt die Seite „Noch keine Prozesse“; „Neuer Prozess“ bleibt nutzbar.
- 2026-10-22: Nach erfolgreichem Speichern ein kurzer Erfolgs-Banner „Gespeichert“ (Ereignis, 4 s), an einer Stelle für Haupt- und Unterformulare.
- 2026-10-22: Verweis auf die Core-Erweiterung in der Spec durch TASK-074 ersetzt.

## 2026-10-22 — Rückmeldung bei Validierungsfehlern

### Discussed

- Die Spec übernahm aus `src_old` einen Dialog mit der Liste der Feld-Labels. Die Banner-Regeln (Regel 10.1, `interfaces.md` „Banner“) nennen „Bitte prüfen Sie die markierten Felder“ als Banner, weil die Felder ohnehin markiert sind; `patient` macht es so (`PatientForm`: Warn-Banner, 4 s, ein neuer Versuch ersetzt ihn).
- Erwogen: beim Fehlschlag zum ersten fehlerhaften Feld scrollen, falls es außerhalb des sichtbaren Bereichs liegt.

### Decided

- 2026-10-22: Wie in `patient`: Warn-Banner „Bitte prüfen Sie die markierten Felder“ (Ereignis, 4 s), kein Dialog. Wichtig: alle fehlerhaften Felder sind rot markiert und zeigen ihren Fehlertext, auch unberührte. Kein automatisches Scrollen, der Nutzer scrollt selbst. Die Validierung liefert dafür je Feld den Grund statt einer Liste von Labels. Spec, STORY-013, TASK-064 und TASK-068 angepasst.

## 2026-10-22 — Abgleich mit TASK-074 und Anzeige-Label im Gerippe

### Decided

- 2026-10-22: Meldung mit `scope: "query"`; bewusstes Weiternavigieren nach dem Speichern oder einer eigenen Rückfrage über `useNavigateUnguarded()`, wie die Stammdaten von `patient` (TASK-075). Der offene Punkt, ob `patient` den Query-Schutz mitnutzt, ist damit erledigt.
- 2026-10-22: `ProcessTree` trägt je Knoten nur ein fertiges Anzeige-Label, keine Feldwerte. Die Zwischenlösung bildet es wie künftig das Backend: Unterformular-Einträge „Label : Datum“, mit `child_formvalue_label` aus den gewählten Feldwerten (sie lädt die Einträge ohnehin). Kriterium in TASK-066.

### Open

- Wie ein ungespeicherter neuer Prozess in der URL steht: bisher „gar nicht“; Einwand des Owners, dass dann Zurück und Neuladen nicht sauber passen, Vorschlag `process=new` mit Vorlage.

## 2026-10-22 — Ungespeicherter neuer Prozess in der URL

### Discussed

- Der Datenverlust-Schutz hängt nicht an der URL, er fragt bei jedem Adresswechsel, solange etwas ungespeichert ist.
- Ohne Eintrag in der URL (bisher entschieden): Neuladen zeigt den neuesten gespeicherten Prozess statt des neuen; Zurück nach „Neuer Prozess“ überspringt den vorher gewählten Prozess; kein Link möglich; der Hook muss den Prozess an der URL vorbei halten.
- Mit `process=new&template=<process_id>`: Neuladen zeigt wieder einen leeren neuen Prozess derselben Vorlage, Zurück führt zum vorherigen Prozess, Link möglich, der Hook liest alles aus der URL. Eine eigene `process_value_id` in der URL wäre falsch, weil das Backend sie vor dem ersten Speichern nicht kennt.

### Decided

- 2026-10-22: `process=new&template=<process_id>`, „Neuer Prozess“ als eigener Verlaufseintrag; die `process_value_id` erzeugt die Seite bei jedem Laden neu; nach dem ersten Speichern ersetzt `process=<process_value_id>` die URL ohne neuen Verlaufseintrag (`useNavigateUnguarded()`). Ersetzt die frühere Entscheidung „ungespeicherter neuer Prozess steht nicht in der URL“. Spec, TASK-063 und TASK-068 angepasst.

## 2026-10-22 — Rückgabeformen des Backends und Swagger-Abgleich

### Discussed

- Die Swagger-UI des Backends (`/openapi.json`) beschreibt für `getProcessById`, `getFormById`, `getRecursiveFormById` und `getFieldExtension` nur die Abfrage, das Antwortschema ist leer. Die Rückgabeformen sind daher nur aus dem Altcode abgeleitet.
- Abweichungen zwischen Swagger und Altcode/Plugin: Der Parameter heißt in Swagger `query`, die App schickt `param`; `getRecursiveFormById` nennt kein `template`; `getFieldExtension` schreibt `formid`, `fieldid`, `optionnames`, `formvalueid` klein, der Altcode in camelCase. Ohne Anmeldung antwortet das Backend auf beide Parameternamen mit 401, also ungeprüft.
- Echte Beispielantworten (Vorlage und Testpatient) wären die sichere Grundlage für die Test-Fixtures; die Abfragen dafür sind vorbereitet, werden aber vorerst nicht abgerufen.

### Decided

- 2026-10-22: Weiter ohne Beispielantworten (Owner). TASK-066 baut auf den Formen aus dem Altcode; die Annahmen stehen in den Tests und in den Techdocs.

### Open

- Rückgabeformen mit echten Antworten abgleichen, sobald die App gegen das Backend läuft (spätestens im Selenium-Ablauf, STORY-012).
- Klären, ob das Backend `param` oder `query` erwartet (betrifft alle ProcessTracker-Abrufe, auch die Prozessliste aus TASK-063).
- Parameter von `getFieldExtension` (klein oder camelCase) in TASK-069 gegen das Backend prüfen.
