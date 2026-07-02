# Wartbarkeits- und Aufraeum-Audit: Architekturbericht

Stand: 2026-06-30

Dieser Bericht beschreibt die aktuelle Struktur und eine sinnvolle Zielrichtung fuer wartbareren Code. Er ist bewusst kein Security- und kein Testabdeckungs-Audit.

## Aktuelle Struktur

Die App startet aktuell direkt in `src/main.tsx`: React Root, Redux Provider, MUI Box und `RouterProvider` werden dort aufgebaut. `src/App.tsx` existiert parallel, wird aber nicht mehr als Entrypoint genutzt.

Routing und Navigation liegen in `src/Views/Basics/Navigation`. `Routes.tsx` definiert die Route-Konfiguration, `NavigationBar.tsx` liest dieselbe Route-Liste fuer Tabs. Die wichtigsten fachlichen Views sind Patient Overview, Patient Detail/Process Manager und Process Builder.

Redux buendelt App-weite Zustaende: aktuelle Patient-/Process-/Form-Auswahl, Auth, Theme, Modals und RTK-Query APIs. Der Process Builder verwendet zusaetzlich einen eigenen React Context mit eigenem Prozessbaum- und Formularzustand.

Die Tabelle ist als generische `BaseTable` gebaut, ist aber eng an AG Grid, RTK-Query-Trigger und das Backend-Filterformat gekoppelt. Es gibt eine produktive alte Filterlogik und eine ungenutzte neuere typisierte Filterstruktur.

## Hauptprobleme in der Architektur

### 1. Mehrere Quellen der Wahrheit fuer Prozess-/Formularzustand

Der Patient/Process-Flow nutzt Redux fuer `curProcess`, `curForm`, `childForms` und Persistenzstatus. Der Process Builder nutzt `ProcessBuilderContext` fuer `processTemplate`, `curFormTemplate`, Navigation, Feldoperationen und Preview.

Das ist nicht automatisch falsch, aber die Grenzen sind aktuell nicht klar genug. Beide Welten modellieren Prozessbaeume und Formularoperationen, aber mit unterschiedlichen APIs und Speicherorten.

Zielbild:
- Redux bleibt fuer app-weite, route-uebergreifende Patient-/Process-Auswahl und Serverdaten.
- Process Builder bekommt einen klar abgegrenzten lokalen Editor-State.
- Prozessbaum-Operationen werden als reine Funktionen/Reducer modelliert und koennen von Context oder Redux unabhaengig getestet/verwendet werden.

### 2. Provider und Utility-Dateien tragen zu viele Verantwortungen

`ProcessBuilderContext.tsx` ist ein zentraler Hotspot: Prozesswechsel, Formularnavigation, Feldoptionen, Field-Move, Remove, Persist und Preview liegen in einer Datei. `TemplateLoader.tsx` mischt API-Parameter, rekursive Hydration und UI.

Zielbild:
- `ProcessBuilderContext` stellt nur State und Actions bereit.
- Tree-Manipulation liegt in reinen Domain-Funktionen.
- Template-Hydration liegt in einem Service oder Hook.
- UI-Komponenten rendern Auswahl, Felder und Buttons, bauen aber keine komplexen Backend-Objekte selbst zusammen.

### 3. React-Regeln sind an mehreren Stellen strukturell verletzt

Die Hook-Befunde sind keine reine Lint-Kosmetik. Bedingte `useDraggable`-Aufrufe, Hooks in normalen Helper-Funktionen und Komponenten, die innerhalb anderer Komponenten definiert werden, zeigen unklare Grenzen zwischen Component, Hook und Helper.

Zielbild:
- Funktionen mit Hooks sind React-Komponenten oder `use...` Hooks.
- Pure Helper bekommen Werte als Parameter und rufen keine Hooks.
- Wiederverwendete UI-Subkomponenten liegen auf Modulebene.
- Abgeleiteter State wird direkt berechnet, nicht ueber Effekte synchronisiert.

### 4. Table/Filter-Layer ist fachlich wichtig, aber uneinheitlich

`BaseTable` ist ein zentraler Infrastrukturbaustein fuer Uebersichten. Gleichzeitig enthaelt der Bereich zwei Filter-Modelle:
- `JsonFilterBuilder.ts` ist produktiv aktiv.
- `Filter/AgGridFilterAdapter.ts` und `TableFilterJsonBuilder.ts` wirken wie eine neuere, typisierte Migration, sind aber nicht angeschlossen.

Zielbild:
- AG-Grid-spezifische Inputs werden in einem Adapter normalisiert.
- Backend-Filter-JSON wird in genau einem Builder erzeugt.
- `BaseTable` kennt nur die abstrakte Query-Funktion oder einen klar typisierten Adapter, nicht mehrere parallele Builder.

### 5. Test-Infrastruktur ist Teil des produktiven Build-Graphs

Produktionskomponenten importieren `SeleniumIds` aus `src/Tests`. Die IDs selbst sind legitim, aber ihr Speicherort macht `src/Tests` zu einer produktiven Abhaengigkeit.

Zielbild:
- Stabile UI-Test-IDs liegen in einem neutralen shared Modul.
- Tests importieren dieselben IDs aus diesem Modul.
- Produktiver Code importiert nicht aus `src/Tests`.

### 6. Dokumentation und Tooling zeigen historische Schichten

README ist noch das Vite-Template. `script_collections.txt` enthaelt wichtige Kommandos, ist aber kein gepflegtes Setup-Dokument. Diagramme referenzieren teils alte Struktur. `rollup-plugin-visualizer` ist immer in der Vite-Basiskonfiguration aktiv und erzeugt lokale Analyseartefakte.

Zielbild:
- README ist die Einstiegsschicht fuer Entwickler.
- Diagramme werden nach Struktur-Cleanup aktualisiert oder entfernt.
- Analyseartefakte werden bewusst per Flag erzeugt, nicht als Nebenprodukt jedes Builds.

## Empfohlene Zielstruktur

Eine pragmatische Zielstruktur waere:

- App Shell: Entrypoint, Provider, Routing, Root Layout.
- Shared UI: BaseTable, Sidebar, Modal-Basis, Navigation-Bausteine.
- Patient Domain: Patient Overview, Patient Core Data, Patient Detail.
- Process Manager Domain: Prozessliste, Formular-Stepper, rekursive Formularwerte.
- Process Builder Domain: Template-Editor, Builder-Context, pure Tree-Operationen.
- Infrastructure: RTK-Query APIs, DTOs/Entities, Logger, Config, Test-ID-Konstanten.

Die wichtigste Grenze ist nicht der Ordnername, sondern die Richtung der Abhaengigkeiten:
- Domain-UI darf shared UI und Infrastructure nutzen.
- Shared UI darf keine fachlichen Patient-/Process-Details kennen.
- Infrastructure darf nicht aus Views importieren.
- Produktiver Code darf nicht aus `src/Tests` importieren.

## Empfohlene Refactor-Reihenfolge

1. Sichere Loesch-/Artefaktkandidaten klaeren: `App.tsx`, `App.css`, leere BED-Datei, lokale ignorierte Artefakte.
2. Produktionscode von `src/Tests` entkoppeln, ohne ID-Werte zu aendern.
3. Filter-Pipeline-Entscheidung treffen und danach alte oder neue Filterstruktur entfernen.
4. React-Hook-Regelverletzungen korrigieren, beginnend mit Builder-Fields und Hook-in-Helper-Mustern.
5. `ProcessBuilderContext` und `TemplateLoader` schrittweise entflechten.
6. README und Diagramme erst nach den strukturellen Entscheidungen aktualisieren.

## Annahmen

- `vite-env.d.ts` bleibt erhalten.
- `mochawesome` bleibt vorerst erhalten, weil Workflow und Mocha-Konfiguration darauf verweisen.
- `@emotion/styled` bleibt erhalten, solange MUI es als Peer/Runtime-Abhaengigkeit nutzt.
- Dependency-Cleanup erfolgt paketweise und nicht zusammen mit Architektur-Refactors.
