# TASK-128 — molecular-data: API zum Laden und für den geladenen Stand

## State

- Goal/Status: Abgeschlossen, vom Owner bestätigt (2026-12-03)
- Next step: Keiner; `TASK-129` baut darauf die Auswahl und das Laden (2026-12-03)
- Open:
  - Nichts (2026-12-03)
  - Das blockierende Laden wird durch eine geplante Story „Laden asynchron mit Meldung an die UI“ eventuell ersetzt (2026-12-03)
- Decided:
  - Endpunkte relativ zu `api.url`: `loadSnvData` und `getSnvState`; `filterSnvData` und `getSnvTable` gehören zu `STORY-025` (2026-11-24)
  - Der Stand kommt nur aus dem Backend, keine Kopie im Store, kein Browser-Speicher (2026-11-24)
  - `getSnvState` ersetzt den früheren Mock; `useLoadedState` liefert auch `loading` und den angewendeten Filter (2026-11-30)
  - Nach einem erfolgreichen `loadSnvData` wird der Stand neu geholt (Tag-Invalidierung) (2026-11-30)
  - Abfrage des Stands nur, solange eine Seite von „Genetics“ `useLoadedState()` eingebunden hat; kein eigenes Polling, Speicher des Backends darf nach Verlassen ablaufen (2026-12-03)
  - Schreibfehler der Spec korrigiert: nach dem Laden wird `getSnvState` neu geholt, nicht `getCurrentState` (2026-12-03)
  - Das Lesen des Stands erneuert die Zeitgeber des Backends (2026-11-30); die UI fragt deshalb nur bei Anzeige, siehe oben
  - `useLoadedState()` liefert vier Zustände `pending`, `error`, `none`, `loaded`; ein Fehler wird nie als „nichts geladen“ gezeigt (2026-12-03)
  - Zusätze zu den vier Zuständen: `error` trägt `error` und `retry`; ein fehlgeschlagenes Neuholen ergibt `error`, auch bei bekanntem Stand; Feldnamen wie im Backend (`variant_count`, `annotation_names`); Neuholen des Stands nach jeder erfolgreichen Antwort von `loadSnvData` (2026-12-03)
  - Fokus-Neuholen: `TASK-125` ist fertig und schaltet es je Abfrage ein (Hook-Option `refetchOnFocus: true`); `useLoadedState()` schaltet es für `getSnvState` ein (2026-12-03)
- References: `TASK-125` (erledigt), `TASK-127` (erledigt); Spec `TASK-128_spec.md`; Story `STORY-026`; `STORY-027`; Backend-Interface `snv-load.md`

State confirmed after entry 2026-12-03 — Bestätigung (3d39906e8591)

## 2026-12-03 — Übernahme aus STORY-026

### Discussed

- Die Besprechung dieses Teils lief bisher in den Notizen von `STORY-026` (Einträge 2026-11-24 bis 2026-12-01). Dieser Eintrag übernimmt, was hier gilt; die Spec dieses Tasks enthält den Stand.
- Wichtig für später: Heute blockiert `loadSnvData` bis zum Ende. Ein Tab, der mitten im Laden neu lädt, sieht `loading: true` und erfährt das Ende erst beim nächsten Abruf. Der Owner möchte das Laden asynchron mit einer Meldung an die UI; das ist als eigene Story vorgesehen.

### Decided

- Diese Task baut zunächst mit dem blockierenden Laden; der Umbau ändert nur den Auslöser des Neuholens.

### Open

- Siehe Kopf.

## 2026-12-03 — Durchsicht der Spec

### Discussed

- `getCurrentState` in der Spec war ein Schreibfehler für `getSnvState`.
- „Daten-Tab“ stammt aus einer früheren Benennung; der Tab heißt jetzt „Genetics". Vorschlag: gefragt wird nur, solange eine Seite den Stand anzeigt, ohne eigenes Polling.
- Abhängigkeit `TASK-125` (offen): Abfrage mit `refetchOnFocus` anlegen oder die Core-Erweiterung zuerst bauen.

### Decided

- Schreibfehler korrigiert. Der Owner startet zuerst die vorgelagerten Tasks; `TASK-128` ist noch nicht begonnen.

### Open

- Siehe Kopf.

## 2026-12-03 — Abfrage nur bei Anzeige

### Decided

- Der Owner hat den Vorschlag angenommen: Abfrage nur, solange eine Seite von „Genetics“ den Stand anzeigt, kein Polling. Grund: Das Lesen verlängert die Lebensdauer des Backend-Speichers, er soll ohne Nutzung ablaufen. In die Spec übernommen.

## 2026-12-03 — Stand nach `TASK-125`, `TASK-126`, `TASK-127`

### Discussed

- `TASK-125` ist umgesetzt: `createAppStore` ruft `setupListeners` auf, Fokus-Neuladen wird je Abfrage eingeschaltet (`useXQuery(arg, { refetchOnFocus: true })`). Damit ist die Abhängigkeit erfüllt und die Frage „sofort einschalten oder warten“ gegenstandslos.
- `TASK-127`: Plugin, Tab und Eintrag „Filter“ stehen; `index.ts` hat noch kein `api`, das entsteht hier.
- Spec lässt offen, was `useLoadedState()` liefert, solange die erste Abfrage läuft oder fehlschlägt (z. B. `403`, kein Netz). Optionen: (A) nur `none`/`loaded`, Fehler und Warten als `none`; kurz, aber „nichts geladen“ wäre dann bei einem Fehler falsch. (B) vier Zustände `pending`, `error`, `none`, `loaded`; ehrlich, die Seiten zeigen je Zustand das Passende. Empfehlung: B.

### Decided

- Fokus-Neuholen über die Hook-Option, kein globaler Schalter.

### Open

- Rückgabe von `useLoadedState()` (siehe Kopf).

## 2026-12-03 — Rückgabe von `useLoadedState()`

### Decided

- Der Owner wählt Option B: vier Zustände `pending`, `error`, `none`, `loaded`. Grund: Eine Seite kann ehrlich anzeigen, was los ist; ein Fehler wird nicht als „nichts geladen“ gezeigt. Verworfen: Option A (nur `none`/`loaded`), weil Fehler und Warten dann als „nichts geladen“ erschienen. In die Spec übernommen.

## 2026-12-03 — Zusätze beim Planen

### Decided

- Beim Planen als Zusatz zur Entscheidung des Owners (vier Zustände) festgelegt und in die Spec übernommen: `error` trägt den Fehler und `retry` (die Seite meldet ihn nach Regel 4.3 von `core.md`); ein fehlgeschlagenes Neuholen ergibt `error`, auch bei bekanntem Stand, weil ein veralteter Stand sonst in die Irre führt; Feldnamen wie im Backend; Neuholen nach jeder erfolgreichen Antwort von `loadSnvData`. Der Owner kann das ändern.

## 2026-12-03 — Umsetzung

### Discussed

- Plan in fünf Abschnitten (Typen und Abbildung, API, Hook, Doku, Integration), Tests zuerst. Der Owner hat den Plan freigegeben.

### Decided

- Umgesetzt: `types.ts`, `state/loadedState.ts` (`toLoadedState`, Typ `LoadedState`), `api.ts` (`molecular-data.api` mit `getSnvState` und `loadSnvData`, Tag `SnvState`), `state/useLoadedState.ts` (mit `refetchOnFocus`), Export und `api` in `index.ts`, Katalog `interfaces/plugins/molecular-data.md`.
- `settings` im Filter-Stand ist vorläufig `Record<string, unknown>`; `STORY-025` konkretisiert es.
- Geprüft: neue Tests (Unit `loadedState`, Integration `api` und `useLoadedState`), `tsc -b`, `eslint`, gesamte Suite grün (214 Dateien, 2588 Tests bestanden, 16 übersprungen). Nicht geprüft: gegen ein echtes Backend (die Tests laufen gegen `fakeConnection`).
- Techdocs bleiben bei `TASK-130`.

### Open

- Nichts.

## 2026-12-03 — Bestätigung

### Decided

- Der Owner hat den Task als `Completed` bestätigt.
