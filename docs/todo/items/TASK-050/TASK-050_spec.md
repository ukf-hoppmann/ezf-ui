# TASK-050 — Spec: Stammdaten anzeigen und bearbeiten

Grundlage: Spec von STORY-006 und Notizen dieser Task. Freigegeben mit der
Story-Spec am 2026-10-20; Bausteine der Maske entschieden am 2026-10-20.

## Ziel

Auf der Seite `patients` (TASK-048) zeigt `patient` neben der Tabelle die
Stammdaten des gewählten Patienten und lässt sie bearbeiten und speichern.
Mit dieser Task wird außerdem der Gesamtablauf der Story geprüft.

## Maske

- Felder wie in `src_old` (`PatientCoreDataView.tsx`,
  `PatientCoreToForm.ts`): Vorname, Nachname, Geburtsdatum, Geschlecht, PIZ;
  alle Pflichtfelder.
- Erscheint, wenn `useCurrentPatient()` `found` liefert; sonst bleibt der
  Platz leer oder zeigt einen Hinweis.
- Speichern über einen Endpunkt nach dem Vorbild `postPatientData`
  (`persistPatient`, Inhalt `{ is_new: false, patient_core }`). Danach laden
  über die Tags der eigenen API der aktuelle Patient und die Liste neu.
- Ändert sich beim Speichern die PIZ, wird mit der neuen PIZ navigiert.
- **Bausteine:** eigene, einfache Felder in `patient` auf MUI-Basis (Text,
  Datum als MUI-`TextField` vom Typ date wie in `src_old`, Auswahl für das
  Geschlecht), mit eigener Pflichtfeld-Prüfung und Fehleranzeige; keine neue
  Abhängigkeit. Die Maske wird so geschnitten, dass die Neuanlage (TASK-045)
  sie wiederverwendet. Sie nutzt keine Bausteine des ProcessManagers
  (`EntryFields`, `IFormField`, `FieldTypes`) und nichts aus `src/shared`
  außer der Tabelle. Ob gemeinsame Formular-Bausteine nach `src/shared`
  wandern, wird beim Neubau des ProcessManagers bewertet.

## Gesamtablauf der Story (Selenium)

1. Patient per Link `…?piz=` öffnen.
2. Neuladen: Patient bleibt gewählt.
3. Tab und Sidebar-Eintrag wechseln: `piz` bleibt, Ansichts-Parameter fallen
   weg.
4. Stammdaten ändern und speichern: Tabelle und Kopfzeile zeigen den neuen
   Stand.
5. `patient` abschalten: App läuft, abhängige Plugins sind inaktiv.

## Nachweis

Die Abschlusskriterien von TASK-050.
