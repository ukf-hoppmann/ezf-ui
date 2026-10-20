# TASK-048 — Spec: Übersicht und Patiententabelle

Grundlage: Protokoll von TASK-001 (Thema D4a) und die Spec von STORY-006.
Freigegeben mit der Story-Spec am 2026-10-20.

## Ziel

`patient` bekommt seine erste Oberfläche: den Tab „Übersicht“ mit Sidebar und
darin die Patientenliste. Ein Klick auf eine Zeile wählt den Patienten.

## Beiträge

| Beitrag | Stelle | Name | Einstellungen |
|---|---|---|---|
| Tab „Übersicht“ | `core.main` | `overview` | `layout: { header: true, sidebar: true }` |
| Eintrag „Patienten“ | `patient.overview` | `patients` | Seite mit der Tabelle |

- Adresse der Liste: `/patient/overview/patient/patients`, mit gewähltem
  Patienten `…?piz=05687261`.
- Andere Plugins mit `requires: ["patient"]` hängen weitere Einträge in
  `patient.overview` ein (z. B. später der ProcessManager „Prozesse“).
- Die Kopfzeile der Seite füllt TASK-049; bis dahin bleibt sie leer.

## Patiententabelle

- Über die Facade aus TASK-044 mit dem Standard-Adapter.
- Spalten wie in `src_old` (`PatientTable.tsx`): PIZ (`primary_hospital_id`),
  Vorname, Nachname, Geburtsdatum (Datum), Geschlecht.
- Endpunkte: Zeilen und Anzahl nach dem Vorbild `getPatientView` und
  `getPatientViewCount` (`src_old/Redux/Api/PatientManager/PatientManagerApi.ts`),
  in der API von `patient`, mit Tag für die Liste.
- Laden in Seiten vom Server, Sortieren und Spaltenfilter (Tabelle aus
  TASK-044).
- Ein Klick auf eine Zeile wählt den Patienten über `usePatientActions()`
  (TASK-047); die gewählte Zeile ist hervorgehoben.
- Platz neben der Tabelle für die Stammdaten (TASK-050) ist vorgesehen; bis
  dahin nimmt die Tabelle die ganze Breite ein.
- Test-IDs für Seite und Tabelle (`patient.<element>`), Zellen nach Regel 7.4.

## Nachweis

Die Abschlusskriterien von TASK-048; der Ablauf „Tab öffnen, Zeile anklicken,
Neuladen, Patient weiter gewählt“ mit Selenium.
