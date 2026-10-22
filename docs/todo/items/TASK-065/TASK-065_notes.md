# TASK-065 — `FormView`, Feldtyp-Register und Feldkomponenten

## State

- `FormView` zeigt den Fehler eines Felds erst nach Berühren; `showAllErrors` zeigt alle (setzt TASK-068).
- Eindeutige Werte: `onFieldFocus` meldet das Betreten, `takenValues` liefert der Aufrufer; geladen wird erst in TASK-069.
- Auswahl und Ja/Nein sind vorerst native Selects in einer gemeinsamen Komponente `ChoiceField`; ob nativ oder MUI-Menü bleibt, entscheidet der Owner in der App (TASK-076).
- `src/shared`: nichts verschoben (Variante A).
- Keine offenen Punkte.

State confirmed after entry 2026-10-22 — Planung: Fehleranzeige, eindeutige Werte, Auswahlfelder, src/shared (5c516c748cef)

## 2026-10-22 — Planung: Fehleranzeige, eindeutige Werte, Auswahlfelder, src/shared

### Discussed

- Fehleranzeige: ein Feld zeigt seinen Fehler erst, wenn der Nutzer es verlassen oder geändert hat (wie `PatientForm`); mit `showAllErrors` zeigt `FormView` alle Fehler, das setzt TASK-068 nach einem fehlgeschlagenen Speichern.
- Eindeutige Werte: `FormView` lädt nichts selbst. Es meldet dem Aufrufer das erste Betreten eines Felds (`onFieldFocus`), der Aufrufer lädt die vergebenen Werte (TASK-069) und reicht sie als `takenValues` zurück. In TASK-065 gibt es nur die Schnittstelle.
- Auswahlfelder: native Selects wie das Geschlecht in `PatientForm` (geschlossen wie die übrigen MUI-Felder, aufgeklappt die Liste des Browsers) oder ein MUI-Menü (einheitlich auch aufgeklappt, aber schwerer per Test-ID und Selenium zu bedienen). Beide Feldtypen nutzen dieselbe Komponente `ChoiceField`, ein Umbau betrifft nur sie und ihre Tests.
- `src/shared`: A) nichts verschieben, beide Formulare bleiben getrennt; B) einen kleinen Baustein für die gemeinsamen Feld-Props nach `src/shared` heben und in `patient` und `FormView` nutzen.

### Decided

- 2026-10-22: Fehleranzeige wie vorgeschlagen (nach Berühren, `showAllErrors` für alle).
- 2026-10-22: `onFieldFocus` und `takenValues` wie vorgeschlagen; geladen wird erst in TASK-069.
- 2026-10-22: Die Auswahlfelder sind vorerst nativ gebaut. Ob nativ oder MUI-Menü bleibt, entscheidet der Owner in der laufenden App (TASK-076, blockiert den Abschluss von STORY-013), weil die aufgeklappte Liste optisch vom Rest abweichen kann.
- 2026-10-22: `src/shared`: Variante A, nichts wird verschoben, weil wenig Code gemeinsam ist und der Umbau von `patient` Risiko ohne Nutzen brächte (Kriterium 6 von TASK-065 damit entschieden).
