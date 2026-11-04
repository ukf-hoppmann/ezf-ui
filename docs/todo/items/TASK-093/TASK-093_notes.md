# TASK-093 — Builder: Vorlagenmodell als reine Funktionen

## State

- Goal/Status: Umgesetzt und geprüft (93 Tests, `tsc`, `eslint`); wartet auf Bestätigung durch den Owner (2026-11-04).
- Next step: Owner bestätigt; `TASK-094` nutzt das Modell zum Laden und Speichern.
- Open:
  - Bedeutung von `value.inactive` bei `child_formvalue_label` ist angenommen (die übrigen aktiven Felder des Unterformulars); in `TASK-094` und `TASK-096` mit dem Backend abgleichen (2026-11-04)
  - Doppelte Labels unter entfernten Elementen werden vor dem Speichern nicht geprüft; das Backend prüft; bei `STORY-020` (entfernte Elemente anzeigen) neu bewerten (2026-11-04)
- Decided:
  - Änderungsfunktionen nehmen fertig erzeugte Elemente (`newField`, `newForm`, `newEnumOption`), damit der Aufrufer die ID kennt (2026-11-04)
  - Umsortieren vergibt die bisherigen Positionen der aktiven Elemente neu; inaktive behalten ihre Position, ein wiederhergestelltes Element kehrt an seinen Platz zurück (2026-11-04)
  - `numberForSave` nummeriert aktive Elemente ab 0 und stellt sie vor die inaktiven, die ihre Position behalten (Spec 5.3) (2026-11-04)
  - `validateTemplate` prüft nur aktive Elemente, je Element ein Grund in der Reihenfolge leer, Trenner, doppelt (2026-11-04)
  - Das Label eines Subformulars folgt dem Label seines Feldes (`setFieldLabel`, `buildNames`); Hauptformulare werden über `renameMainForm`, `removeForm` und `restoreForm` bearbeitet, Unterformulare nur über ihr Feld (2026-11-04)
  - Fehler (unbekannte ID, Verschieben in sich selbst oder in ein inaktives Formular) werfen eine `Error` mit klarer Meldung; die UI verhindert sie schon vorher (2026-11-04)
- References: Spec STORY-017 (Abschnitt 5); `src/plugins/process-builder/model/`; Tests unter `tests/implementation/unit/plugins/process-builder/model/`

State confirmed after entry 2026-11-04 — Umsetzung und Entscheidungen (e72b42ca7b8c)

## 2026-11-04 — Umsetzung und Entscheidungen

### Discussed

- Wie die Änderungsfunktionen neue Elemente aufnehmen: entweder erzeugen sie selbst (dann kennt der Aufrufer die ID nicht) oder sie bekommen das Element (reine Funktionen, ID bekannt).
- Wie Positionen beim Umsortieren mit inaktiven Elementen bleiben: Neu nummerieren aller Elemente würde den alten Platz entfernter Elemente zerstören.
- Ob die Prüfung vor dem Speichern auch entfernte Elemente erfasst: Der Nutzer kann sie bis `STORY-020` nicht sehen und deshalb nicht beheben.

### Decided

- Elemente werden übergeben; Positionen werden unter den aktiven Elementen neu verteilt; geprüft werden nur aktive Elemente. Weitere Einzelheiten stehen im Kopf.
- Test zuerst: Die Testdateien entstanden vor den Modulen und schlugen aus dem erwarteten Grund fehl (Module fehlten).

### Open

- Siehe Kopf: `value.inactive` bei `child_formvalue_label` und die Prüfung entfernter Elemente.
