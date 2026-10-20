# TASK-044 — Spec: Geteilte Tabelle in `src/shared`

Grundlage: Protokoll von TASK-001 (2026-10-19, „Geteilte Tabelle“) und die
Spec von STORY-006. Freigegeben mit der Story-Spec am 2026-10-20.

## Ziel

Eine domänenfreie Tabelle auf Basis von ag-grid, ein Standard-Adapter für das
heutige Backend und eine Facade, über die man die Tabelle bezieht. Es ist der
erste Inhalt von `src/shared`. Erster Nutzer ist die Patiententabelle
(TASK-048); die exakte PIZ-Suche (TASK-047) und das Suchfeld (TASK-049) nutzen
den Adapter ohne Tabelle.

## Rahmen

- `src/shared` importiert nur Fremdbibliotheken (Regel 1.2), hält keinen
  globalen Store-Zustand (Regel 5.2) und gibt alles über `src/shared/index.ts`
  frei (Regel 2.1).
- Neue Abhängigkeiten, freigegeben am 2026-10-19 (Regel 9), beide Laufzeit:
  `ag-grid-community`, `ag-grid-react`.
- Test-IDs: Die Tabelle trägt eine Test-ID ihres Nutzers; Zellen werden über
  die stabilen Attribute von ag-grid (`col-id`, `row-index`) unterhalb dieser
  ID gewählt (Regel 7.4).

## Vorbild in `src_old`

`src_old/Views/Basics/BasicElements/BaseTable/`:

- `BaseTable.tsx`: ag-grid mit `rowModelType="infinite"`, Paginierung,
  Blockgröße 100, Einzelauswahl per Klick, Textauswahl in Zellen, Spalten
  füllen die Breite, wenn Platz ist (`ensureFitsIfGap`). Lädt je Block erst die
  Anzahl, dann die Zeilen; bei Anzahl 0 eine leere Liste.
- `Filter/AgGridFilterAdapter.ts`, `Filter/TableFilterJsonBuilder.ts`,
  `Filter/FilterHelper.ts`, `Filter/FilterTypesAndInterfaces.ts`: übersetzen
  Filter, Sortierung und Zeilenbereich von ag-grid in das JSON-Filterformat
  des Backends (`table=<Tabelle>&filter=<Base64(JSON)>`), je Spalte mit
  `queryType`, `queryTable`, `queryPivot` und Backend-Feldtyp. Operatoren:
  Text `contains`, `notContains`, `equals`, `notEqual`, `startsWith`,
  `endsWith`; Zahl und Datum `equals`, `notEqual`, `lessThan`, `greaterThan`
  (Zahl auch `…OrEqual`), `inRange`; dazu `blank`, `notBlank`.

Diese Teile waren an die App gebunden: `FieldTypes` aus den Prozess-Entitäten,
`getAgGridTheme` aus dem Redux-Styling, RTK-Query-Trigger als Props. Das fällt
weg.

## Bausteine

| Baustein | Aufgabe |
|---|---|
| **Tabelle** | zeigt Zeilen, lädt seitenweise über eine übergebene Ladefunktion, Sortieren und Spaltenfilter, Klick auf eine Zeile meldet die Zeile; kennt weder Backend-Format noch Store noch Core |
| **Neutrale Anfrage** | was die Tabelle von der Ladefunktion will: Zeilenbereich (von, bis), Sortierung je Spalte, Filter je Spalte (Operator, Wert), unabhängig von ag-grid und vom Backend |
| **Spaltentypen** | eigene Typen der Tabelle (z. B. Text, Zahl, Datum, Auswahl); bestimmen Filter-Operatoren und Anzeige; ersetzen `FieldTypes` |
| **Adapter** | übersetzt eine neutrale Anfrage samt Spaltenbeschreibung in das Backend-Format; enthält das Backend-Wissen (Tabelle, `queryType`, `queryPivot`, Backend-Feldtyp je Spalte) |
| **Standard-Adapter** | der Adapter für das heutige Backend (JSON-Filter, Base64) |
| **Facade** | Einstieg für Nutzer: setzt den Standard-Adapter, Nutzer geben nur an, was abweicht |
| **Theme** | Farben aus dem MUI-Theme (`useTheme`), abgebildet auf `themeMaterial.withParams(…)`; folgt hell und dunkel |

- **Adapter ohne Tabelle:** Die Übersetzung „Filter → Backend-Format“ ist
  auch allein nutzbar, z. B. „`primary_hospital_id` gleich `05687261`“ oder
  Teiltreffer über mehrere Felder mit ODER-Verknüpfung (Kriterium 7).
- **Form der Facade:** eine Komponente mit Standardwerten oder ein Hook, der
  nur Einstellungen liefert; in keinem Fall ein Hook, der eine Komponente
  erzeugt (sonst wird die Tabelle bei jedem Rendern neu aufgebaut). Die Wahl
  trifft der Umsetzungsplan.
- **Spätere Laufzeit-Wahl des Backends:** nicht Teil dieser Task; möglich über
  einen React-Context aus `src/shared`, den der Core setzt, ohne dass sich
  Nutzer ändern.

## Nachweis

Die Abschlusskriterien von TASK-044, mit Vitest: Übersetzung des
Standard-Adapters (Filter, Sortierung, Zeilenbereich, ODER über mehrere
Felder), Laden in Seiten mit Anzahl 0 und >0, Tabelle mit einem abweichenden
Adapter, Facade ohne Neuaufbau beim erneuten Rendern.

## Nicht Teil

- Spalten und Endpunkte der Patiententabelle (TASK-048).
- Formular-Bausteine (offen in TASK-050).
