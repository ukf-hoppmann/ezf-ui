# TASK-129 — Spec: molecular-data: Patientenauswahl, Laden und Anzeige des Stands

Übernommen aus der Spec von `STORY-026` (Stand 2026-12-03); dort stehen Ziel,
Abgrenzung, die gemeinsamen Regeln und die Abnahme der Story. Ab jetzt wird
hier weiterbesprochen. Architektur-Scope:
`docs/development/architecture/plugins/molecular-data.md`.

## Ziel

Die Seite „Filter“ enthält den Ladebereich: Patienten suchen und auswählen,
laden, den geladenen Stand und das Ergebnis `not_loaded` anzeigen, mit Bannern
für Warnung und geänderten Stand sowie Fehleranzeige über den Core. Die Form
der Auswahl (zunächst Chips) ist nicht endgültig und muss leicht austauschbar
sein.

## Bausteine

Lose gekoppelt, damit sie später auf eine eigene Seite oder in eine andere
Anordnung wandern können. Jeder Baustein holt sich, was er braucht, selbst aus
der API des Plugins; keiner bekommt Daten eines anderen Bausteins per Props
durchgereicht.

| Baustein | Aufgabe |
|---|---|
| `PatientSelection` | `PatientSearch` plus die gewählten Patienten als Chips mit X; doppelt gewählte werden nicht zweimal aufgenommen; Button „Laden“ (aus bei leerer Auswahl oder während eines Ladevorgangs). Die Auswahl ist Ansichtszustand und wird nicht gespeichert (Regel 4). |
| `LoadedState` (im Code `LoadedStatePanel`, weil `LoadedState` schon der Typ von `useLoadedState` ist) | Zeigt den geladenen Stand aus dem Backend: Status, Patienten (Name, PIZ, Analyse), Anzahl der Varianten, Zeitpunkt; „Nichts geladen“, wenn der Cache leer ist. Name und PIZ liefert das Backend je Patient im Stand (`first_name`, `last_name`, `primary_hospital_id`); die UI schlägt nichts nach und merkt sich nichts. Fehlen die Felder (älteres Backend), zeigt die Zeile die Analyse und eine gekürzte ID. |
| `LoadOutcome` | Zeigt das Ergebnis des letzten Ladens aus diesem Tab, wenn es nicht geladen hat (`not_loaded`): die Patienten ohne Analyse (`NO_ANALYSIS_FOUND`). Die Antwort liest er selbst (geteilter Schlüssel `molecular-data.load`); nur die Patienten der Auswahl mit ihren Namen bekommt er von `PatientSelection`, weil die Chips nach `not_loaded` bleiben. |

Die Form der Auswahl (zunächst Chips) ist nicht endgültig und muss leicht
austauschbar sein: Die Logik (hinzufügen, entfernen, keine Doppelten, die
UUIDs fürs Laden) liegt in einem Hook, die Darstellung in einer einzigen
Komponente. Ein Wechsel der Form ändert weder das Laden noch die Anzeige des
Stands.

## Laden

- Der Button „Laden“ schickt die UUIDs der Chips an `loadSnvData`. Während
  der Anfrage: Button aus, Fortschrittsanzeige im Ladebereich. Die Anfrage
  hat kein Timeout; verlässt man die Seite, läuft sie im Backend weiter, und
  der Stand wird beim nächsten Abruf übernommen. Kein Schutz vor dem
  Verlassen (`useUnsavedChanges`), weil nichts verloren geht.
- `status: loaded`: Chips leeren, Stand neu holen.
- Warnung `TEMPORARY_ANALYSIS_AUTO_SELECTION` (eine je Patient): Sie kommt aus
  `warnings` des Stands (`getSnvState`), nicht aus der Antwort des Ladens. Sie
  erscheint bei jedem Neuladen der Seite und bei jedem Wechsel in den Tab,
  solange der geladene Stand sie enthält, als ein Banner (`warning`,
  `dismissible: true`, ohne `autoHideMs`), das bleibt, bis der Nutzer es
  schließt; ein Banner je Abruf, nicht je Patient, und kein zweites, solange
  eines offen ist. Enthält der Stand sie nicht mehr (neu geladen oder
  geleert), schließt das Plugin das Banner selbst (Regel 1.3 von `core.md`:
  der Eigentümer schließt ein Zustands-Banner, sobald der Zustand endet). Es
  ist eine Erinnerung, bis das Backend die Analyse selbst wählt. Der Text
  kommt aus den eigenen Texten nach `code`, die Meldung des Backends wird nur
  gezeigt, nie ausgewertet (Regel 2.4). Diese Anzeige ist vorläufig und wird
  mit der Analyseauswahl im Backend (Backend-TASK-007) rückstandslos
  entfernt; sie steht deshalb an einer einzigen Stelle. Ob Backend-Meldungen
  künftig mit Text und Anzeigeart aus dem Backend kommen, ist offen (eigene
  Story, siehe Offen).
- Warnung `GENERAL_ANNOTATION_MISMATCH` (ohne Patient, höchstens eine je
  Stand): schließbares Banner (`warning`, `dismissible: true`, ohne
  `autoHideMs`), Text ist die Meldung des Backends unverändert (sie nennt
  die Anzahl der Varianten; die Sprache ist egal), ein Banner je Abruf, kein
  zweites, solange eines offen ist; das Plugin schließt es selbst, wenn der
  Stand die Warnung nicht mehr enthält. Dauerhafte Anzeige, nicht
  vorläufig. Die Meldung wird nur gezeigt, nie ausgewertet (Regel 2.4).
- Warnung `PATIENT_SPECIFIC_ANNOTATIONS_EMPTY` (ohne Patient): kein Banner,
  weil nur ein Administrator die Konfiguration beheben kann; ein Logeintrag
  ohne Personendaten.
- `status: not_loaded`: Chips bleiben, `LoadOutcome` nennt die Patienten ohne
  Analyse; der bisher geladene Stand bleibt (das Backend ersetzt ihn nicht).
- Fehler (`400`, `403 variant_filter_owner_mismatch`,
  `503 variant_filter_cache_capacity`, `500 variant_filter_load_failed` (auch
  bei einer Analyse, die mehreren Patienten gehört, oder doppelten Werten
  einer patientenspezifischen Annotation), `500
  variant_filter_configuration_invalid` (Einstellungsdatei des Backends
  unvollständig; dann antwortet jeder Endpunkt so)): über
  `useReportRequestError` im `catch` (Regel 4 von `core.md`); keine eigenen
  Fehlertexte, kein eigenes Logging. `snv_cache_not_found` kommt beim Laden
  nicht vor.
- Personendaten werden nie geloggt (Regel 3 des Scopes).

## Geänderter Stand (aus „Zustand und Tabs“ der Story)

- Hat sich der Stand geändert, während der Tab ihn zeigte (andere
  Generation oder andere Patienten, z. B. aus einem anderen Tab), übernimmt
  die UI den neuen Stand und zeigt ein Ereignis-Banner (`info`,
  `autoHideMs: 4000`) „Die geladenen Daten wurden geändert“. Ist der Cache
  leer, zeigt `LoadedState` „Nichts geladen“, ohne Banner beim ersten Abruf.

## Test-IDs

In `testIds.ts`, Form `molecular-data.<element>`: Suchfeld, Chip je Patient
(Funktion mit Patienten-Id), Entfernen eines Chips, Button „Laden“,
Fortschritt, geladener Stand, Eintrag je geladenem Patienten, „nichts
geladen“, Ergebnis `not_loaded`.

## Tests

- Unit: Abbildung der Antworten (auch `status: none`, `loading`, Warnungen
  ohne Patient), Auswahl (keine Doppelten, Entfernen),
  Auswertung der Warnungen (ein Banner je Abruf), Erkennen eines
  geänderten Stands.
- Integration: Hauptroute und Eintrag erscheinen und sind per URL
  erreichbar; Laden mit gemocktem Backend für `loaded`, `not_loaded` und
  Fehler; Banner bei der Warnung; Stand nach erneutem Abruf (Fokus);
  abgeschaltetes Plugin; `patient` aus → `molecular-data` `blocked`.

