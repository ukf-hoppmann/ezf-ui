# TASK-054 — Spec: Schutz vor Datenverlust beim Seitenwechsel

## Zweck

Ein Wechsel von Tab, Sidebar-Eintrag oder Adresse darf keine ungespeicherten Eingaben unbemerkt verwerfen. Der Core bietet dafür einen allgemeinen, pluginunabhängigen Mechanismus.

## Aufgabenteilung

- Jedes Plugin regelt intern, was es allein regeln kann (z. B. Zeilenwechsel auf der Patientenseite, Änderung von `?edit=`). Diese Rückfragen bleiben beim Plugin.
- Der Core behandelt Grenzübertritte (Routing) und alles, was mehrere Plugins betrifft. Plugins wissen nichts voneinander.

## Verhalten

1. **Melden.** Eine Seite oder ein Plugin ruft `useUnsavedChanges(isDirty, options?)` aus der öffentlichen API des Cores auf. `options.message` ist ein optionaler Text für die Rückfrage. Beim Verlassen der Seite meldet sich der Hook automatisch ab.
2. **Anhalten.** Ein Wächter im `AppFrame` (`useBlocker`) hält einen Wechsel an, solange mindestens eine Meldung aktiv ist und sich der **Pfad** ändert (Tab, Sidebar-Eintrag, eingegebene Adresse). Änderungen nur an der Query hält der Core nicht an; sie gehören der Seite (Architekturregel 4.3). Die Lücke beim Zurück-Knopf innerhalb einer Seite ist akzeptiert.
3. **Fragen.** Der Core fragt einmal über `modals.confirm` („Änderungen verwerfen?“). Bei mehreren aktiven Meldungen sammelt er sie in einer gemeinsamen Rückfrage. Liefert eine Meldung einen eigenen Text, steht er in der Rückfrage; sonst gilt der allgemeine Text des Cores (i18n im Namespace `core`, de/en).
4. **Ausgang.** Verneint: Adresse und Eingaben bleiben unverändert. Bejaht: Die Navigation geht weiter, die Änderungen sind verworfen.
5. **Neuladen/Schließen.** `beforeunload` warnt, solange mindestens eine Meldung aktiv ist; einmal im Core statt in jedem Plugin.

## Erster Nutzer: `patient`

- `patient` ruft `useUnsavedChanges` mit dem bisherigen Zustand „geändert“ auf (Bearbeiten der Stammdaten, neu angelegter noch nicht gespeicherter Patient) und liefert die vorhandenen Texte (`coreData.discard`, `newPatient.discard`).
- Die eigenen Rückfragen in `useCoreDataEditing` bleiben. Der eigene `beforeunload`-Listener dort entfällt zugunsten des Cores.
- Nach dem Speichern ist die Meldung zurückgenommen, der Wechsel fragt nicht.

## Grenzen

- Keine neue Abhängigkeit (`useBlocker` ist Teil von react-router).
- Keine Kenntnis des Cores von Plugins (Architekturregel 1.3); die Meldung läuft nur über die öffentliche API.
- Test-IDs für den Dialog folgen Regel 7.

## Tests (Abnahmekriterien 1, 2, 4, 5)

- Vitest: Meldung an/aus, mehrere Meldungen, eigener/allgemeiner Text, Nein bleibt, Ja geht weiter.
- Test im App-Gerüst mit echtem Router: Tab-Wechsel bei offenem, geändertem Formular.
- Techdocs: Mechanismus und Anleitung für andere Plugins; der Satz zum nicht abgefangenen Tab-Wechsel in `docs/techdocs/interfaces.md` entfällt.
