# STORY-006 — Spec: Patienten-Plugin `patient`

Grundlage sind die Entscheidungen im Protokoll von TASK-001 (2026-10-19 und
2026-10-20). Stand: vom Projektverantwortlichen freigegeben am 2026-10-20,
einschließlich des Regelvorschlags 4.3 und der Punkte unter „Neu in der Spec“.
Die Neuanlage ergänzt TASK-045.

## Ziel

Der Core bleibt reines Gerüst ohne Fachdomäne. Die Patientendaten sind das
Plugin `patient`, das erste fachliche Plugin. Fast alle anderen Plugins bauen
darauf auf und führen es in `requires`. Der Patient liegt nicht im Core, damit
eine andere Datenbank mit einer anderen Wurzelstruktur möglich bleibt: Sie
bringt ihr eigenes Wurzel-Plugin mit, Core und Mechanismen bleiben gleich.

## Umfang

`patient` enthält alles, was rein den Patienten betrifft:

- den aktuellen Patienten (Auswahl über die URL, Laden der Stammdaten),
- Stammdaten anzeigen, anlegen und bearbeiten,
- die Patientensuche (Tabelle und Suchfeld),
- die zugehörigen Elemente der Kopfzeile (Neuer Patient, Aktueller Patient /
  PIZ, Suche),
- die Übersicht als Tab mit Sidebar.

Nicht in `patient`: Prozesse, Formulare, Listen nach Prozess und alles, was im
alten `PatientManagerSlice` neben `curPatient` liegt (`curProcess`, `curForm`,
`isFormPersisted`, `childForms`). Das gehört in Plugins, die auf `patient`
aufbauen.

## Patientendaten

Der Typ `Patient` wird von `patient` exportiert und entspricht `IPatientCore`
aus `src_old`:

| Feld | Bedeutung |
|---|---|
| `id` | interne ID (UUID); Schlüssel für Backend-Aufrufe anderer Plugins |
| `first_name`, `last_name` | Name |
| `date_of_birth` | Geburtsdatum |
| `sex` | `m`, `f`, `u` |
| `primary_hospital_id` | PIZ; steht in der URL |
| `identifiers` | weitere Kennungen (`value`, `type`) |

Die Feldnamen folgen dem Backend. Sie werden nicht umbenannt, damit der Typ
ohne Übersetzungsschicht zum Backend passt.

## API von `patient`

`patient` baut seine eigene API mit `createPluginApi` (Schlüssel
`patient.api`, Regeln 3.1 und 5.1). Endpunkte nach dem Vorbild der
`PatientManagerApi` aus `src_old`, nur die patientenbezogenen:

| Zweck | Altcode | Hinweis |
|---|---|---|
| Patient zur PIZ laden | `useGetPatientById` über `getPatientListWithParameters` | neu exakt (siehe unten) |
| Tabelle: Zeilen und Anzahl | `getPatientView`, `getPatientViewCount` | über den Adapter der geteilten Tabelle (TASK-044) |
| Suchfeld: Teiltreffer | `getPatientListWithParameters` | Teiltreffer in PIZ, Vor- und Nachname, Liste zur Auswahl, wie bisher |
| Anlegen und Speichern | `postPatientData` (`persistPatient`) | `is_new` unterscheidet Neuanlage und Änderung |

- **PIZ exakt auflösen:** Beim Öffnen über die URL sucht `patient` die PIZ
  exakt, nicht mit Teiltreffern. Kein Treffer ergibt `notFound`, mehrere
  Treffer ergeben `error`. Suchfeld und Öffnen über die URL bleiben getrennte
  Wege.
- **Tags:** Die API nutzt eigene Tags (z. B. für den Patienten und die Liste),
  damit Speichern die betroffenen Daten neu lädt. Tags wirken nur im eigenen
  Cache.

## Aktueller Patient und URL

- Die URL ist die Wahrheit: Der aktuelle Patient steht als Kontext-Parameter
  `piz` in der Query (z. B. `/patient/overview/patient/patients?piz=05687261`).
  Einen Patienten wählen heißt navigieren; niemand schreibt `?piz` von Hand,
  dafür gibt es `usePatientActions()`.
- `patient` liest `piz`, löst sie zur internen `id` auf und lädt die
  Stammdaten. Bei gleicher PIZ kommt die Antwort aus dem Cache; geladen wird
  nur bei neuer PIZ oder nach einem Neuladen der Seite.
- Zurück-Taste, Neuladen und geteilte Links funktionieren damit von selbst
  (Regel 4.2).
- Ein noch nicht gespeicherter Patient ist kein aktueller Patient: Die
  Neuanlage hat kein `piz`, und ein globales `isNewPatient` gibt es nicht.
  Nach dem Speichern wird mit der neuen PIZ navigiert. Alles Weitere zur
  Neuanlage klärt TASK-045.
- Ein eigenes Store-Fach (`reducer`) braucht `patient` dafür nicht: Der
  Zustand kommt aus URL und API-Cache.

## Kontext- und Ansichts-Parameter (Core)

Bisher gehören Query-Parameter der Seite, die sie liest; der Core nimmt sie
nicht mit (`docs/techdocs/interfaces.md`, Abschnitt URLs; entschieden in
TASK-015 mit dem Vermerk „bei Bedarf neu angehen“). `piz` ist dieser Bedarf.
Neu unterscheidet der Core zwei Arten:

| Art | Beispiel | Besitzer | Beim Wechsel der Ansicht |
|---|---|---|---|
| Kontext-Parameter | `piz` | ein Plugin, beim Core angemeldet | der Core nimmt ihn mit |
| Ansichts-Parameter | `formId`, Filter | die Seite, die ihn liest | fällt weg (wie bisher) |

Was der Core dafür bekommt:

1. **Anmelden:** Die Plugin-Definition bekommt ein Feld für die
   Kontext-Parameter des Plugins (Namen, z. B. `["piz"]`). Der Core kennt nur
   die Namen, nicht ihre Bedeutung.
2. **Ein Besitzer je Name:** Melden zwei Plugins denselben Namen an, ist das
   ein Fehler der Definition wie doppelte Beiträge (`failed`, Prüfung in
   `checkDefinition` bzw. der Registry). Namen des Core (`lng`) sind
   ausgeschlossen.
3. **Mitnehmen:** Tabs (`AppFrame`), Sidebar und Umleitungen
   (`createAppRouter`, Startansicht, erster Eintrag einer Sidebar) übernehmen
   angemeldete Kontext-Parameter aktiver Plugins aus der aktuellen Adresse.
   Ansichts-Parameter fallen weg.
4. **Links aus Plugins:** Der Core bietet über seine öffentliche API einen Weg,
   Links auf Ansichten samt Kontext-Parametern zu bauen (z. B. ein Hook zu
   `viewPath`). Plugins setzen Kontext-Parameter anderer Plugins nie selbst,
   sondern über deren öffentliche API (für `piz`: `usePatientActions()`).

Damit ist auch der Altbefund „Sprünge zwischen Plugins werden mit dem ersten
echten Fall entschieden“ (Scope `migration`, Legacy findings) beantwortet:
Pfade baut der Core, Kontext setzt sein Besitzer.

### Regelvorschlag

Neue Architekturregel 4.3 und Ergänzung von 3.1. Wortlaut zur Freigabe;
`architecture.md` wird mit der Umsetzung geändert.

> **4.3** The path of a URL selects the view only. Query parameters are either
> view parameters or context parameters. A view parameter belongs to the page
> that reads it and is dropped when the view changes. A context parameter is
> declared by exactly one plugin in its definition; `core` carries it over on
> every navigation without interpreting it. Only its owner reads and sets a
> context parameter; others use the owner's public API.

> **3.1** (Ergänzung der Aufzählung) … route and slot contributions, slots it
> provides, **context parameters it owns**, i18n resources, optional settings
> schema.

Enforced by: Prüfung der Definition (doppelte Namen) und Unit-Tests des
Mitnehmens; eine mechanische Prüfung, dass nur der Besitzer einen
Kontext-Parameter liest, ist nicht vorgesehen.

Die Techdocs (`interfaces.md` Abschnitt URLs, Entscheidungstabelle in
`docs/techdocs/architecture.md`) werden mit der Umsetzung nachgezogen.

## Öffentliche API von `patient` (`index.ts`)

| Export | Art | Zweck |
|---|---|---|
| `useCurrentPatient()` | Hook (Zustand) | `{ status, patient? }` mit `status`: `none` (keine PIZ), `loading`, `found` (mit `patient`), `notFound`, `error` |
| `usePatientActions()` | Hook (Aktionen) | Patient wählen (in der aktuellen Ansicht), Link mit Patient bauen, Patient abwählen, Neuanlage öffnen; die Funktionen bleiben über Renderings gleich |
| `CurrentPatientField` | Komponente | aktueller Patient mit PIZ, für Kopfzeilen anderer Seiten |
| `PatientSearchField` | Komponente | Suche mit Teiltreffern und Auswahlliste; Auswahl wählt den Patienten |
| `RequirePatient` | Komponente | zeigt den Inhalt nur bei `found`, sonst eine einheitliche Meldung (siehe „Ausfall“) |
| `Patient` | Typ | siehe „Patientendaten“ |
| Test-IDs | Konstanten | `patient.<element>` (Regel 7.2) |

- Zwei Bündel nach Zweck statt einzelner Funktionen: Zustand und Aktionen sind
  getrennt, damit eine Komponente, die nur eine Aktion braucht, nicht bei
  jedem Laden des Patienten neu rendert. Die Bündelung darf bei Bedarf
  angepasst werden.
- Kein React-Provider: Die Hooks funktionieren überall, weil der Zustand aus
  URL und Store kommt.
- Komponenten werden direkt exportiert, nie über einen Hook erzeugt.
- **Vorgesehen, gebaut erst bei Bedarf:** Neuladen der Patientendaten aus
  anderen Plugins, als `refreshPatient()` in `usePatientActions()` und als
  Redux-Aktion (z. B. `invalidatePatient(id)`) für Stellen außerhalb von
  React; intern `invalidateTags` der eigenen API.
- **Nicht vorgesehen:** eigene Slots von `patient` (z. B. Spalten der
  Tabelle, Aktionen in der Kopfzeile, Abschnitte der Stammdaten). Sie kommen
  erst mit einem Plugin, das sie braucht (Scope `migration`, Regel 3.2).

## Regeln für Plugins, die auf `patient` aufbauen

- Sie führen `patient` in `requires` (Regel 1.2), auch wenn ein anderes
  benötigtes Plugin es schon braucht: Jedes Plugin nennt, was es direkt nutzt.
- Sie lesen den Patienten nur über `useCurrentPatient()` und kopieren ihn
  nicht in ihren eigenen Store (Folge von Regel 5.1).
- Ein Wechsel des Patienten kommt ohne eigenes Ereignis an: Abfragen mit der
  Patienten-`id` laden von selbst neu; eigener Zustand, der zu einem Patienten
  gehört, wird mit dessen `id` verknüpft oder beim Wechsel verworfen (z. B.
  `key` an der Seite). Was eine Ansicht selbst auswählt (z. B. eine Form),
  steht möglichst als Ansichts-Parameter in der URL.
- Für Patienten-Auswahl und Links nutzen sie `usePatientActions()`, nie `?piz`
  von Hand.

## Oberfläche

- **Tab Übersicht:** `patient` trägt einen Tab mit Sidebar bei (Name
  `overview`, `layout: { header: true, sidebar: true }`) und selbst den
  Eintrag „Patienten“ (Name `patients`). Andere Plugins hängen Einträge ein,
  z. B. der ProcessManager „Prozesse“
  (`/patient/overview/process-manager/processes`).
- **Patienten:** Tabelle über die Facade der geteilten Tabelle (TASK-044) mit
  PIZ, Vorname, Nachname, Geburtsdatum, Geschlecht, Laden in Seiten vom
  Server, Sortieren und Spaltenfiltern. Ein Klick wählt den Patienten.
  Daneben die Stammdaten des gewählten Patienten zum Bearbeiten, wie in
  `src_old`.
- **Neuanlage:** wird in TASK-045 besprochen und festgelegt (Ort, URL,
  Pflichtfelder, schon vorhandene PIZ); diese Spec wird danach ergänzt.
- **Kopfzeile der eigenen Seiten:** „Neuer Patient“, `CurrentPatientField`,
  `PatientSearchField`. Andere Seiten stellen ihre Kopfzeile selbst zusammen
  und nutzen dafür die exportierten Felder; „Neuer Patient“ bleibt bei
  `patient`.
- Texte in de, en, fr im Namespace `patient`.

## Abhängigkeitsmodell

- Keine Stufen (Basis- und Fach-Plugin): `requires` mit der Zyklenprüfung der
  Registry reicht. Ein Rückbezug von `patient` auf ein Plugin, das `patient`
  braucht, ist schon heute als Zyklus ausgeschlossen.
- Keine optionale Abhängigkeit, solange es keinen konkreten Fall gibt. „Kein
  Patient gewählt“ deckt der Zustand `none` ab; Plugins ohne Patientenbezug
  (z. B. ProcessBuilder) führen `patient` nicht in `requires`.
- Regel 5.3 bleibt unverändert.

## Ausfall

| Fall | Verhalten |
|---|---|
| `patient` abgeschaltet | bestehendes Verhalten des Core: Tabs und Einträge von `patient` und allen abhängigen Plugins fehlen ohne Meldung; direkte Links zeigen „Diese Ansicht ist derzeit nicht verfügbar.“; unabhängige Plugins laufen weiter |
| `patient` fällt beim Start aus | bestehendes Verhalten des Core: `PluginErrorNotice` nennt `patient` und die dadurch fehlenden Plugins; `/` führt zum ersten verfügbaren Tab |
| Seite von `patient` stürzt ab | Boundary je Plugin-Seite (STORY-004), nur diese Seite ist betroffen |
| Kein Patient gewählt (`none`) | `RequirePatient`: „Kein Patient gewählt“ mit Hinweis auf die Suche |
| PIZ unbekannt (`notFound`) | `RequirePatient`: „Patient nicht gefunden“ |
| Laden fehlgeschlagen (`error`) | `RequirePatient`: „Patient konnte nicht geladen werden“ |

Seiten, die ohne Patient sinnvoll sind (z. B. Prozessübersicht über alle
Patienten), nutzen `RequirePatient` nicht.

## Abhängigkeiten

- TASK-044 (geteilte Tabelle mit Adapter und Facade in `src/shared`; ag-grid
  ist freigegeben).
- Kontext-Parameter im Core (dieser Spec, Abschnitt oben).
- TASK-045 (Neuanlage eines Patienten), Klärung und Umsetzung.
- STORY-005 (Store, API, Anmeldung) ist abgeschlossen.

## Datenschutz

Mit `piz` in der Query steht die PIZ im Zugriffslog von Frontend-nginx und
Proxy, sobald eine Seite geladen oder neu geladen wird oder ein Link geöffnet
wird; Wechsel innerhalb der App erreichen nginx nicht. Ob das erlaubt ist oder
das Log-Format den Teil hinter `?` weglässt, klärt TASK-018 (EPIC-006). Die
Entscheidung ändert diese Spec nicht.

## Altlasten aus `src_old` (Scope `migration`, Regel 2.2)

Zur Aufnahme unter „Legacy findings“ mit der Umsetzung:

| Befund | Entscheidung |
|---|---|
| `setCurPatient` setzt Prozess-, Formular- und Unterformular-Zustand mit zurück; Patient und Prozesse sind in einem Slice vermischt. | `patient` kennt keine abhängigen Plugins; diese reagieren selbst auf den Wechsel (siehe Regeln für Plugins). |
| Tabelle und Kopfleiste setzen den Patienten nur im Store und springen ohne PIZ; ein Neuladen verliert ihn. | Die URL ist die Wahrheit; Wählen heißt Navigieren mit `piz`. |
| Das Öffnen über `?piz=` sucht mit Teiltreffern und nimmt den ersten Treffer. | Exakte Auflösung der PIZ; mehrere Treffer sind ein Fehler. |
| `isNewPatient` als globaler Zustand. | Ein ungespeicherter Patient ist kein aktueller Patient; Einzelheiten der Neuanlage in TASK-045. |
| Die Stammdaten-Maske nutzt Formular-Bausteine und `FieldTypes` des ProcessManagers (`EntryFields`, `IFormField`). | `patient` darf den ProcessManager nicht nutzen; die Maske bekommt eigene Felder oder Bausteine aus `src/shared` (Entscheidung mit der Umsetzung). |
| Einstieg `?newPatient=true&firstName=…` für andere Tools. | Entfällt vorerst; bei Bedarf über STORY-011. |

## Nachweis

Aus den Abschlusskriterien von STORY-006:

1. Die neue Regel 4.3 und die Ergänzung von 3.1 stehen in `architecture.md`.
2. `patient` liegt unter `src/plugins/patient`; der Core enthält keinen
   Patientencode.
3. Andere Plugins nutzen den Patienten nur über die öffentliche API von
   `patient` und führen es in `requires` (ESLint-Regel `architecture/boundaries`).
4. Ein Patient lässt sich per `?piz=` öffnen, übersteht ein Neuladen und
   bleibt beim Wechsel von Tab und Sidebar-Eintrag erhalten; Ansichts-Parameter
   fallen beim Wechsel weg (Vitest für den Core-Mechanismus, Selenium für den
   Ablauf).
5. Bei abgeschaltetem `patient` läuft die App weiter; abhängige Plugins sind
   inaktiv, ein Ausfall wird gemeldet (bestehende Tests des Core, ergänzt um
   einen Fall mit einem abhängigen Plugin).
6. `useCurrentPatient()` liefert die fünf Zustände; `RequirePatient` zeigt je
   Zustand die richtige Meldung (Vitest).

## Nicht Teil von STORY-006

- Eigene Slots von `patient` (erst bei Bedarf).
- Neuladen aus anderen Plugins (vorgesehen, erst bei Bedarf).
- Einstiegs-URLs für andere Tools (STORY-011).
- Prozesse, Formulare und der ProcessManager selbst.
- Lesbare Plugin-Namen in `PluginErrorNotice` (allgemeines Thema des Core).
- Entscheidung zu PIZ in Zugriffslogs (TASK-018).

## Neu in der Spec

Diese Punkte standen so nicht im Protokoll, wurden beim Schreiben festgelegt
und mit der Spec freigegeben:

1. Namen: Tab `overview`, Eintrag `patients`, Kontext-Parameter `piz`.
2. `patient` braucht kein eigenes Store-Fach (`reducer`); der Zustand kommt
   aus URL und API-Cache.
3. Die exakte PIZ-Suche: Das Filterformat des Altcodes kennt für Text
   `equals`; damit reicht voraussichtlich der Adapter. Wertet das Backend
   `equals` nicht aus, ist eine Backend-Änderung nötig (EPIC-005).
4. Namen der Core-Teile für Kontext-Parameter (Feld in der Definition, Hook
   für Links) werden mit der Umsetzung festgelegt.
5. Die Stammdaten-Maske nutzt nicht mehr die Formular-Bausteine des
   ProcessManagers (siehe Altlasten).
