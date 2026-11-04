# TASK-093 — Builder: Vorlagenmodell als reine Funktionen

## State

- Goal/Status: Umgesetzt und geprüft (98 Tests, `tsc`, `eslint`); wartet auf Bestätigung durch den Owner (2026-11-04).
- Next step: Owner bestätigt; `TASK-094` nutzt das Modell zum Laden und Speichern.
- Open:
  - Ein doppeltes Label zwischen zwei entfernten Elementen blockiert das Speichern, obwohl der Nutzer sie bis `STORY-020` nicht sieht (2026-11-04)
- Decided:
  - Änderungsfunktionen nehmen fertig erzeugte Elemente (`newField`, `newForm`, `newEnumOption`), damit der Aufrufer die ID kennt (2026-11-04)
  - Umsortieren vergibt die bisherigen Positionen der aktiven Elemente neu; inaktive behalten ihre Position, ein wiederhergestelltes Element kehrt an seinen Platz zurück (2026-11-04)
  - `numberForSave` nummeriert aktive Elemente ab 0 und stellt sie vor die inaktiven, die ihre Position behalten (Spec 5.3) (2026-11-04)
  - `validateTemplate`: leer und Trenner nur bei aktiven Elementen; doppelte Labels unter allen Geschwistern eines Formulars, entfernte eingeschlossen, weil das Backend uns auch inaktive Elemente liefert und deren Namen mit gebildet werden (Owner, 2026-11-04)
  - `setChildLabelFields`: `value.active` = gewählte Felder in der gewählten Reihenfolge, `value.inactive` = früher gewählte, jetzt abgewählte Felder (nichts wird gelöscht); so ist es auch in `src_old` (2026-11-04)
  - Das Label eines Subformulars folgt dem Label seines Feldes (`setFieldLabel`, `buildNames`); Hauptformulare werden über `renameMainForm`, `removeForm` und `restoreForm` bearbeitet, Unterformulare nur über ihr Feld (2026-11-04)
  - Fehler (unbekannte ID, Verschieben in sich selbst oder in ein inaktives Formular) werfen eine `Error` mit klarer Meldung; die UI verhindert sie schon vorher (2026-11-04)
- References: Spec STORY-017 (Abschnitt 5); `src/plugins/process-builder/model/`; Tests unter `tests/implementation/unit/plugins/process-builder/model/`

State confirmed after entry 2026-11-04 — Rückfragen des Owners: entfernte Elemente und `value.inactive` (46de7eab572b)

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

## 2026-11-04 — Rückfragen des Owners: entfernte Elemente und `value.inactive`

### Discussed

- Warum die Prüfung entfernte Elemente ausließ: Ich nahm an, der Nutzer könne einen Verstoß unter entfernten Elementen bis `STORY-020` nicht sehen und deshalb nicht beheben. Der Owner: Das Backend liefert dem Builder auch inaktive Elemente, also lässt sich gegen alle Labels innerhalb eines Formulars prüfen.
- `value.inactive` bei „Label des Eintrags“: Ich hatte angenommen, es enthalte die übrigen Felder des Unterformulars. `src_old` (`setFieldOptionValue`) zeigt: `active` sind die gewählten Felder, `inactive` die früher gewählten und wieder abgewählten.

### Decided

- Doppelte Labels werden unter allen Geschwistern geprüft, entfernte eingeschlossen; Leerheit und Trenner bleiben auf aktive Elemente beschränkt (Owner).
- `setChildLabelFields` folgt der Bedeutung aus `src_old`.

### Open

- Ein Duplikat zweier entfernter Elemente blockiert das Speichern, ohne dass der Nutzer es sieht; löst sich mit `STORY-020`, bis dahin zeigt die Meldung nur die ID.

Open from 2026-11-04 (`value.inactive`) resolved: siehe oben. Open from 2026-11-04 (entfernte Elemente) resolved: geprüft.
