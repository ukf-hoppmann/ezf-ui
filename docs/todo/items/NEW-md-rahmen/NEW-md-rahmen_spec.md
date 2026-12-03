# NEW-md-rahmen — Spec: molecular-data: Plugin eintragen, Route „Genetics“ und Eintrag „Filter“

Übernommen aus der Spec von `STORY-026` (Stand 2026-12-03); dort stehen Ziel,
Abgrenzung, die gemeinsamen Regeln und die Abnahme der Story. Ab jetzt wird
hier weiterbesprochen. Architektur-Scope:
`docs/development/architecture/plugins/molecular-data.md`.

## Ziel

Das Plugin ist in der App eingetragen und per URL erreichbar, noch ohne
Ladefunktion. Die Seite „Filter“ enthält zunächst nur einen Platzhalter, der
Ladebereich folgt in `NEW-md-laden-seite`, die Filtermaske in `STORY-025`.

- Ordner `src/plugins/molecular-data/` (Gerüst liegt vor). `plugin.json`:
  `requires: ["patient"]`, `features: ["filter"]`.
- Definition wie `process-manager`: Texte de, en, fr (Namensraum
  `molecular-data`), eigene API (`molecular-data.api`), keine
  Kontext-Parameter.
- Beiträge:
  - `core.main`, Name `genetics`, Titel „Genetics“ in allen drei Sprachen,
    `layout: { header: true, sidebar: true }`, keine eigene Seite. Der Slot der
    Sidebar ist `molecular-data.genetics`.
  - `molecular-data.genetics`, Name `filter`, Titel „Filter“ (de, en, fr
    „Filter“/„Filter“/„Filtre“), `feature: "filter"`, Seite per Lazy-Import
    `pages/FilterPage`. In dieser Story enthält die Seite nur den Ladebereich;
    `STORY-025` ergänzt die Filtermaske darunter.
- Pfad der Seite: `viewPath("molecular-data", "filter", { ownerId: "molecular-data", name: "genetics" })`,
  also `/molecular-data/genetics/molecular-data/filter`. Pfade werden nie von
  Hand gebaut.
- Kopfbereich: Die Seite füllt ihn über `usePageHeader` mit dem Titel der
  Seite. Weitere Inhalte im Kopfbereich sind nicht Teil dieser Story.
- `public/plugins.json`: `"molecular-data": { "enabled": true, "features": { "filter": true } }`;
  Reihenfolge in `navigation["core.main"]` nach „Prozesse“, sofern die Datei
  eine Reihenfolge führt. `configs/plugins.example.json` entsprechend.
- Die App läuft mit abgeschaltetem `molecular-data` (Regel 1.4 von
  `plugins.md`); ohne `patient` ist `molecular-data` `blocked`.

## Tests

- Integration: Hauptroute und Eintrag erscheinen und sind per URL erreichbar;
  abgeschaltetes Plugin und abgeschaltetes Feature; `patient` aus →
  `molecular-data` `blocked`; ein Erweiterungs-Plugin hängt einen Eintrag in den
  Slot.

