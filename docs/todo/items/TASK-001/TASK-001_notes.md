# TASK-001 — STORY-006 klären und spezifizieren

## 2026-10-02 — Gewählter Patient in der URL (aus TASK-015)

### Discussed

- Im alten Code legen `PatientTable.tsx` und `ProcessOverviewMainView.tsx` den Patienten per `setCurPatient` in den Store und springen dann nach `/Details` ohne PIZ; ein Neuladen verliert den Patienten (Verstoß gegen Regel 4.2). Nur der Weg über `?piz=` überlebt ein Neuladen.

### Open

- Soll der gewählte Patient Teil der URL sein (z. B. Query `?piz=`), damit die Detailansicht ein Neuladen übersteht? Wenn ja: wie der Core ihn aus der URL liest und Plugins ihn setzen. (Seit 2026-10-19 unter Thema C geführt.)

## 2026-10-19 — TASK-041 übernommen

### Decided

- Ziel und Abschlusskriterien von TASK-041 (Abhängigkeitsmodell für Basis-Plugins) gehören jetzt zu dieser Task; TASK-041 ist gelöscht. Auf Wunsch des Projektverantwortlichen.

## 2026-10-19 — Themenplan der Klärung

### Discussed

- TASK-001 (Inhalt des Patienten-Plugins) und TASK-041 (Abhängigkeitsmodell) wurden zusammengelegt, weil sie sich gegenseitig beantworten: Ob eine optionale Abhängigkeit nötig ist, hängt davon ab, ob Ansichten ohne gewählten Patienten laufen; wie andere Plugins den Patienten lesen, ist das Abhängigkeitsmodell. Beide klären das Was und die Regeln, nicht die Umsetzung; die Umsetzung kommt danach als eigene Tasks.
- Die Klärung läuft in sechs Themen, jeweils mit Beispiel, Optionen und Empfehlung:
  - A Umfang — Was ist „der Patient“ und was nicht? Kernfrage: nur aktueller Patient mit Stammdaten, oder auch Suche, Patiententabelle und Kopfzeilen-Elemente?
  - B Abgrenzung — Was gehört ausdrücklich nicht hinein? Kernfrage: Im alten `PatientManagerSlice` stecken neben `curPatient` auch Prozess- und Formularzustände (`curProcess`, `curForm`, `childForms`).
  - C Auswahl und URL — Wie wird ein Patient gewählt und übersteht ein Neuladen? Kernfrage: Liest das Plugin `?piz=` selbst, oder bietet der Core einen allgemeinen Mechanismus?
  - D Schnittstelle für andere Plugins — Welche Hooks und Selektoren gibt es zum Lesen, wer darf den Patienten setzen, wie erfahren andere von einem Wechsel?
  - E Abhängigkeitsmodell — Reicht `requires`, oder braucht es Stufen (Basis- vs. Fach-Plugin) oder eine optionale Abhängigkeit?
  - F Ausfall — Was passiert ohne Patienten-Plugin? Nach Regel 3.4 wäre fast alles inaktiv; was sieht der Nutzer?
- Die offenen Fragen aus den Notizen von STORY-006 (2026-10-09) laufen hier weiter: URL/`?piz=` unter C, Stufen für Basis-Plugins und optionale Abhängigkeit unter E, Ausfall des Patienten-Plugins unter F, Regel 5.3 und Store (Slices mit einem Besitzer, lesend an viele Plugins) unter D/E.
- Regel 5.3 ist bereits so gefasst, dass gemeinsamer Zustand voneinander unabhängiger Plugins in einem gemeinsamen Plugin liegt (auch ohne eigene Oberfläche). Ein Teil der früheren Frage aus TASK-041 ist damit schon beantwortet.

### Decided

- Reihenfolge: zuerst A und B, weil C bis F davon abhängen.

### Open

- Stand (2026-10-20): Alle Themen A–F entschieden; Neuanlage (G) als TASK-045 ausgelagert. Spec von STORY-006 als Entwurf angelegt (mit Regelvorschlag 4.3); offen: Freigabe der Spec, danach Zerlegung der Umsetzung in Tasks.

## 2026-10-19 — Thema A und B: Umfang und Abgrenzung

### Discussed

- Altcode, drei Bausteine rund um den Patienten: (1) aktueller Patient (`curPatient`, `setCurPatient`, `?piz=`), (2) Stammdaten pflegen (`PatientCoreDataView`, `postPatientData`, `isNewPatient`), (3) Patienten finden (`getPatientListWithParameters`, `getPatientView`, `PatientTable`, `SearchPatientField`).
- Optionen: „schlank“ (nur Baustein 1, Suche und Stammdatenpflege als eigene Plugins), „mittel“ (1 und 2), „groß“ (alles). Empfohlen war „schlank“, weil ein Fehler im Basis-Plugin die ganze App lahmlegt. Der Projektverantwortliche hat das abgelehnt.
- Der Einwand zur Ausfallsicherheit war zu streng: Seiten werden nach Regel 3.5 lazy geladen, ein Fehler in Tabelle oder Formular trifft nur diese Seite, nicht das ganze Plugin.
- Begründung des Projektverantwortlichen: Der Patient ist das zentrale Element; in der Datenbank hängt alles am Patienten, Prozesse und Ähnliches verweisen auf ihn. Er liegt nur deshalb nicht im Core, damit eine andere Datenbank mit einer anderen Wurzelstruktur möglich bleibt.
- Abgrenzung im Altcode: Der Slice hält auch `curProcess`, `curForm`, `isFormPersisted`, `childForms`; die API hat Prozess- und Formular-Endpunkte sowie Patientenlisten nach Prozess (`getPatientListByProcess`, `getProcessView`).
- Kopplung im Altcode: `setCurPatient` setzt Prozess und Formulare mit zurück. Das geht im neuen Modell nicht, weil `patient` die Plugins, die darauf aufbauen, nicht kennen darf.

### Decided

- `patient` ist das erste Plugin und enthält alles, was rein den Patienten betrifft: aktueller Patient, Stammdaten, Anlegen und Bearbeiten, Patientensuche (Tabelle und Suchfeld) und die zugehörigen Elemente der Kopfleiste (Neuer Patient, Aktueller Patient / PIZ, Suche).
- Prozesse, Formulare und Listen nach Prozess gehören nicht in `patient`, sondern in Plugins, die darauf aufbauen (abgeleitet aus „alles, was rein den Patienten betrifft“; vom Projektverantwortlichen nicht widersprochen).

### Open

- Wie erfahren abhängige Plugins von einem Patientenwechsel, damit sie ihren Zustand verwerfen? → Thema D.

## 2026-10-19 — Geteilte Tabelle in `src/shared` (→ TASK-044)

### Discussed

- Vorschlag des Projektverantwortlichen: Die Patiententabelle soll von Anfang an eine geteilte Komponente in `src/shared` sein. Zugestimmt: Patientenliste, Prozessübersicht und spätere Listen nutzen dieselbe Komponente; im Altcode ist es schon die gemeinsame `BaseTable`.
- Die alte `BaseTable` bekam das Laden schon übergeben (`fetchRowCountQuery`, `fetchRowsWithParamsQuery`), holte sich aber Feldtypen (`FieldTypes` aus den Prozess-Entitäten), das Backend-Filterformat (`TableFilterJsonBuilder`, `?query=`) und das Theme (`getAgGridTheme` aus dem Redux-Styling) selbst. Nach Regel 1.2 darf `shared` nur Fremdbibliotheken importieren.
- Erwogen für die Übersetzung in das Backend-Filterformat: im Core (Vorschlag Claude), in jedem Plugin (doppelt), in `shared`. Eine Lockerung von Regel 1.2 (`shared` darf Core nutzen) wurde verworfen: Core und `shared` hingen sonst gegenseitig voneinander ab.
- Vorschlag des Projektverantwortlichen: Adapter. Das Backend-Wissen steckt in einem Adapter in `shared`; eine andere Datenbank bekommt einen eigenen Adapter. Davor eine Facade, die den vorgefertigten Standard-Adapter setzt; Nutzer übergeben nur Abweichungen. Damit bleibt ein Datenbankwechsel an einer Stelle, ohne Plugins zu ändern.
- Soll das Backend später zur Laufzeit wählbar sein, kann der Core den Standard über einen React-Context aus `shared` setzen.
- Hinweis zur Umsetzung: Ein Hook, der eine Komponente zurückgibt, baut die Tabelle bei jedem Rendern neu auf. Die Facade wird daher eine Komponente mit Standardwerten oder ein Hook, der nur Einstellungen liefert.

### Decided

- `ag-grid-community` und `ag-grid-react` sind als Laufzeit-Abhängigkeiten freigegeben (Regel 9).
- Tabelle, Standard-Adapter und Facade liegen in `src/shared`; die Tabelle ist neutral, bekommt Spalten und Ladefunktion, das Backend-Wissen liegt im Adapter. Regel 1.2 bleibt unverändert.
- Das Theme kommt aus dem MUI-Theme (`useTheme`) und wird auf die ag-grid-Parameter (`themeMaterial.withParams`) abgebildet.
- Umsetzung als eigene Task TASK-044 unter STORY-006.

### Open

- Form der Facade → in TASK-044.

## 2026-10-19 — Thema C: Auswahl und URL (Vorschlag)

### Discussed

- Altcode: Die Detailansicht liest `?piz=` und lädt den Patienten; die Tabelle setzt ihn nur im Store und springt ohne PIZ. Zweiter Einstieg für externe Programme: `?newPatient=true&firstName=…&lastName=…&piz=…&sex=…&dob=…` öffnet „Neuer Patient“ vorausgefüllt (`PatientOverviewMainView`).
- Der Core baut Pfade über `viewPath()` als `/<owner>/<name>` ohne Query; jeder Wechsel über Tabs oder Sidebar würde `?piz` verlieren.
- C1, Wahrheit: (a) URL ist die Wahrheit, Wählen heißt Navigieren zu `…?piz=…`, der Store ist nur Zwischenspeicher — Zurück, Neuladen und Links funktionieren, Regel 4.2 erfüllt (Empfehlung); (b) Store ist die Wahrheit, URL wird mitgeschrieben — zwei Stellen im Abgleich, daran ist der Altcode gescheitert.
- C2, wer liest und erhält die PIZ: (a) `patient` allein — kann nicht verhindern, dass die Core-Navigation sie verliert; (b) allgemeiner Core-Mechanismus: Plugins melden in ihrer Definition Parameter an, die beim Navigieren erhalten bleiben; der Core trägt sie mit, ohne ihre Bedeutung zu kennen; Lesen, Laden, Setzen bleiben im Plugin (Empfehlung); (c) Patient im Pfad — passt nicht zum Pfadschema Owner/Name aus Regel 4.
- C3: Den Einstieg für externe Programme behalten? Falls ja, gehört er in `patient`.

### Open

- Entscheidung des Projektverantwortlichen zu C1, C2 und C3.

## 2026-10-20 — Thema C: Entscheidungen zu C1 und C3, Befund zu C2

### Discussed

- Wo das heutige Verhalten festgelegt ist: Architekturregel 4.2 sagt nur, dass jede Ansicht per URL erreichbar sein muss. Die Einzelheiten stehen in `docs/techdocs/interfaces.md` (Abschnitt URLs): Der Pfad bestimmt nur die Ansicht, Query-Parameter gehören der Seite, die sie liest; der Core wertet sie nicht aus und nimmt sie bei Umleitungen nicht mit. Entschieden in TASK-015 (STORY-004) mit dem Vermerk, ein Schema für Parameter sei ein eigener Punkt und werde bei Bedarf neu angegangen. Es ist also eine bewusst vertagte Lücke, kein Versehen; `?piz` ist der erste Bedarf.
- Plugins verwalten ihre Pfade nicht selbst: Sie liefern Besitzer-ID und Namen, den Pfad baut immer der Core (`viewPath`); Tabs (`AppFrame`), Sidebar und Umleitungen (`createAppRouter`) bauen Links ohne Query.
- Was C2 b bräuchte: (1) ein Feld in der Plugin-Definition, mit dem ein Plugin Parameter anmeldet, die beim Navigieren erhalten bleiben (z. B. `piz`); (2) Tabs, Sidebar und Umleitungen des Core übernehmen angemeldete Parameter aus der aktuellen Adresse; (3) ein Weg im öffentlichen API des Core, mit dem auch Plugins Links auf andere Ansichten mit diesen Parametern bauen; (4) jeder Parameter hat genau einen Besitzer, doppelt angemeldete Namen werden wie andere Definitionsfehler behandelt; (5) Anpassung von Regel 3.1 (Inhalt der Definition), ggf. Ergänzung von Regel 4, Techdocs (`interfaces.md`, Entscheidungstabelle in `architecture.md`).
- Passung zur Architektur: Der Core kennt nur Namen, nicht die Bedeutung (keine Fachlogik); ein Besitzer je Parameter entspricht Regel 5.1; Anmeldung über die Definition entspricht Regel 3.1. Ein anderes Wurzelobjekt meldet einfach seinen eigenen Parameter an.
- Datenschutz: Mit der PIZ in der Query steht sie im Zugriffslog von Frontend-nginx und Proxy. Das ist in TASK-018 (EPIC-006) bereits als offene Frage mit dem Team erfasst.
- C3: Vorausgefüllte Neuanlage per Link ist Gegenstand von STORY-011 (Einstiegs-URLs für andere Tools: `/core/link/<owner-id>/<name>`, Daten im Fragment).

### Decided

- C1: Die URL ist die Wahrheit für den aktuellen Patienten (`?piz=`); Wählen heißt Navigieren, der Store ist nur Zwischenspeicher.
- C3: Der alte Einstieg `?newPatient=true&…` entfällt vorerst; er kann bei Bedarf über STORY-011 nachgeholt werden.

### Open

- C2: Soll der Core angemeldete Parameter beim Navigieren mitnehmen (Variante b), und soll das als Architekturregel festgehalten werden?

## 2026-10-20 — Thema C2: Rückfragen zu Mitnehmen, gestaffelten Plugins und `extends`

### Discussed

- Frage: Wird der Patient bei jedem Ansichtswechsel neu geladen? Antwort: Nein. `patient` lädt die Stammdaten über seine API (RTK Query) mit der PIZ als Schlüssel; bei gleicher PIZ kommt der Cache zum Zug, geladen wird nur bei neuer PIZ oder beim Neuladen der Seite.
- Missverständnis geklärt: Bei Variante b reicht kein Plugin die URL weiter. Der Core nimmt `piz` beim Navigieren mit; nur `patient` liest sie. Andere Plugins (z. B. ProcessManager) fragen den Patienten über die öffentliche API von `patient` ab (z. B. `useCurrentPatient()`), sie sehen die URL nie.
- Frage: Laufen gestaffelte Plugins als `patient/processmanager?piz=1234`? Antwort: Heute gibt es zwei Formen. Eigener Tab: `/process-manager/<name>?piz=1234`. Eintrag in der Sidebar eines Tabs von `patient` (Host-Mechanismus aus STORY-004): `/patient/<tab>/process-manager/<name>?piz=1234` — das kommt der Vorstellung `patient/processmanager` nahe und ist schon gebaut.
- Idee des Projektverantwortlichen: ein `extends`-Block, der festlegt, welche Elemente ein Plugin von einem anderen erbt. Bewertung Claude: Was „erben“ leisten soll, deckt das heutige Modell durch Zusammensetzen ab: Daten über die öffentliche API (Regel 1.2, 5.3), Erweitern der Oberfläche über Slots, die `patient` anbietet (Regel 4.1, z. B. Spalten der Patiententabelle, Aktionen in der Kopfleiste, Einträge in der Sidebar eines Patienten-Tabs), Ausfall über `requires` (Regel 3.4). Echte Vererbung bindet enger (Änderung im Basis-Plugin wirkt ungefragt auf alle Erben), wird bei mehreren Basen mehrdeutig und verschleiert, woher etwas kommt. Empfehlung: kein `extends`; stattdessen klar festlegen, welche Slots und Hooks `patient` anbietet (Thema D).
- Datenschutz: Den Teil hinter `?` aus dem Zugriffslog zu lassen geht grundsätzlich, über ein eigenes nginx-Log-Format mit `$uri` statt `$request` (schon in TASK-018 als Möglichkeit erfasst). Innerhalb der App wechselt der Router die Ansicht ohne Anfrage an nginx; die PIZ erreicht nginx nur beim ersten Laden, beim Neuladen und über Links. Die Entscheidung bleibt bei TASK-018.
- C3: Fehlende Informationen (Plugin `patient` statt Core als Besitzer, Bezug zu C1, alter Einstieg entfällt) sind in den Notizen von STORY-011 nachgetragen; hier wird C3 nicht weiter verfolgt.

### Open

- C2: Variante b bestätigen, mit oder ohne eigene Architekturregel.
- Wird die Empfehlung „kein `extends`, Zusammensetzen über API und Slots“ übernommen?

## 2026-10-20 — Thema C2: Direkte URLs und Parameter mehrerer Plugins

### Discussed

- Der Projektverantwortliche hat Variante b und die Empfehlung „kein `extends`“ mit „klingt soweit gut“ angenommen.
- Frage: Lässt sich ein Patient direkt über die URL laden, und ist das dann schon STORY-011? Antwort: Ja, jede Ansicht mit `?piz=` öffnet den Patienten, auch als Lesezeichen oder Link. STORY-011 ist damit nicht erledigt: Innere Adressen sind kein stabiler Vertrag (benennt ein Plugin eine Ansicht um oder hängt sie in eine andere Sidebar, brechen Links fremder Tools); STORY-011 bietet feste Einstiege, prüft Parameter und trägt Daten zum Vorausfüllen im Fragment. Für Links innerhalb der App und Lesezeichen genügen die direkten Adressen.
- Frage: Wird `/processes?piz=12345` an `patient` weitergeleitet? Antwort: Es wird nichts weitergeleitet. Alle Plugins sehen dieselbe Adresse; `patient` liest `piz`, der ProcessManager liest seinen eigenen Parameter, z. B. `formId`. Beides läuft auf derselben Seite nebeneinander. (Die Adresse lautet nach dem Pfadschema z. B. `/process-manager/processes?piz=12345&formId=1233`.)
- Zwei Arten von Parametern: Kontext-Parameter (z. B. `piz`), die der Besitzer anmeldet und die der Core beim Navigieren mitnimmt; Ansichts-Parameter (z. B. `formId`), die nur der Seite gehören und beim Wechsel der Ansicht wegfallen, wie es `interfaces.md` heute schon festlegt.
- Bei `piz` und `formId` zusammen: Der ProcessManager wartet auf den Patienten von `patient` und lädt die Form selbst; er muss prüfen, ob die Form zu diesem Patienten gehört, sonst eine Meldung zeigen.

### Decided

- C2: Variante b. Plugins melden Kontext-Parameter an, der Core nimmt sie beim Navigieren mit, ohne ihre Bedeutung zu kennen. Ansichts-Parameter bleiben Sache der Seite.
- Kein `extends`: Plugins setzen sich über `requires`, öffentliche API und Slots zusammen; welche Hooks und Slots `patient` anbietet, legt Thema D fest.

### Open

- Wird C2 zusätzlich als eigene Architekturregel festgehalten, oder genügen die Ergänzung von Regel 3.1 und die Techdocs?
- Was zeigt eine Ansicht von ProcessManager ohne `piz` oder mit unbekannter PIZ? → Themen E und F.

## 2026-10-20 — Thema C2: eigene Architekturregel

### Decided

- Kontext- und Ansichts-Parameter werden als eigene Architekturregel festgehalten (Vorgabe des Projektverantwortlichen). Der Wortlaut wird in der Spec von STORY-006 vorgeschlagen und vor der Umsetzung freigegeben; geändert wird `architecture.md` mit der Umsetzung.

## 2026-10-20 — Thema D: Schnittstelle von `patient` für andere Plugins (Vorschlag, Teil 1: Lesen, Setzen, Wechsel)

### Discussed

- Altcode: Den Patienten setzen sieben Stellen per `setCurPatient` (Patiententabelle, Suchfeld, Stammdaten, Kopfleiste „Neuer Patient“, Prozessübersicht, Detailansicht über `?piz`, Einstieg `?newPatient`). Andere Bereiche lesen vor allem `curPatient.id` (interne ID für Backend-Aufrufe, z. B. `pid=`, `patientId`), außerdem Name und PIZ (`primary_hospital_id`) für die Anzeige.
- Befund: `useGetPatientById` (`src_old/General/Queries/FetchPatient.ts`) sucht die PIZ mit „contains“ und nimmt den ersten Treffer; `?piz=123` kann so einen Patienten mit PIZ 41234 öffnen. Neu muss die Suche exakt sein; mehrere Treffer sind ein Fehler.
- In der URL steht die PIZ (für Menschen und andere Tools verständlich), Backend-Aufrufe brauchen die interne `id`; `patient` löst die PIZ auf und liefert beides.
- D1 Lesen: ein Hook `useCurrentPatient()` mit Zustand `none` (keine PIZ), `loading`, `found` (mit Patient), `notFound`, `error`; der Typ des Patienten wird von `patient` exportiert. Ein Zustand statt nur „Patient oder nichts“, damit Ansichten (Themen E/F) sauber unterscheiden können. Alternative: mehrere kleine Hooks (nur ID, nur Name) — nicht empfohlen, ein Hook genügt.
- D2 Setzen: (a) nur `patient` setzt, andere verlinken auf Ansichten von `patient`; (b) `patient` bietet `useSelectPatient()` (wechselt den Patienten in der aktuellen Ansicht) und eine Funktion für Links mit Patient; intern ist Setzen immer Navigieren, niemand schreibt `?piz` von Hand. Empfehlung (b), weil z. B. die Prozessübersicht per Klick einen Patienten wählt.
- Neuanlage: Ein noch nicht gespeicherter Patient ist kein aktueller Patient, sondern eine eigene Ansicht von `patient` ohne `piz`; nach dem Speichern wird mit der neuen PIZ navigiert. `isNewPatient` als globaler Zustand entfällt.
- D3 Wechsel: kein Ereignis. Andere Plugins hängen ihre Daten an `useCurrentPatient()`: Abfragen mit der Patienten-ID laden bei einem Wechsel von selbst neu; eigener Zustand, der zu einem Patienten gehört, wird mit dessen ID verknüpft oder über `key` an der Seite verworfen. Steht auch die Auswahl im ProcessManager als Ansichts-Parameter (`formId`) in der URL, braucht er dafür keinen globalen Zustand.

### Open

- Entscheidung zu D1–D3.
- D4: Welche Slots bietet `patient` an (z. B. Spalten der Tabelle, Aktionen in der Kopfleiste, Sidebar eines Patienten-Tabs)? Nächster Schritt.

## 2026-10-20 — Thema D1–D3: Entscheidungen

### Discussed

- Korrektur zum „Befund“ PIZ-Suche: Das Suchfeld (`SearchPatientField`) sucht absichtlich mit Teiltreffern in PIZ, Vor- und Nachname und zeigt eine Liste zur Auswahl; das ist gewollt und kein Fehler. Gemeint war `useGetPatientById` (`FetchPatient.ts`), das beim Öffnen über `?piz=` dieselbe Teiltreffer-Suche nutzt und ohne Auswahl den ersten Treffer nimmt. Für das Öffnen über die URL braucht `patient` eine exakte Suche nach der PIZ; Suchfeld und URL-Öffnen werden getrennt behandelt.
- D2 Bündel: Der Projektverantwortliche schlägt vor, nicht jede Funktion einzeln über `index.ts` freizugeben, sondern sinnvolle Bündel, angelehnt an `useProcessBuilderContext` (ein Hook liefert Zustand und Funktionen als Objekt; nur Ideengeber). Einschätzung Claude: Bündel ja, aber nach Zweck getrennt in zwei Hooks — `useCurrentPatient()` (Zustand) und z. B. `usePatientActions()` (Wählen, Link bauen, Patient abwählen, Neuanlage öffnen; Funktionen bleiben über Renderings gleich). Grund: Ein Bündel aus Zustand und Funktionen rendert jeden Nutzer bei jeder Änderung neu, auch wenn er nur eine Funktion braucht (im ProcessBuilderContext wird das Objekt bei jedem Rendern neu gebaut). Außerdem kein React-Provider wie beim ProcessBuilder: Der Zustand kommt aus URL und Store, die Hooks funktionieren damit überall, ohne dass der Core die Seiten anderer Plugins in einen Provider von `patient` einwickeln muss.
- D3: Andere Plugins bekommen den Patienten als Zustand aus `patient` (über `useCurrentPatient()`); ändert er sich, sehen alle Nutzer sofort den neuen Stand. Das entspricht dem Vorschlag. Ergänzung: Andere Plugins kopieren den Patienten nicht in ihren eigenen Store, sonst veraltet die Kopie.

### Decided

- D1: Ein Hook `useCurrentPatient()` mit den Zuständen `none`, `loading`, `found`, `notFound`, `error`.
- D2: Variante b, `patient` gibt Wählen und Links über seine öffentliche API (`index.ts`) frei, gebündelt nach Zweck statt Funktion für Funktion; die genaue Bündelung (Vorschlag: Zustand und Aktionen getrennt) ist noch zu bestätigen.
- D3: Andere Plugins lesen den Patienten als Zustand aus `patient` und reagieren so direkt auf einen Wechsel; kein eigenes Ereignis, keine Kopie im eigenen Store.

### Open

- D2: Bündelung in zwei Hooks (Zustand, Aktionen) bestätigen.
- D4: Slots von `patient`.

## 2026-10-20 — Thema D2/D3: Bündel und Ort der Regel „keine Kopie“

### Discussed

- Die Regel, dass andere Plugins den Patienten nicht in ihren eigenen Store kopieren, braucht keine neue Architekturregel: Regel 5.1 legt schon fest, dass jeder Zustand genau einen Besitzer hat und andere nur dessen öffentliche Selektoren und Hooks nutzen. Sie wird hier und später in der Spec als Folge von 5.1 für `patient` festgehalten.

### Decided

- D2: Zwei Bündel einplanen, `useCurrentPatient()` (Zustand) und `usePatientActions()` (Aktionen); kann bei Bedarf geändert werden.
- D3: Regel „keine Kopie des Patienten im eigenen Store“ nur in Notizen und Spec, keine Änderung der Architekturregeln.
- Spec wird erst später geschrieben; bis dahin nur Notizen (Vorgabe des Projektverantwortlichen).

## 2026-10-20 — Thema D4: Oberfläche von `patient` für andere Plugins (Vorschlag)

### Discussed

- Core-Mechanismen heute: Tabs (`core.main`), Sidebar eines Tabs (`<Besitzer>.<Name>`, Einträge von Plugins mit `requires`), Kopfzeile, die die angezeigte Seite selbst über `usePageHeader` füllt.
- Unterschied: Ein Slot ist eine Stelle in der Oberfläche von `patient`, in die andere etwas einhängen. Eine exportierte Komponente ist ein Baustein von `patient`, den andere in ihre eigene Oberfläche setzen.
- D4a Übersicht: Im Altcode hat der Tab „Overview“ die Sidebar „Patienten“ und „Prozesse“. Vorschlag: `patient` besitzt einen Tab mit Sidebar (z. B. `overview`), trägt selbst „Patienten“ ein; der ProcessManager hängt „Prozesse“ ein (`/patient/overview/process-manager/processes`). Alternative: ein neutraler Tab des Core, in den beide einhängen; nicht empfohlen, weil die Übersicht fachlich am Patienten hängt und ein anderes Wurzelobjekt seine eigene Übersicht mitbringt.
- D4b Kopfzeile: Im Altcode stehen „Neuer Patient“, „Aktueller Patient / PIZ“ und die Suche auf Overview und Details. Weil jede Seite ihre Kopfzeile selbst füllt, exportiert `patient` diese Leiste als Komponente (z. B. `PatientHeader`), die auch Seiten anderer Plugins in `usePageHeader` setzen.
- D4c Eigene Slots von `patient` (z. B. weitere Spalten der Patiententabelle, Aktionen in der Kopfleiste, Abschnitte der Stammdaten): Vorschlag, erst anlegen, wenn ein Plugin sie wirklich braucht, wie bei den Menü-Beiträgen von Plugins im Core.

### Open

- Entscheidung zu D4a–c.

## 2026-10-20 — Thema D4: Übersicht entschieden, Rückfragen zu Kopfleiste und Slots

### Discussed

- D4b, Wunsch des Projektverantwortlichen: „Aktueller Patient“ und „Patientensuche“ werden exportiert. Frage: über einen Hook, der sie kombiniert, oder einzeln; ganze Kopfzeile oder nur die zwei Komponenten?
- Antwort Claude: Komponenten werden direkt als React-Komponenten über `index.ts` exportiert, nicht über einen Hook (ein Hook, der Komponenten erzeugt, baut sie bei jedem Rendern neu auf). Vorschlag: die zwei Komponenten einzeln (`CurrentPatientField`, `PatientSearchField`), damit jede Seite ihre Kopfzeile selbst zusammenstellt und eigene Elemente daneben setzt; „Neuer Patient“ bleibt auf den Seiten von `patient`. Eine fertige Kombination ist bei Bedarf leicht nachzuziehen. Nutzer führen `patient` in `requires` (Regel 1.2).
- D4c erklärt: Ein Slot ist eine Steckdose in der Oberfläche von `patient`. Beispiel: Der ProcessManager möchte in der Patiententabelle eine Spalte „offene Prozesse“ zeigen. `patient` kennt den ProcessManager nicht (Abhängigkeit zeigt nur zu `patient`), also müsste `patient` eine Stelle `patient.table-columns` anbieten, in die der ProcessManager eine Spalte einhängt. Der Altcode hat solche Erweiterungen nicht; daher Empfehlung, Slots erst bei echtem Bedarf anzulegen.

### Decided

- D4a: `patient` besitzt einen Tab mit Sidebar (Übersicht) und trägt selbst „Patienten“ ein; andere Plugins (z. B. ProcessManager mit „Prozesse“) hängen sich ein.
- D4b (teilweise): „Aktueller Patient“ und „Patientensuche“ werden als Komponenten exportiert.

### Open

- D4b: einzeln exportieren und „Neuer Patient“ nur bei `patient` lassen?
- D4c: Slots erst bei Bedarf?

## 2026-10-20 — Thema D4: Entscheidungen

### Decided

- D4b: `CurrentPatientField` und `PatientSearchField` werden einzeln als Komponenten über `index.ts` exportiert (nicht über einen Hook); jede Seite stellt ihre Kopfzeile selbst zusammen. „Neuer Patient“ bleibt auf den Seiten von `patient`; andere können die Neuanlage über `usePatientActions()` öffnen.
- D4c: `patient` legt eigene Slots erst an, wenn ein Plugin sie wirklich braucht.

## 2026-10-20 — Thema E: Abhängigkeitsmodell (Vorschlag)

### Discussed

- Stand der Registry: `requires` wird in topologischer Reihenfolge aufgelöst; Zyklen (`requires-cycle`), unbekannte Einträge (`requires-unknown`), ausgefallene (`requires-failed`) und abgeschaltete (`requires-disabled`) benötigte Plugins werden erkannt und das abhängige Plugin inaktiv gesetzt.
- E1 Stufen: Die Sorge war, dass ein Basis-Plugin von einem Fach-Plugin abhängt. Ein Rückbezug `patient` → ProcessManager ist schon ausgeschlossen, weil der ProcessManager `patient` braucht und die Registry den Zyklus ablehnt. Eine Stufe würde nur zusätzlich verbieten, dass `patient` ein Plugin braucht, das selbst nicht auf `patient` aufbaut. Optionen: (a) keine Stufen, `requires` reicht (Empfehlung: kein neues Konzept, kein konkreter Fall); (b) ein Feld im Manifest (z. B. `tier: base`) mit Prüfung in der Registry.
- Klarstellung zu Regel 1.2: Jedes Plugin führt in `requires`, was es direkt nutzt. Nutzt ein Plugin X den ProcessManager und den Patienten, steht beides in seinem `requires`, auch wenn der ProcessManager `patient` schon braucht.
- E2 Optionale Abhängigkeit: zu unterscheiden sind „kein Patient gewählt“ (abgedeckt durch Zustand `none` aus D1, z. B. Prozessübersicht ohne Patient) und „Plugin `patient` gar nicht aktiv“. Für Letzteres wäre eine optionale Abhängigkeit nötig: Import nur, wenn aktiv, also dynamisch, Prüfung in Registry und ESLint-Regel. Der ProcessBuilder (Vorlagen bauen) braucht keinen Patienten und führt `patient` gar nicht in `requires`. Empfehlung: keine optionale Abhängigkeit, solange es keinen konkreten Fall gibt.
- E3 Regel 5.3 und Store: Durch C und D erledigt. `patient` besitzt Zustand und API, andere lesen über die Hooks; Regel 5.3 passt in ihrer heutigen Fassung.

### Open

- Entscheidung zu E1 und E2.

## 2026-10-20 — Thema E: Entscheidungen

### Decided

- E1: Keine Stufen; `requires` mit der Zyklenprüfung der Registry reicht.
- E2: Keine optionale Abhängigkeit, solange es keinen konkreten Fall gibt; „kein Patient gewählt“ deckt der Zustand `none` ab.
- E3: Regel 5.3 bleibt in ihrer heutigen Fassung.
- Einzige Änderung an den Architekturregeln aus STORY-006: die neue Regel für Kontext- und Ansichts-Parameter (C2).

## 2026-10-20 — Rückfrage: Daten von `patient` aus anderen Plugins invalidieren

### Discussed

- Frage: Können andere Plugins Daten von `patient` invalidieren oder neu laden lassen, und trägt die Architektur das ohne großen Umbau?
- Antwort: Ja, ohne Umbau. Jeder Besitzer hat seine eigene API mit eigenem Cache (`<ID>.api`, `createPluginApi` mit `tagTypes`). Tags wirken nur im eigenen Cache: Eine Mutation des ProcessManagers kann in ihrem `invalidatesTags` keine Tags von `patient` nennen (Folge der Entscheidung aus TASK-036/TASK-038, getrennte Caches je Besitzer).
- Weg: `patient` bietet das Invalidieren als Aktion in seiner öffentlichen API an, z. B. `refreshPatient()` in `usePatientActions()` für Komponenten und eine einfache Redux-Aktion (z. B. `invalidatePatient(id)`) für Stellen außerhalb von React, etwa nach einer erfolgreichen Mutation im ProcessManager. Intern ruft sie `invalidateTags` der eigenen API auf. Das ist nach Regel 5.1 erlaubt (andere nutzen die öffentlichen Aktionen des Besitzers) und hält fest, welche Daten von außen neu geladen werden dürfen.
- Kosten: Das Invalidieren über Plugin-Grenzen ist ein ausdrücklicher Aufruf statt eines Tags in der Mutation; dafür bleibt sichtbar, wer wessen Daten neu laden lässt.

### Open

- Wird erst gebaut, wenn ein Plugin es braucht; für die Spec als vorgesehene Erweiterung von `usePatientActions()` vormerken?

## 2026-10-20 — Invalidieren: Entscheidung

### Decided

- Das Invalidieren von Daten von `patient` aus anderen Plugins wird als vorgesehene Erweiterung von `usePatientActions()` (plus Redux-Aktion für Stellen außerhalb von React) in der Spec vorgemerkt und erst bei Bedarf gebaut.

## 2026-10-20 — Thema F: Ausfall (Vorschlag)

### Discussed

- Heutiges Verhalten des Core (STORY-001, STORY-004): Ist `patient` abgeschaltet, sind alle Plugins, die es brauchen, `requires-disabled`; ihre Tabs und Einträge fehlen ohne Meldung (Abschalten ist kein Fehler). Direkte Links auf ihre Ansichten zeigen „Diese Ansicht ist derzeit nicht verfügbar.“ Unabhängige Plugins (z. B. ProcessBuilder) laufen weiter.
- Fällt `patient` beim Start aus, zeigt `PluginErrorNotice` einmal einen Hinweis und nennt dabei schon die dadurch fehlenden Plugins („patient (dadurch nicht verfügbar: …)“). Ist die Startansicht nicht verfügbar, führt `/` zum ersten Tab; gibt es keinen, steht „Es sind keine Ansichten verfügbar.“
- Stürzt eine Seite von `patient` ab, fängt die Boundary je Plugin-Seite (STORY-004) das auf; nur diese Seite ist betroffen.
- F1 Abgeschaltet und F2 beim Start ausgefallen: Vorschlag, das bestehende Verhalten des Core unverändert zu nutzen; nichts Neues für STORY-006. Randnotiz: Der Hinweis nennt Plugin-IDs statt lesbarer Namen; das wäre ein allgemeines Thema des Core, nicht dieser Story.
- F3 Patient lässt sich zur Laufzeit nicht laden (Zustände `none`, `notFound`, `error` aus D1): Jedes Plugin müsste sonst selbst Meldungen für diese Fälle bauen. Vorschlag: `patient` exportiert eine kleine Komponente (z. B. `RequirePatient`), die ihren Inhalt nur bei `found` zeigt und sonst eine einheitliche Meldung („Kein Patient gewählt“ mit Hinweis auf die Suche, „Patient nicht gefunden“, „Patient konnte nicht geladen werden“). Seiten, die auch ohne Patient sinnvoll sind (z. B. Prozessübersicht über alle), nutzen sie nicht.

### Open

- Entscheidung zu F1/F2 (bestehendes Verhalten) und F3 (`RequirePatient`).

## 2026-10-20 — Thema F: Entscheidungen

### Discussed

- F3 noch einmal am Beispiel erklärt: Die Seite „Prozesse des Patienten“ kann ohne Patient, mit unbekannter PIZ oder bei Backend-Fehler aufgerufen werden; ohne gemeinsame Hilfe baut jede Seite eigene, uneinheitliche Meldungen. `RequirePatient` ist ein „Türsteher“ um den Inhalt: lässt bei gefundenem Patienten durch, zeigt sonst eine einheitliche Meldung.

### Decided

- F1/F2: Abschalten und Ausfall beim Start nutzen das bestehende Verhalten des Core; für STORY-006 nichts Neues.
- F3: `patient` exportiert `RequirePatient`, das den Inhalt nur bei `found` zeigt und für `none`, `notFound` und `error` einheitliche Meldungen anzeigt; Seiten, die ohne Patient sinnvoll sind, nutzen es nicht.
- F4: Abstürze einer Seite fängt die Boundary je Plugin-Seite (STORY-004) ab.

### Open

- Randnotiz für den Core (nicht STORY-006): `PluginErrorNotice` nennt Plugin-IDs statt lesbarer Namen.

## 2026-10-20 — Spec-Entwurf geschrieben

### Discussed

- Reihenfolge der offenen Punkte: zuerst die Spec mit dem Regelvorschlag als Abschnitt, dann Freigabe von Spec und Regel zusammen, danach die Zerlegung in Umsetzungs-Tasks (Vorschlag Claude, vom Projektverantwortlichen angenommen).
- Spec `STORY-006_spec.md` als Entwurf angelegt: fasst A–F zusammen, enthält den Regelvorschlag 4.3 (Kontext- und Ansichts-Parameter) samt Ergänzung von 3.1 und die Altlasten für den Scope `migration`. Punkte, die erst beim Schreiben festgelegt wurden, stehen in der Spec unter „Neu in der Spec, bitte prüfen“ (Namen `overview`/`patients`, kein eigenes Store-Fach, Neuanlage als Ansichts-Parameter, exakte PIZ-Suche ggf. mit Backend-Änderung, Stammdaten-Maske ohne Bausteine des ProcessManagers).

### Open

- Prüfung und Freigabe der Spec und des Regelvorschlags durch den Projektverantwortlichen.
- Danach Zerlegung der Umsetzung in Tasks unter STORY-006.

## 2026-10-20 — Rückfragen zum Spec-Entwurf

### Discussed

- Die Neuanlage wurde noch nicht besprochen; in D2 stand nur nebenbei, dass ein ungespeicherter Patient kein aktueller Patient ist. Punkt 3 unter „Neu in der Spec“ ist damit offen und wird als eigenes Thema G besprochen.
- Rückfrage zu „Anmelden“ und „ein Besitzer je Name“ bei Kontext-Parametern; erneut erklärt (Anmelden heißt hier: das Plugin erklärt in seiner Definition, welcher Parameter ihm gehört und mitwandern soll; nichts mit der Anmeldung des Nutzers).
- Rückfrage zur ag-grid-Tabelle: Sie wurde in dieser Klärung besprochen (2026-10-19, Adapter und Facade) und ist als TASK-044 unter STORY-006 ausgelagert; ihre Festlegungen stehen in Ziel und Abschlusskriterien von TASK-044, die Spec von STORY-006 verweist nur darauf.

### Open

- Thema G: Neuanlage eines Patienten.
- Bestätigung von Anmelden und „ein Besitzer je Name“ für Kontext-Parameter.
- Soll die Spec von STORY-006 die Festlegungen zur Tabelle kurz zusammenfassen?

## 2026-10-20 — Rückfragen zum Spec-Entwurf: Entscheidungen

### Decided

- Kontext-Parameter: Erklären in der Plugin-Definition und ein Besitzer je Name, ein doppelter Name ist ein Fehler der Definition; keine Präfixe mit der Plugin-ID.
- Tabelle: bleibt in TASK-044 ausgelagert; die Spec von STORY-006 fasst sie nicht zusammen.
- Thema G (Neuanlage) soll noch besprochen werden, kann aber in eine eigene Task ausgelagert werden.

### Open

- Eigene Task für die Neuanlage anlegen (Bestätigung ausstehend).

## 2026-10-20 — Neuanlage ausgelagert

### Discussed

- Prüfung zu Punkt „exakte PIZ-Suche“: Das Filterformat des Altcodes (`FilterTypesAndInterfaces.ts`) kennt für Text `equals`; eine Backend-Änderung ist voraussichtlich nicht nötig, geprüft wird bei der Umsetzung.

### Decided

- Thema G (Neuanlage) ist als TASK-045 „Neuanlage eines Patienten klären und umsetzen“ unter STORY-006 ausgelagert (Zustimmung des Projektverantwortlichen). Die Spec von STORY-006 verweist darauf; der Vorschlag `?new` ist aus „Neu in der Spec“ gestrichen.

### Open

- Freigabe der Spec von STORY-006 samt Regelvorschlag 4.3 durch den Projektverantwortlichen.

## 2026-10-20 — Spec freigegeben

### Decided

- Die Spec von STORY-006 ist vom Projektverantwortlichen freigegeben („die Spec passen“), einschließlich des Regelvorschlags 4.3 mit Ergänzung von 3.1 und der Punkte unter „Neu in der Spec“. Abschlusskriterien 1 und 2 dieser Task sind damit erfüllt.

### Open

- Abschlusskriterium 3: Umsetzung in Tasks unter STORY-006 zerlegen.

## 2026-10-20 — Zerlegung der Umsetzung (Vorschlag)

### Discussed

- Vorschlag für Tasks unter STORY-006, je eine Sitzung mit eigenem Test: (1) Kontext-Parameter im Core inkl. Regel 4.3/3.1 und Techdocs; (2) `patient`-Kern: Manifest, Definition, API mit exakter PIZ-Auflösung, `useCurrentPatient`, `usePatientActions` (wählen, Link, abwählen), `RequirePatient`, Typ, Test-IDs, Altlasten im Scope `migration`, Test mit einem abhängigen Test-Plugin bei abgeschaltetem `patient`; (3) Übersicht und Patiententabelle über die Facade aus TASK-044, Klick wählt den Patienten; (4) Kopfzeilen-Felder `CurrentPatientField` und `PatientSearchField`; (5) Stammdaten anzeigen und bearbeiten (eigene Maske, ohne Bausteine des ProcessManagers). Bestehend: TASK-044 (Tabelle) parallel zu (1), TASK-045 (Neuanlage) nach (5).
- Reihenfolge: (1) und TASK-044 unabhängig; (2) nach (1); (3) nach (2) und TASK-044; (4) nach (2); (5) nach (3); TASK-045 nach (5).

### Open

- Freigabe der Zerlegung und Anlegen der Tasks.

## 2026-10-20 — Zerlegung angelegt, Task abgeschlossen

### Decided

- Zerlegung freigegeben und angelegt: TASK-046 Kontext-Parameter im Core; TASK-047 Kern des Patienten-Plugins (nach TASK-046); TASK-048 Übersicht und Patiententabelle (nach TASK-047 und TASK-044); TASK-049 Felder für die Kopfzeile (nach TASK-047); TASK-050 Stammdaten anzeigen und bearbeiten, mit Prüfung des Gesamtablaufs (nach TASK-048). TASK-045 (Neuanlage) hängt jetzt von TASK-050 ab.
- Alle Abschlusskriterien erfüllt; TASK-001 auf Anweisung des Projektverantwortlichen abgeschlossen.
