# STORY-013 — Spec: Prozesse erfassen

Grundlage: Notizen von EPIC-002 (Eintrag 2026-10-22 „Aufteilung des
ProcessManagers …“) und Notizen dieser Story. Vorbild im alten Code:
`src_old/Views/PatientManager/DetailView/ProcessManager/`,
`src_old/Redux/Entities/ProcessManagerEntities.ts`,
`src_old/Views/Basics/FunctionalElements/TemplateLoader.tsx`,
`src_old/Redux/Api/PatientManager/PatientManagerApi.ts` (nur die
Prozess-, Formular- und Feld-Endpunkte). Code daraus wird kopiert und
angepasst, nie importiert (Architekturregel 0).

## Ziel

Das Plugin `process-manager` zeigt die Prozesse des aktuellen Patienten,
legt neue aus einer Vorlage an und lässt deren Formulare ausfüllen und
speichern. Navigiert wird über das Gerippe des Prozesses als Baum, nicht über
einen Stepper. Die Formular-Engine ist ein eigenständiger Baustein, den auch
andere Plugins (ProcessBuilder, EPIC-003) über die öffentliche API nutzen.

## Plugin

- Ordner `src/plugins/process-manager/`, `plugin.json` mit
  `requires: ["patient"]`, Definition nach dem Vorbild von
  `src/plugins/patient/index.ts`: eigene API (auf der Verbindung des Cores,
  registriert unter `process-manager.api`), Texte in de, en, fr
  (Namensraum `process-manager`), keine eigenen Kontext-Parameter.
- Beitrag: Eintrag `processes` („Prozesse“) im Slot `patient.details`, der
  Sidebar des Haupt-Tabs „Details“ von `patient` (Entscheidung in TASK-067),
  Seite per Lazy-Import. Die Prozessübersicht (STORY-015) kommt als zweiter
  Eintrag desselben Plugins in die Übersicht (`patient.overview`).
- Patient nur über die öffentliche API von `patient`:
  `useCurrentPatient()`, `RequirePatient`, `PatientField` in der Kopfzeile.
  Keine Kopie des Patienten im eigenen Store.
- Die App läuft mit abgeschaltetem Plugin weiter (Regel 3.4).

## Features

- Das Plugin bietet zwei Features (Regel 3.6, Spec TASK-056): `processes`
  (Sidebar-Eintrag „Prozesse“ mit Seite, diese Story) und `process-overview`
  (Sidebar-Eintrag „Prozessübersicht“, STORY-015).
- Ohne Feature, also immer da, solange das Plugin aktiv ist: Formular-Engine
  und Vorlagenauswahl als Code und öffentliche API. Der ProcessBuilder kann
  `FormView` damit auch nutzen, wenn beide Features aus sind.
- `plugin.json` deklariert `features: ["processes", "process-overview"]`;
  jeder Eintrag trägt sein `feature` (TASK-063 für „Prozesse“, TASK-072 für
  „Prozessübersicht“). Die Config der Entwicklung trägt beide mit `true` ein
  (fail-safe: nicht eingetragen heißt aus, Regel 6.3). Komponenten fragen ein
  Feature des eigenen Plugins mit `useFeature` ab.

## API (Zwischenstand bis zum neuen Backend-Endpunkt)

Bestehende Endpunkte des Backends (`Plugins/ProcessTracker`), Parameter wie
in `src_old` als `?param=` mit URL-kodierter Query:

| Zweck | Endpunkt | Parameter |
|---|---|---|
| Prozesse eines Patienten / Vorlagen | `getProcessListById` | `template=false&pid=<patient_id>` / `template=true` |
| Prozess mit Formular-Liste | `getProcessById` | `template`, `pid` (process_id bzw. process_value_id), `includeInactives` |
| Hauptformular mit Feldern | `getFormById` | `template`, `pid`, `fid`, `includeInactives` |
| Unterformular mit Feldern | `getRecursiveFormById` | `template`, `pid`, `fid`, `pfvid`, `cfvid`, `includeInactives` |
| Hauptformular speichern | `persistProcessForm/` (POST) | `{ is_new, process_value_id, patient_id, process_id, process_form }` |
| Unterformular speichern | `persistRecursiveProcessForm/` (POST) | `{ is_new, process_value_id, patient_id, process_id, child_form }` |
| Vergebene Werte eindeutiger Felder | `getFieldExtension` | `fieldId`, `formId`, `optionNames=unique_fieldvalue`, `formValueId` |

Eine Antwort mit Inhalt beim Speichern ist ein Fehler (`userMessage`,
`detailedMessage`); Erfolg nur bei leerer Antwort. `includeInactives` ist
immer `false`.

## Datenmodell

- Typen für Prozess, Formular, Feld, Auswahl-Option und Feld-Option nach
  `ProcessManagerEntities.ts`, Feldtypen `str`, `integer`, `float`, `date`,
  `datetime`, `enum`, `bool`, `form`.
- Keine `RegExp`-Objekte in Daten oder Store: Regex-Sperre und
  Regex-Prüfung werden als Text gehalten und erst in den reinen Funktionen
  der Engine angewendet.
- `ProcessTree`: das Gerippe. Ein Prozessknoten mit Hauptformular-Knoten;
  jeder Formularknoten trägt `form_id`, `form_value_id` (fehlt bei leeren
  Formularen einer Vorlage oder eines neuen Prozesses), `parent_form_value_id`,
  ein fertiges Anzeige-Label, `active` und seine Unterformular-Felder; jedes
  Unterformular-Feld trägt `field_id`, Label, die Feld-Optionen
  (einer/mehrere) und seine Einträge als Formularknoten, beliebig tief. Keine
  Feldwerte; der Baum zeigt nur das Anzeige-Label. Der Typ
  wird so dokumentiert, dass das Backend-Team ihn als Vorlage für den
  künftigen Endpunkt nutzen kann.

## Formular-Engine

- `FormView` zeigt ein Formular. Props: `form`, `setForm(form)`, optional
  `applyChange(form, field, value) => form` (Vorgabe `replaceFieldValue`),
  optional eine Funktion, die die vergebenen Werte eindeutiger Felder liefert.
  Jede Eingabe wird mit `applyChange` umgerechnet und über `setForm`
  geschrieben; geschrieben wird nie an `setForm` vorbei.
- Die Feldkomponente wird über ein Register (Feldtyp → Komponente) gewählt;
  ein neuer Feldtyp braucht nur einen Eintrag. Unterformular-Felder zeigt
  STORY-014; bis dahin erscheinen sie nur im Baum.
- Reine Funktionen: `replaceFieldValue` (Wert ersetzen, Regex-Sperre
  beachten, leere Eingabe wird `null`, altes Formular bleibt unverändert),
  Ja/Nein-Voreinstellung (nur bei leerem Ja/Nein-Feld und eindeutiger Option
  `bool_preset_true`/`bool_preset_false`), Validierung (Pflicht
  `required_field`, Regex, eindeutiger Wert `unique_fieldvalue`; Ergebnis
  gültig/ungültig und je fehlerhaftem Feld der Grund, damit `FormView` die
  Felder markieren kann).
- Felder wie in `src_old`: Datum mit Höchstdatum
  (`restriction_dateField_min_date`, auch `today`), Auswahl sortiert nach
  Position ohne inaktive Optionen und mit leerer Auswahl, inaktive Felder
  werden nicht gezeigt, Pflichtfelder markiert, ungültige mit Fehler.
- Die Engine kennt weder Store noch Backend und ist über `index.ts`
  exportiert (`FormView`, Register, reine Funktionen, Typen).
- Varianten der Umrechnung, die mehrere Aufrufer brauchen, kommen als weitere
  exportierte Funktionen dazu. Gebaut wird nur, was heute gebraucht wird.
- In TASK-065 wird bewertet und dem Owner vorgelegt, ob gemeinsame Bausteine
  nach `src/shared` wandern und die Felder von `patient` ersetzen.

## Gerippe

- Eine Funktion liefert `ProcessTree` für einen gespeicherten Prozess
  (`process_value_id`) oder eine Vorlage (`process_id`). Vorerst baut sie es
  aus `getProcessById`, `getFormById` und `getRecursiveFormById` rekursiv
  zusammen; später wird nur ihr Inneres durch den Endpunkt des Backend-Teams
  ersetzt, Aufrufer ändern sich nicht.
- Die Zwischenlösung bildet das Anzeige-Label so, wie es künftig das Backend
  liefern soll: Hauptformulare ihr Formular-Label; Unterformular-Einträge ohne
  Option `child_formvalue_label` „Label : Datum“ (Label des
  Unterformular-Felds und `created_at` ohne Sekunden, z. B. „Vorerkrankungen :
  2026-10-12 14:03“), mit der Option die Werte der dort gewählten Felder des
  Eintrags in Feldreihenfolge (`field_order`), verbunden mit „ - “, leere
  Werte entfallen. Die Werte hat sie ohnehin, weil sie jeden Eintrag mit
  `getRecursiveFormById` lädt.
- Reine Baum-Funktion: Knoten finden (Hauptformular über `form_id`,
  Unterformular über `form_value_id`), TASK-066. Vorläufige Knoten einhängen
  und entfernen kommen erst mit ihrem ersten Nutzer, dem Anlegen von
  Einträgen (TASK-070, Spec STORY-014).

## Seite „Prozesse“

- Kopfzeile (`usePageHeader`): `PatientField`, Prozess-Auswahlfeld (Name und
  Datum, neueste oben) und „Neuer Prozess“ (Vorlagenauswahl). Darunter links
  der Baum in einem eigenen Panel mit Überschrift „Formulare“, rechts das
  Formular.
- Prozess-Auswahlfeld, „Neuer Prozess“, Prozessliste (als Liste wie in
  `src_old`), Baum und `FormView` sind einzelne Komponenten. Keine hält die
  Auswahl selbst; Prozess und Formular kommen über einen gemeinsamen Hook aus
  der URL. So kann die Anordnung (z. B. kompakte Prozessliste über dem Baum)
  ohne Umbau gewechselt werden. Die Vorlagenauswahl ist auch für STORY-015
  nutzbar.
- Ohne Patient zeigt die Seite die Meldung von `RequirePatient`.
- Hat der Patient keine Prozesse, zeigt die Seite den Hinweis „Noch keine
  Prozesse“ statt Baum und Formular; „Neuer Prozess“ in der Kopfzeile bleibt
  nutzbar.
- Feinheiten der Anordnung (Breiten, Einklappen des Baums, Symbole für den
  Speicherstatus) werden in TASK-067 mit dem Owner am Bildschirm geklärt.

## URL

- Ansichts-Parameter der Seite: `process` (process_value_id) und `form`
  (bei Hauptformularen die `form_id`, bei Unterformularen die
  `form_value_id`). Sie fallen beim Wechsel der Ansicht und beim
  Patientenwechsel weg.
- Ohne `process` wird der neueste Prozess gewählt. Ohne `form` das
  Hauptformular aus `current_step` (`form_position = current_step - 1`),
  wenn es aktiv ist, sonst das erste aktive.
- Jeder Wechsel von Prozess oder Formular ist ein eigener Verlaufseintrag;
  „Zurück“ führt zum vorherigen.
- Ein unbekannter `process` oder `form` zeigt einen Hinweis statt eines
  leeren Formulars.
- Ein neuer, noch nicht gespeicherter Prozess steht als
  `process=new&template=<process_id>` in der URL; „Neuer Prozess“ ist ein
  eigener Verlaufseintrag, `form` funktioniert wie sonst. Die
  `process_value_id` erzeugt die Seite intern, bei jedem Laden neu (unschädlich,
  weil noch nichts gespeichert ist); Neuladen zeigt wieder einen leeren neuen
  Prozess aus derselben Vorlage. `template` ist nur zusammen mit
  `process=new` gültig. Nach dem ersten Speichern wird die URL durch
  `process=<process_value_id>` ersetzt (kein neuer Verlaufseintrag, über
  `useNavigateUnguarded()`). So liest der gemeinsame Hook alles aus der URL.

## Neuer Prozess und neue Formulare

- Ein neuer Prozess bekommt seine `process_value_id` im Frontend; das
  Gerippe kommt aus der Vorlage mit leeren Formularen. Der Prozess wird erst
  mit dem ersten gespeicherten Formular im Backend angelegt.
- `is_new` ist nur beim ersten Speichern eines neuen Prozesses `true`
  (Backend: ein bestehender Prozess mit `is_new` und `current_step` ≠ 1 führt
  zu Fehler 51005).
- Klick auf ein leeres Hauptformular: Das Frontend legt aus der Vorlage ein
  leeres Formular an (mit Ja/Nein-Voreinstellung). Gespeichert wird es ohne
  `form_value_id`; das Backend vergibt sie (eine mitgeschickte, noch
  unbekannte `form_value_id` lehnt es mit Fehler 51006 ab).
- Entsteht beim Speichern ein neues Formular, wird das Gerippe neu geladen
  und der Knoten über seinen Schlüssel aus `form` wiedergefunden; die Ansicht
  springt nicht.

## Speichern und ungespeicherte Änderungen

- Speichern: Validierung; bei Fehlern wird nicht gespeichert, alle
  fehlerhaften Felder des Formulars werden rot markiert und zeigen ihren
  Fehlertext, auch solche, die noch nicht berührt wurden. Dazu ein kurzer
  Warn-Banner „Bitte prüfen Sie die markierten Felder“ (Ereignis, `warning`,
  4 s; ein neuer Versuch ersetzt ihn), wie `PatientForm` in `patient`
  (Regel 10.1). Kein Dialog und kein automatisches Scrollen.
  Backend-Fehler beim Speichern erscheinen als Dialog (Regel 10).
  Nach Erfolg gilt das Formular als gespeichert; das Formular wird neu
  geladen, damit Feld-IDs und vergebene Werte stimmen, und ein kurzer
  Erfolgs-Banner „Gespeichert“ erscheint (Ereignis, `success`, 4 s, wie
  `usePatientSave()` in `patient`; Regel 10.3). Er entsteht an einer Stelle,
  gemeinsam für Haupt- und Unterformulare.
- Baum und Formular zeigen, ob das aktuelle Formular gespeichert ist.
- Ungespeicherte Änderungen meldet die Seite dem Core mit
  `useUnsavedChanges(isDirty, { message, scope: "query" })` (TASK-074): dann
  hält der Core auch reine Query-Wechsel an (Patient, Prozess, Formular,
  Zurück). Navigiert die Seite bewusst selbst weiter, etwa nach dem
  Speichern oder nach einer eigenen Rückfrage, nutzt sie
  `useNavigateUnguarded()`, damit nicht ein zweites Mal gefragt wird; ein
  Zurücknehmen über `isDirty` reicht dafür nicht. Vorbild: die Stammdaten von
  `patient` (TASK-075).
- Altlasten aus `src_old`, die nicht übernommen werden: „Speichern und
  weiter“ ohne Warten aufs Speichern, doppeltes `setCurForm` mit
  gegensätzlichen Flags, wirkungsloses Entfernen der Feld-Erweiterungen,
  doppelte `updateFieldValue`. Weitere Funde beim Portieren werden dem Owner
  vorgelegt (Migrationsregel 2.2).

## Eindeutige Werte

- Beim ersten Fokus eines Felds mit `unique_fieldvalue` lädt die Seite die
  vergebenen Werte (`getFieldExtension`) und reicht sie über die Funktion an
  `FormView`; ein vergebener Wert macht das Feld ungültig und verhindert das
  Speichern. Nach dem Speichern werden die geladenen Werte verworfen.

## Test-IDs und Tests

- Test-IDs `process-manager.<element>` als Konstanten in
  `src/plugins/process-manager/testIds.ts`, exportiert über `index.ts`
  (Regel 7); für Baumknoten und Felder Funktionen mit dem Schlüssel als
  weiterem Teil.
- Reine Funktionen (Umrechnung, Validierung, Voreinstellung, Baum) mit
  Vitest, Test zuerst. Komponenten mit Vitest/Testing Library. Gesamtablauf
  als Selenium-Ablauf, sobald STORY-012 steht.

## Gesamtablauf der Story

1. Patient wählen, „Prozesse“ öffnen: der neueste Prozess ist gewählt, der
   Baum zeigt sein Gerippe.
2. Ein Formular im Baum anklicken, ausfüllen, speichern; neu laden: Prozess,
   Formular und Werte sind da.
3. Neuen Prozess aus einer Vorlage anlegen, erstes Formular speichern: der
   Prozess erscheint in der Auswahl, das Formular bleibt gewählt.
4. Pflichtfeld leer lassen und speichern: das Feld ist rot, ein Warn-Banner
   erscheint, nichts gespeichert.
5. Ungespeichert Patient wechseln oder „Zurück“: Rückfrage.
6. `process-manager` abschalten: App läuft.

## Nachweis

Die Abschlusskriterien von STORY-013 und ihrer Tasks TASK-063 bis TASK-069.
