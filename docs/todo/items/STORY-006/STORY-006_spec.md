# STORY-006 — Spec: Patienten-Plugin `patient`

Grundlage sind die Entscheidungen im Protokoll von TASK-001 (2026-10-19 und
2026-10-20). Stand: vom Projektverantwortlichen freigegeben am 2026-10-20,
einschließlich des Regelvorschlags 4.3 und der Punkte unter „Neu in der Spec“.

Diese Spec hält das Gesamtbild und alles, was mehrere Tasks betrifft. Was nur
eine Task betrifft, steht in deren Spec (Aufteilung am 2026-10-20 auf Wunsch
des Projektverantwortlichen).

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

## Aufteilung

| Task | Inhalt | Spec | Hängt ab von |
|---|---|---|---|
| TASK-044 | Geteilte Tabelle, Adapter und Facade in `src/shared` | `TASK-044_spec.md` | – |
| TASK-046 | Kontext- und Ansichts-Parameter im Core, Regel 4.3 und 3.1 | `TASK-046_spec.md` | – |
| TASK-047 | Kern von `patient`: Typ, API, `useCurrentPatient`, `usePatientActions`, `RequirePatient` | `TASK-047_spec.md` | TASK-046, TASK-044 |
| TASK-048 | Tab „Übersicht“ und Patiententabelle | `TASK-048_spec.md` | TASK-047, TASK-044, TASK-021 |
| TASK-049 | `CurrentPatientField` und `PatientSearchField` | `TASK-049_spec.md` | TASK-047, TASK-044 |
| TASK-050 | Stammdaten anzeigen und bearbeiten, Gesamtablauf | `TASK-050_spec.md` | TASK-048 |
| TASK-045 | Neuanlage: gleiche Maske wie das Bearbeiten, `?edit=new`, Knopf „Neuer Patient“ | `TASK-045_spec.md` | TASK-050 |

TASK-021 (Selenium für Systemtests, unter EPIC-001) ist Voraussetzung für die
Systemtests ab TASK-048. Reihenfolge der Umsetzung: TASK-046, TASK-044 und
TASK-021 (unabhängig; TASK-044 und TASK-021 ändern beide `package.json`),
dann TASK-047, TASK-048, TASK-049, TASK-050, zuletzt TASK-045.

## Aktueller Patient: Grundsätze

- Die URL ist die Wahrheit: Der aktuelle Patient steht als Kontext-Parameter
  `piz` in der Query. Einen Patienten wählen heißt navigieren; `?piz` baut
  niemand von Hand (Mechanismus TASK-046, Aktionen TASK-047).
- Zurück-Taste, Neuladen und geteilte Links funktionieren damit von selbst
  (Regel 4.2).
- Ein noch nicht gespeicherter Patient ist kein aktueller Patient: kein
  `piz`, kein globales `isNewPatient`. Nach dem Speichern wird mit der neuen
  PIZ navigiert. Die Neuanlage ist festgelegt in `TASK-045_spec.md`: dieselbe Maske wie
  das Bearbeiten, Ansichts-Parameter `edit=new`, der bisherige Patient bleibt bis
  zum Speichern gewählt.
- Öffentliche API von `patient` (Einzelheiten in TASK-047 und TASK-049):
  `useCurrentPatient()` (Zustand), `usePatientActions()` (Aktionen),
  `RequirePatient`, `CurrentPatientField`, `PatientSearchField`, Typ
  `Patient`. Zwei Bündel nach Zweck, kein React-Provider, Komponenten direkt
  exportiert.
- Vorgesehen, gebaut erst bei Bedarf: Neuladen der Patientendaten aus anderen
  Plugins (`refreshPatient()`, `invalidatePatient(id)`).
- Nicht vorgesehen: eigene Slots von `patient`; sie kommen erst mit einem
  Plugin, das sie braucht (Scope `migration`, Regel 3.2).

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
- Seiten, die einen Patienten brauchen, legen sich in `RequirePatient`; Seiten,
  die auch ohne Patient sinnvoll sind (z. B. Prozessübersicht über alle
  Patienten), nicht.
- Sie hängen ihre Ansichten als Einträge in die Sidebar `patient.overview`
  oder bringen eigene Tabs mit; in ihre Kopfzeile übernehmen sie bei Bedarf
  `CurrentPatientField` und `PatientSearchField`.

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
| kein Patient, PIZ unbekannt, Laden fehlgeschlagen | `RequirePatient` mit einheitlicher Meldung (TASK-047) |

## Datenschutz

Mit `piz` in der Query steht die PIZ im Zugriffslog von Frontend-nginx und
Proxy, sobald eine Seite geladen oder neu geladen wird oder ein Link geöffnet
wird; Wechsel innerhalb der App erreichen nginx nicht. Ob das erlaubt ist oder
das Log-Format den Teil hinter `?` weglässt, klärt TASK-018 (EPIC-006). Die
Entscheidung ändert diese Spec nicht.

## Altlasten aus `src_old` (Scope `migration`, Regel 2.2)

Werden in TASK-047 unter „Legacy findings“ eingetragen:

| Befund | Entscheidung |
|---|---|
| `setCurPatient` setzt Prozess-, Formular- und Unterformular-Zustand mit zurück; Patient und Prozesse sind in einem Slice vermischt. | `patient` kennt keine abhängigen Plugins; diese reagieren selbst auf den Wechsel (siehe Regeln für Plugins). |
| Tabelle und Kopfleiste setzen den Patienten nur im Store und springen ohne PIZ; ein Neuladen verliert ihn. | Die URL ist die Wahrheit; Wählen heißt Navigieren mit `piz`. |
| Das Öffnen über `?piz=` sucht mit Teiltreffern und nimmt den ersten Treffer. | Exakte Auflösung der PIZ; mehrere Treffer sind ein Fehler. |
| `isNewPatient` als globaler Zustand. | Ein ungespeicherter Patient ist kein aktueller Patient; Einzelheiten der Neuanlage in TASK-045. |
| Die Stammdaten-Maske nutzt Formular-Bausteine und `FieldTypes` des ProcessManagers (`EntryFields`, `IFormField`). | `patient` darf den ProcessManager nicht nutzen; die Maske bekommt eigene, einfache Felder in `patient`, geteilt mit der Neuanlage (TASK-050, entschieden am 2026-10-20). Gemeinsame Bausteine in `src/shared` werden beim Neubau des ProcessManagers bewertet. |
| Einstieg `?newPatient=true&firstName=…` für andere Tools. | Entfällt vorerst; bei Bedarf über STORY-011. |

## Nachweis

Aus den Abschlusskriterien von STORY-006; die Tasks weisen ihren Teil nach:

1. Die neue Regel 4.3 und die Ergänzung von 3.1 stehen in `architecture.md`
   (TASK-046).
2. `patient` liegt unter `src/plugins/patient`; der Core enthält keinen
   Patientencode (TASK-047).
3. Andere Plugins nutzen den Patienten nur über die öffentliche API von
   `patient` und führen es in `requires` (ESLint-Regel
   `architecture/boundaries`).
4. Ein Patient lässt sich per `?piz=` öffnen, übersteht ein Neuladen und
   bleibt beim Wechsel von Tab und Sidebar-Eintrag erhalten; Ansichts-Parameter
   fallen beim Wechsel weg (TASK-046, Gesamtablauf in TASK-050).
5. Bei abgeschaltetem `patient` läuft die App weiter; abhängige Plugins sind
   inaktiv, ein Ausfall wird gemeldet (TASK-047, Gesamtablauf in TASK-050).
6. `useCurrentPatient()` liefert die fünf Zustände; `RequirePatient` zeigt je
   Zustand die richtige Meldung (TASK-047).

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
   ProcessManagers, sondern eigene Felder in `patient` (siehe Altlasten).

Bei der Aufteilung auf die Tasks kamen hinzu (bestätigt am 2026-10-20):

6. Die Kopfzeile der Übersicht bleibt leer und wird gefüllt, sobald ihre
   Elemente entstehen (TASK-049, TASK-045).
7. Der Knopf „Neuer Patient“ ist Teil von TASK-045, nicht von TASK-049.
8. Ändert sich beim Speichern der Stammdaten die PIZ, wird mit der neuen PIZ
   navigiert (TASK-050).
