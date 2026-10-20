# TASK-047 — Spec: Kern des Patienten-Plugins

Grundlage: Protokoll von TASK-001 (Themen A–F) und die Spec von STORY-006
(dort: Ziel, Umfang, Regeln für Plugins, die auf `patient` aufbauen,
Ausfallverhalten des Core, Altlasten). Freigegeben mit der Story-Spec am
2026-10-20.

## Ziel

Das Plugin `patient` unter `src/plugins/patient` kennt den aktuellen
Patienten und bietet ihn anderen Plugins an, noch ohne eigene Oberfläche
(Tab, Tabelle, Kopfzeile und Stammdaten folgen in TASK-048 bis TASK-050).

## Plugin

- `plugin.json` mit `requires: []`, Definition in `index.ts`, Texte in de, en,
  fr im Namespace `patient`, aktiv per `plugins.json`.
- Erklärt den Kontext-Parameter `piz` (Mechanismus aus TASK-046).
- Kein eigenes Store-Fach (`reducer`): Der Zustand kommt aus URL und
  API-Cache.

## Patientendaten

Der Typ `Patient` entspricht `IPatientCore` aus
`src_old/Redux/Entities/CorePatientEntities.ts`:

| Feld | Bedeutung |
|---|---|
| `id` | interne ID (UUID); Schlüssel für Backend-Aufrufe anderer Plugins |
| `first_name`, `last_name` | Name |
| `date_of_birth` | Geburtsdatum |
| `sex` | `m`, `f`, `u` |
| `primary_hospital_id` | PIZ; steht in der URL |
| `identifiers` | weitere Kennungen (`value`, `type`) |

Die Feldnamen folgen dem Backend und werden nicht umbenannt.

## API

Eigene API mit `createPluginApi` (Schlüssel `patient.api`). In dieser Task
nur der Endpunkt zum Laden eines Patienten zur PIZ: nach dem Vorbild von
`useGetPatientById` (`src_old/General/Queries/FetchPatient.ts`) über
`getPatientListWithParameters`, aber **exakt**: Filter
`primary_hospital_id` `equals` über den Adapter aus TASK-044 (Kriterium 7),
nicht `contains`.

- Kein Treffer → `notFound`; genau ein Treffer → `found`; mehrere Treffer →
  `error` (mit Log-Eintrag).
- Wertet das Backend `equals` nicht aus, ist eine Backend-Änderung nötig
  (EPIC-005); dann anhalten und den Projektverantwortlichen fragen.
- Tags der eigenen API (z. B. für den Patienten), damit spätere Mutationen
  (TASK-050, TASK-045) den Patienten neu laden.

## Öffentliche API (`index.ts`)

| Export | Art | Zweck |
|---|---|---|
| `useCurrentPatient()` | Hook (Zustand) | `{ status, patient? }`; `status`: `none` (keine `piz`), `loading`, `found` (mit `patient`), `notFound`, `error`. Bei gleicher PIZ aus dem Cache |
| `usePatientActions()` | Hook (Aktionen) | Patient wählen (setzt `piz` in der aktuellen Ansicht), Link auf eine Ansicht mit Patient bauen, Patient abwählen; die Funktionen bleiben über Renderings gleich. „Neuanlage öffnen“ kommt mit TASK-045 |
| `RequirePatient` | Komponente | zeigt den Inhalt nur bei `found`, sonst die Meldung des Zustands (siehe unten) |
| `Patient` | Typ | siehe oben |
| Test-IDs | Konstanten | `patient.<element>` (Regel 7.2) |

- Zustand und Aktionen sind getrennte Bündel, damit Nutzer einer Aktion nicht
  bei jedem Laden neu rendern.
- Kein React-Provider; Komponenten werden direkt exportiert.
- Wählen und Links laufen immer über den Link-Mechanismus des Core
  (TASK-046); `?piz` wird nirgends von Hand gebaut.
- **Vorgesehen, nicht in dieser Task:** `refreshPatient()` in
  `usePatientActions()` und eine Redux-Aktion `invalidatePatient(id)` zum
  Neuladen aus anderen Plugins; erst bei Bedarf.

## Meldungen von `RequirePatient`

| Zustand | Meldung |
|---|---|
| `none` | „Kein Patient gewählt“ mit Hinweis auf die Suche |
| `notFound` | „Patient nicht gefunden“ |
| `error` | „Patient konnte nicht geladen werden“ |
| `loading` | Ladeanzeige |

Texte in de, en, fr; genauer Wortlaut im Umsetzungsplan.

## Altlasten

Die Tabelle „Altlasten aus `src_old`“ der Spec von STORY-006 wird in dieser
Task unter „Legacy findings“ im Scope `migration` eingetragen.

## Nachweis

Die Abschlusskriterien von TASK-047. Für Kriterium 5 ein Test-Plugin in
`tests/` mit `requires: ["patient"]`.
