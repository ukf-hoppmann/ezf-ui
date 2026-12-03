# NEW-md-doku — Spec: molecular-data: Dokumentation und Gesamtprüfung

Übernommen aus der Spec von `STORY-026` (Stand 2026-12-03); dort stehen Ziel,
Abgrenzung, die gemeinsamen Regeln und die Abnahme der Story. Ab jetzt wird
hier weiterbesprochen. Architektur-Scope:
`docs/development/architecture/plugins/molecular-data.md`.

## Ziel

Architektur, Verantwortlichkeiten, Interface-Dokus und Techdocs entsprechen
dem umgesetzten Stand; das Plugin ist als Ganzes gegen die Abnahme von
`STORY-026` geprüft. Die Tests der einzelnen Teile liegen bei deren Tasks;
hier läuft die Gesamtprüfung (Hauptroute bis Laden gegen ein gemocktes Backend,
abgeschaltetes `molecular-data` und `patient`).

## Doku

- Interface-Doku: der Katalog `docs/development/interfaces/plugins/molecular-data.md`
  und die Scope-Zeile (Pflichtlektüre) sind am 2026-11-30 mit den Zeilen
  „planned“ angelegt; die Umsetzung macht sie zu Stand und ergänzt die
  Interface-Dokus der Bausteine. Gleiches gilt für `PatientSearch`
  (`interfaces/plugins/patient*`) und `setupListeners` (`interfaces/core/store.md`).
- Verantwortlichkeiten in `plugins.md` (Zeilen `molecular-data` und
  `PatientSearch`) und im Scope `molecular-data` sind am 2026-11-30 angelegt.
- Technische Doku (`docs/techdocs/`) nach den Regeln von `techdocs`.

