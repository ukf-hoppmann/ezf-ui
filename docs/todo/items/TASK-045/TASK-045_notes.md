# TASK-045 — Neuanlage eines Patienten klären und umsetzen

## 2026-10-20 — Klärung: Themenplan und Stand

### Discussed

- Grundlage: Spec von STORY-006 (Neuanlage nutzt die Maske aus TASK-050, ungespeicherter Patient ist kein aktueller Patient, nach dem Speichern Navigation mit der neuen PIZ, Knopf nur auf Seiten von `patient`, andere Plugins über `usePatientActions()`), Spec und Notizen von TASK-050 (Formular `PatientForm` mit leeren Startwerten wiederverwendbar, Bearbeiten über Ansichts-Parameter `?edit=1`, Rückfrage bei ungespeicherten Änderungen).
- Altcode: Knopf „Neuer Patient“ in der Kopfzeile der Übersicht setzt `curPatient` auf einen leeren Patienten mit `isNew` und öffnet die Stammdaten-Maske rechts neben der Tabelle; die `id` (UUID) erzeugt der Client (`uuid`), gespeichert wird über `persistPatient` mit `is_new: true`; eine schon vorhandene PIZ wird nur beim Einstieg `?newPatient=true` geprüft (dann wird der vorhandene Patient geöffnet), beim normalen Anlegen entscheidet allein das Backend.
- Themenplan: (1) Ort und URL: wo die Neuanlage erscheint, wie sie per URL erreichbar ist, was während der Neuanlage mit dem aktuellen Patienten geschieht. (2) Felder und Daten: Pflichtfelder, Vorbelegung, wer die `id` erzeugt. (3) Schon vorhandene PIZ: Prüfung vor dem Speichern oder nur durch das Backend, was der Nutzer dann sieht. (4) Ablauf: nach dem Speichern, Abbrechen, ungespeicherte Eingaben, Zusammenspiel mit Tabelle und Bearbeiten. (5) Öffnen von außen: Knopf in der Kopfzeile, Aktion in `usePatientActions()` für andere Plugins.

### Open

- Stand 2026-10-20: Thema 1 wird dem Projektverantwortlichen vorgelegt; Themen 2–5 folgen.

## 2026-10-20 — Thema 1: Ort und URL

### Discussed

- 1.1 Ort: (A) rechts neben der Tabelle an der Stelle des Bearbeiten-Formulars wie im Altcode, (B) Dialog über der Seite (verdeckt die Tabelle, anders als das Bearbeiten), (C) eigene Seite bzw. Sidebar-Eintrag. Empfehlung Claude: A.
- 1.2 URL: zuerst vorgeschlagen (A) eigener Ansichts-Parameter `?new=1` neben `?edit=1` oder (B) eigener Pfad `/overview/patients/new` (nur zu 1.1 C passend); Empfehlung A. Vorbelegung über die URL bleibt gestrichen (STORY-011).
- Hinweis des Projektverantwortlichen: In TASK-050 sind schon ein wiederverwendbares Element und ein URL-Parameter entstanden; beides wiederverwenden. Claude: wiederverwendbar sind `PatientForm` (kennt weder Backend noch Seite, leere Startwerte), der Platz neben der Tabelle in `PatientsPage`, `useCoreDataEditing` (Rückfrage bei ungespeicherten Änderungen, Warnung beim Neuladen) und der Ansichts-Parameter `edit`. Neuer Vorschlag für 1.2: (A') derselbe Parameter mit anderem Wert: `?edit=1` = Stammdaten des aktuellen Patienten, `?edit=new` = Neuanlage. Damit sind Bearbeiten und Neuanlage nie gleichzeitig offen, und ein Hook regelt beides. Nachteil: der Name `edit` passt für die Neuanlage nur ungefähr. Empfehlung Claude: A'.
- 1.3 Aktueller Patient während der Neuanlage: (A) der bisher gewählte Patient bleibt gewählt bis zum Speichern, Abbrechen führt zu ihm zurück; (B) die Auswahl wird beim Öffnen gelöscht. Empfehlung Claude: A, Formular mit eigener Überschrift „Neuer Patient“.

### Decided

- 1.3: Option A. Der bisher gewählte Patient bleibt während der Neuanlage gewählt (Kopfzeile, andere Tabs); erst nach dem Speichern wird der neue Patient der aktuelle (Projektverantwortlicher, 2026-10-20).

### Open

- 1.1 und 1.2: Bestätigung des Projektverantwortlichen zu A (Platz neben der Tabelle) und A' (`?edit=new`).
- Stand 2026-10-20: Thema 1 zum Teil entschieden; Themen 2–5 folgen.

## 2026-10-20 — Thema 1: Entscheidung

### Discussed

- Vorgabe des Projektverantwortlichen: nicht nur das Formular, sondern auch Platzierung und Steuerung aus TASK-050 werden wiederverwendet, nichts davon wird neu geschrieben. Claude: wiederverwendet werden `PatientForm`, der Platz neben der Tabelle in `PatientsPage` und `useCoreDataEditing` (Parameter `edit`, Rückfragen, Warnung beim Neuladen); diese werden um die Art „neu“ erweitert, nicht kopiert. Neu sind nur, was es beim Bearbeiten nicht gibt: Speichern mit `is_new: true` und neuer `id`, die Überschrift „Neuer Patient“, der Knopf und die Aktion für andere Plugins.

### Decided

- 1.1: Die Neuanlage erscheint am Platz des Bearbeiten-Formulars rechts neben der Tabelle, mit demselben Formular (leer) und der Überschrift „Neuer Patient“; Platzierung und Steuerung aus TASK-050 werden wiederverwendet (Projektverantwortlicher, 2026-10-20).
- 1.2: Derselbe Ansichts-Parameter mit anderem Wert: `?edit=1` Stammdaten des aktuellen Patienten, `?edit=new` Neuanlage; beide schließen sich damit aus (Projektverantwortlicher, 2026-10-20).

### Open

- Stand 2026-10-20: Thema 1 entschieden; Thema 2 (Felder und Daten) wird vorgelegt, Themen 3–5 folgen.

## 2026-10-20 — Thema 2: Felder und Daten

### Discussed

- 2.1 Regeln: (A) dieselben Pflichtfelder und Prüfungen wie beim Bearbeiten (alle fünf Pflicht, PIZ 8 Ziffern, Geburtsdatum echt und nicht in der Zukunft), (B) lockerer bei der Neuanlage (zwei Regelsätze, angelegte Patienten könnten beim Bearbeiten als fehlerhaft gelten). Empfehlung Claude: A; Geschlecht startet leer statt wie im Altcode mit `u` vorbelegt.
- 2.2 Vorbelegung: (A) keine, (B) Suchtext aus der Kopfzeile übernehmen (Feld müsste geraten werden, neue Funktion). Empfehlung Claude: A, B bei Bedarf später als eigene Task.
- 2.3 `id`: (A) Browser mit `crypto.randomUUID()` (kein neues Paket, nur HTTPS und localhost), (B) Paket `uuid` wie im Altcode (neue Abhängigkeit, Regel 9), (C) Backend erzeugt die `id` (Backend-Änderung, EPIC-005; UI braucht sie nicht zurück, weil nach PIZ navigiert wird). Empfehlung Claude: A.
- Rückfrage des Projektverantwortlichen zu 2.3, wie es im Altcode ist. Claude: `newPatientCore()` in `CorePatientEntities.ts` erzeugt die `id` mit `uuidv4()` aus dem Paket `uuid` (^14.0.1), sobald der Knopf „Neuer Patient“ gedrückt wird; sie geht mit `is_new: true` im `patient_core` an `persistPatient`; nach dem Speichern setzt der Altcode genau dieses Objekt als aktuellen Patienten, verlässt sich also darauf, dass das Backend die `id` des Browsers übernimmt. `uuid` nutzt der Altcode auch in ProcessManager und ProcessBuilder (Formular- und Feld-Kennungen).

### Decided

- 2.1: Option A, dieselben Regeln wie beim Bearbeiten; das Geschlecht startet leer (Projektverantwortlicher, 2026-10-20).
- 2.2: Option A, keine Vorbelegung (Projektverantwortlicher, 2026-10-20).

### Open

- 2.3: Entscheidung zur Erzeugung der `id` nach der Erklärung des Altcodes.
- Stand 2026-10-20: Thema 2 bis auf 2.3 entschieden; Themen 3–5 folgen.

## 2026-10-20 — Thema 2: Entscheidung zur id

### Discussed

- Rückfrage des Projektverantwortlichen, warum `crypto.randomUUID()` statt `uuidv4()`. Claude: gleiches Ergebnis (zufällige UUID Version 4, kryptografisch sicherer Zufall), in allen aktuellen Browsern und in Node eingebaut, keine neue Abhängigkeit (Regel 9), kein zusätzlicher Code im Bundle. Einziger Nachteil: nur in sicherem Kontext (HTTPS, localhost); das Paket `uuid` liefe auch über reines HTTP auf einem anderen Rechner.

### Decided

- 2.3: Option A, der Browser erzeugt die `id` mit `crypto.randomUUID()` wie im Altcode mit `uuidv4()`; das Backend übernimmt sie (Projektverantwortlicher, 2026-10-20).

### Open

- Stand 2026-10-20: Themen 1 und 2 entschieden; Thema 3 (schon vorhandene PIZ) wird vorgelegt, Themen 4–5 folgen.

## 2026-10-20 — Thema 2 geändert und Thema 3: schon vorhandene PIZ

### Discussed

- 3.1 Prüfung: (A) die UI prüft beim Speichern über die exakte PIZ-Suche und bietet „Vorhandenen öffnen“ oder „Zurück zur Eingabe“, (B) nur das Backend prüft wie im Altcode, seine Meldung erscheint im Fehler-Dialog des Bearbeitens, (C) die UI prüft schon beim Tippen (Formular müsste das Backend kennen). Empfehlung Claude: A, dazu ein Punkt unter EPIC-005, ob das Backend doppelte PIZ ablehnt.
- 3.2 Gleiche Prüfung beim Bearbeiten bei geänderter PIZ: (A) ja, (B) nein. Empfehlung Claude: A.
- Nachtrag zu 2.3: Claude nannte als einzigen Nachteil von `crypto.randomUUID()`, dass es nur über HTTPS und auf localhost läuft.

### Decided

- 2.3 geändert: Option B, Paket `uuid` (`v4`) wie im Altcode, damit die Neuanlage auch ohne HTTPS läuft. Die neue Abhängigkeit `uuid` (zur Laufzeit, `dependencies`; Version wie im Altcode ^14, bringt eigene Typen mit, kein `@types/uuid`) ist damit nach Regel 9 freigegeben (Projektverantwortlicher, 2026-10-20). Ersetzt die Entscheidung 2.3 A vom selben Tag.
- 3.1: Option B, nur das Backend prüft eine schon vergebene PIZ; seine Meldung erscheint im Fehler-Dialog wie beim Bearbeiten (Projektverantwortlicher, 2026-10-20).
- 3.2: Das Backend lehnt eine schon vergebene PIZ beim Anlegen und beim Bearbeiten ab; die UI prüft auch beim Bearbeiten nicht selbst. Kein Punkt unter EPIC-005 nötig (Projektverantwortlicher, 2026-10-20).

### Open

- Stand 2026-10-20: Themen 1–3 entschieden; Thema 4 (Ablauf) wird vorgelegt, Thema 5 folgt.

## 2026-10-20 — Thema 4: Ablauf

### Discussed

- 4.1 Nach dem Speichern: (A) Formular schließt wie beim Bearbeiten, neuer Patient gewählt (Kopfzeile, hervorgehobene Zeile), (B) Formular bleibt offen und wechselt auf `?edit=1`. Empfehlung Claude: A.
- 4.2 Abbrechen: schließt das Formular, der bisher gewählte Patient bleibt; Rückfrage bei Eingaben, Warnung des Browsers beim Neuladen oder Schließen (folgt aus der Wiederverwendung).
- 4.3 Zeilenklick während der Neuanlage: (A) wählt den Patienten, die Neuanlage bleibt mit allen Eingaben offen, keine Rückfrage, (B) schließt die Neuanlage nach Rückfrage. Empfehlung Claude: A. Stift einer Zeile: öffnet deren Stammdaten statt der Neuanlage, mit Rückfrage bei Eingaben. „Neuer Patient“ während einer Bearbeitung: wechselt zur leeren Neuanlage, mit Rückfrage bei Änderungen.

### Decided

- 4.1: Option A (Projektverantwortlicher, 2026-10-20).
- 4.2: wie beschrieben bestätigt (Projektverantwortlicher, 2026-10-20).
- 4.3: Option A für den Zeilenklick; Stift und „Neuer Patient“ wie beschrieben (Projektverantwortlicher, 2026-10-20).

### Open

- Stand 2026-10-20: Themen 1–4 entschieden; Thema 5 (Knopf und Öffnen aus anderen Plugins) wird vorgelegt.

## 2026-10-20 — Thema 5: Knopf und Öffnen aus anderen Plugins

### Discussed

- 5.1 Knopf: (A) ganz links in der Kopfzeile der Seite `patients` als umrandeter Knopf mit Personen-Symbol wie im Altcode, (B) rechts neben der Suche. Empfehlung Claude: A.
- 5.2 Andere Plugins: (A) Aktion `openPatientCreation()` in `usePatientActions()` (Sprung zu `patients` mit `?edit=new`), (B) wie A plus Rücksprung zur Ausgangsansicht. Empfehlung Claude: A, B erst mit dem ersten echten Bedarf (Scope `migration`, Regel 3.2).

### Decided

- 5.1: Option A, Knopf „Neuer Patient“ ganz links in der Kopfzeile der Seite `patients` (Projektverantwortlicher, 2026-10-20).
- 5.2: Zurückgestellt. Es gibt den Knopf nur auf der Seite `patients`; eine Aktion für andere Plugins in `usePatientActions()` wird nicht gebaut und bei Bedarf neu geklärt (Projektverantwortlicher, 2026-10-20). Folge: Ziel und Abschlusskriterium 5 der Task nennen die Aktion noch; die Anpassung braucht die Freigabe des Projektverantwortlichen.

### Open

- Anpassung von Ziel und Abschlusskriterium 5 (Aktion in `usePatientActions()` entfällt).
- Stand 2026-10-20: Themen 1–5 entschieden; Spec von TASK-045 liegt zur Freigabe vor.

## 2026-10-21 — Freigabe der Spec, Anpassung von Ziel und Kriterium 5

### Decided

- Die Spec `TASK-045_spec.md` ist vom Projektverantwortlichen freigegeben (2026-10-21).
- Ziel und Abschlusskriterium 5 angepasst: Der Knopf „Neuer Patient“ steht in der Kopfzeile der Seite `patients`; die Aktion in `usePatientActions()` entfällt und wird bei Bedarf neu geklärt (Projektverantwortlicher, 2026-10-21).
- Die Spec von STORY-006 ist ergänzt (Tabelle der Tasks, Verweis auf die Spec von TASK-045).

### Open

- Nächster Schritt: Umsetzungsplan; er braucht die Freigabe des Projektverantwortlichen.

## 2026-10-21 — Umsetzung

### Discussed

- Umgesetzt nach dem freigegebenen Plan in sieben Abschnitten: Abhängigkeit `uuid` (^14), `persistPatient` mit `{ patient, isNew }`, `usePatientSave()` (Speichern samt Fehlerdialogen, geteilt von Bearbeiten und Neuanlage), `useCoreDataEditing()` mit Modus `closed`/`edit`/`new` und `create()`, `NewPatientPanel` (leeres Formular, `id` einmal pro Öffnen), Knopf „Neuer Patient“ ganz links in der Kopfzeile von `patients` und Platz neben der Tabelle für `?edit=new`, Gesamtablauf in `patientStory.test.tsx`, Technische Doku (`interfaces.md`, `architecture.md`).
- Beim Umsetzen stand `modularRefactor` schon weiter als beim Planen: `CurrentPatientField` und `PatientSearchField` waren zu `PatientField` zusammengelegt. Der Knopf steht deshalb links, `PatientField` rechts in der Kopfzeile (statt Knopf, Anzeige, Suche).
- `close()` ohne gewählten Patienten schloss das Formular bisher nicht (nur ein Randfall); jetzt schließt es in beiden Modi.
- Build, Lint und alle Tests (1449) grün. Nicht geprüft: das echte Backend mit `is_new: true` und einer vom Browser erzeugten `id`; Selenium (TASK-053).

### Decided

- Alle Abschlusskriterien sind erfüllt; die Task geht auf „Awaiting confirmation“.

### Open

- Prüfung der Neuanlage gegen das echte Backend (Teil des Selenium-Tests in TASK-053).
- Nach dem Merge ist im Hauptverzeichnis und im Dev-Container `npm ci` nötig (neue Abhängigkeit `uuid`).
