# TASK-044 — Geteilte Tabelle in `src/shared`

## 2026-10-20 — Umsetzung

### Discussed

- Spaltenbreite: Verhalten des Vorbilds (`ensureFitsIfGap`: strecken, wenn Platz ist, sonst seitlich scrollen) statt `fitGridWidth`; der Parameter `sizingStrategy` fällt weg, kein alter Aufrufer setzte ihn.
- Zusatzparameter der alten Prozesstabelle (`searchPrefix`, z. B. `pid=<id>`): hat nur die Prozessübersicht gebraucht, in EPIC-002 vermerkt.
- ag-grid liest `localeText` nur beim Erzeugen (`@initial`), ein Sprachwechsel kann also nicht per Prop nachgezogen werden.

### Decided

- 2026-10-20: Standard-Adapter ohne Zusatzparameter; `createStandardAdapter({ table, columns? })`, Überschreiben je Spalte für `queryType`, `queryTable`, `queryPivot`.
- 2026-10-20: Der JSON-Filter wird als UTF-8 und dann Base64 kodiert (das alte `btoa` wirft bei Zeichen außerhalb von Latin-1); Rückfrage ans Backend-Team in NOTE-008, Punkt 8.
- 2026-10-20: Lokalisierung gleich mit: Paket `@ag-grid-community/locale` (freigegeben am 2026-10-20), die Facade wählt de, en oder fr nach der Sprache der App, sonst en; ein Sprachwechsel baut die Tabelle neu auf (Filter und Sortierung beginnen von vorn).
- 2026-10-20: Facade als Komponente `DataTable` mit Standardwerten; die Ladefunktion wird über `createLiveDatasource` ausgetauscht, ohne das Grid neu zu bauen. `columns` müssen zwischen Renderings gleich bleiben.
- 2026-10-20: Filter werden mit Übernehmen/Zurücksetzen bestätigt, damit der Server nicht je Tastendruck gefragt wird; Auswahlspalten (`choice`) haben den Textfilter mit `equals`, `notEqual`, `blank`, `notBlank`, weil der Set-Filter Enterprise ist.

### Open

- Die Tabelle ist nur in jsdom getestet (Mounten, Kopfzeilen, erste Seite, Datenquelle); Zeilen, Sortieren und Filter im echten Browser prüft erst die Selenium-Strecke von TASK-048.
- NOTE-008, Punkt 8: Bestätigung des Backend-Teams, dass der Filter als UTF-8 dekodiert wird.
