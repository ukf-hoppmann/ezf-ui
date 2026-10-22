# STORY-015 — Spec: Prozessübersicht

Grundlage: Notizen von EPIC-002 (2026-10-20 „Zusatzparameter der
Prozesstabelle“, 2026-10-22) und Spec von STORY-013. Vorbild im alten Code:
`src_old/Views/PatientManager/Overview/ProcessOverview/`
(`ProcessOverviewMainView.tsx`, `ProcessOverviewHeader.tsx`,
`PrepareColumnDefinitions.ts`) und
`src_old/Views/Basics/BasicElements/BaseTable/Filter/AgGridFilterAdapter.ts`.

## Ziel

Ein zweiter Sidebar-Eintrag des Plugins `process-manager` zeigt alle
Patienten zu einer Prozessvorlage als Tabelle mit einer Spalte je Feld.

## Voraussetzungen

Aus STORY-013 werden gebraucht: Plugin und API (TASK-063), Vorlagenauswahl
(TASK-063), Datenmodell und Feldtypen (TASK-064). Die Story kann nach diesen
Tasks jederzeit eingeschoben werden.

## Seite

- Eintrag `process-overview` („Prozessübersicht“) im Slot
  `patient.overview`, Seite per Lazy-Import. Er gehört zum Feature
  `process-overview`; die Bindung macht TASK-062 (siehe Spec von STORY-013,
  „Features“).
- Kopfzeile (`usePageHeader`): Vorlagenauswahl (dieselbe Komponente wie
  „Neuer Prozess“, hier mit vollständiger Vorlage samt Formularen und Feldern)
  und die Liste der Formulare zum Ein- und Ausblenden.
- Die gewählte Vorlage ist Ansichts-Parameter `template` (process_id), damit
  Neuladen und Zurück funktionieren; ausgeblendete Formulare bleiben im
  Zustand der Seite.
- Ohne gewählte Vorlage zeigt die Seite einen Hinweis statt der Tabelle.

## Tabelle

- Geteilte Tabelle aus `src/shared` mit Backend-Adapter wie die
  Patiententabelle, Endpunkte `getViewByProcessId` (Zeilen) und
  `getViewByProcessIdRowCount` (Anzahl).
- Die geteilte Tabelle bekommt feste Zusatzparameter, die jede Anfrage
  mitschickt; hier `pid=<process_id>`. Die Patiententabelle bleibt
  unverändert. Ob die Spalten mit eigenen Abfragetypen (`queryType: "id"`,
  `queryTable` in `src_old`) über das Überschreiben je Spalte reichen, wird in
  TASK-072 geprüft und gegebenenfalls dem Owner vorgelegt.
- Spalten: PIZ, Vorname, Nachname, Geburtsdatum, Geschlecht (Texte über
  i18n, nicht fest englisch), dann je aktivem Formular der Vorlage je Feld
  eine Spalte mit dem Feld-Label. Typ der Spalte nach Feldtyp: Datum und
  Datum+Zeit als Datum, Ganzzahl und Kommazahl als Zahl, Auswahl als Auswahl,
  Ja/Nein als Ja/Nein, sonst Text.
- Wert einer Feldspalte: aus `fieldsByForm` der Zeile das Feld mit der
  `field_id` der Spalte.
- Ausgeblendete Formulare fehlen mit allen ihren Spalten.

## Patient wählen

- Klick auf eine Zeile wählt den Patienten über `usePatientActions` von
  `patient` (`selectPatient(piz)`), die Seite bleibt.
- Doppelklick öffnet die Seite „Prozesse“ dieses Patienten (Link über
  `linkToPatient` mit dem Ziel `processes`), wie der Sprung in die
  Detailansicht in `src_old`.
- Features hängen nicht voneinander ab (Regel 3.6): Ist das Feature
  `processes` aus, gibt es die Seite „Prozesse“ nicht. Dann wirkt der
  Doppelklick wie der einfache Klick. Die Prüfung über `useFeature("processes")`
  kommt mit TASK-062; bis dahin ist `processes` immer aktiv.

## Test-IDs und Tests

- Test-IDs nach Regel 7 im Namensraum `process-manager` (Vorlagenauswahl,
  Formular-Schalter je `form_id`, Tabelle). Zellen der Tabelle über die
  stabilen Attribute der Tabelle unter einem Element mit Test-ID (Regel 7.4).
- Spaltenaufbau aus einer Vorlage als reine Funktion mit Vitest, Test zuerst;
  Zusatzparameter der geteilten Tabelle mit Vitest.

## Gesamtablauf der Story

1. „Prozessübersicht“ öffnen, Vorlage wählen: Tabelle mit Patienten- und
   Feldspalten; neu laden: Vorlage bleibt gewählt.
2. Filtern auf ein Feld: das Backend liefert nur passende Zeilen.
3. Ein Formular ausblenden: seine Spalten verschwinden.
4. Zeile anklicken: der Patient ist gewählt; Doppelklick: „Prozesse“ dieses
   Patienten.

## Nachweis

Die Abschlusskriterien von STORY-015, TASK-072 und TASK-073.
