# TASK-134 — Patient: Slot `patient.row-actions` und Aktionsspalte

## State

- Goal/Status: Umgesetzt (§1–§4); Lint, Build und Tests grün; wartet auf Bestätigung.
- Next step: Owner bestätigt; danach TASK-135.
- Open:
  - Keine.
- Decided:
  - `edit`-Konstanten (`editParameter`, `editParameterValue`) in `rowActions/editParameter.ts`, von Hook und `editAction` genutzt; die Definition bleibt leicht (2026-12-07)
  - `CoreDataEditing.edit` entfällt, die Aktion `edit` läuft über Link und `navigate` (2026-12-07)
  - Prüffunktion heißt `isPatientRowAction(action): boolean`; Warnung je Beitrag einmal über ein `WeakSet` (2026-12-07)
  - Der `href` eines Icons entsteht beim Zeichnen der Zeile; der Klick baut den Link neu (aktuelle Adresse) (2026-12-07)
- References: STORY-033 (Spec Teil 2); TASK-133; TASK-135

State confirmed after entry 2026-12-07 — Umsetzung

State confirmed after entry 2026-12-07 — Umsetzung (776ba16cbc22)

## 2026-12-07 — Umsetzung

### Abweichungen vom Plan

- Die drei Tests in `useCoreDataEditing.test.tsx` zu `edit(piz)` entfielen mit der Funktion; ihr Verhalten (Rückfrage beim Stift einer anderen Zeile, keine Rückfrage beim Stift des gerade bearbeiteten Patienten) deckt `PatientsPage.test.tsx` ab.
- Der Stift des gerade bearbeiteten Patienten geht jetzt über `navigate` statt `useNavigateUnguarded`; die Adresse bleibt gleich, daher fragt der Guard nicht.
- Der `href` kann bei geänderter Adresse veralteter sein als der Klick (Spaltendefinitionen bleiben stabil); nur für Mittelklick/neuer Tab relevant.
- Die Kopfzeile der Tabelle hat nun immer eine leere erste Spalte (der Stift ist immer da); der Test der Spaltenköpfe wurde angepasst.
- Versionsentscheidung (SemVer-Modul ist aus): nicht nötig.
