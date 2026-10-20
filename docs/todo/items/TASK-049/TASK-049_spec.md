# TASK-049 — Spec: Felder für die Kopfzeile

Grundlage: Protokoll von TASK-001 (Thema D4b) und die Spec von STORY-006.
Freigegeben mit der Story-Spec am 2026-10-20.

## Ziel

`patient` exportiert zwei Felder für Kopfzeilen und setzt sie auf seinen
eigenen Seiten ein. Andere Plugins übernehmen sie in ihre Kopfzeile.

## Felder

| Komponente | Zeigt | Vorbild in `src_old` |
|---|---|---|
| `CurrentPatientField` | den aktuellen Patienten mit Name und PIZ; je Zustand von `useCurrentPatient()` (z. B. leer bei `none`, Ladeanzeige bei `loading`, Hinweis bei `notFound` und `error`) | `CurrentPatientField.tsx` in `DetailOverviewHeaderElements/` |
| `PatientSearchField` | Suche mit Teiltreffern in PIZ, Vor- und Nachname (ODER-verknüpft), Liste zur Auswahl; die Auswahl wählt den Patienten über `usePatientActions()` | `SearchPatientField.tsx` in `DetailOverviewHeaderElements/` |

- Die Suche nutzt einen eigenen Endpunkt der API von `patient` nach dem
  Vorbild `getPatientListWithParameters`; den Filter baut der Adapter aus
  TASK-044 (Kriterium 7).
- Beide werden einzeln über `index.ts` exportiert, direkt als Komponenten,
  nicht über einen Hook.
- Auf den Seiten von `patient` steht in der Kopfzeile (über
  `usePageHeader`): „Neuer Patient“, `CurrentPatientField`,
  `PatientSearchField`. „Neuer Patient“ ist bis TASK-045 ohne Funktion oder
  ausgeblendet; die Entscheidung trifft der Umsetzungsplan.
- Test-IDs `patient.<element>` für beide Felder und die Einträge der
  Auswahlliste.

## Nachweis

Die Abschlusskriterien von TASK-049.
