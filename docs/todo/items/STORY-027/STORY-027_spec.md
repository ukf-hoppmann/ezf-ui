# STORY-027 — Spec: Backend-Anpassungen an `VariantFilter` für `molecular-data`

Grundlage: Notizen von `STORY-026`, `STORY-025` und dieser Story; Spec
`STORY-026_spec.md`; Architektur-Scope der UI
`docs/development/architecture/plugins/molecular-data.md`. Jeder Block ist so
geschrieben, dass er als Auftrag für eine Session im Repository
`EZF-VariantFilter` dienen kann.

## Stand der Umsetzung (2026-12-04, VariantFilter 0.13.4, Branch `Development`)

| Block | Stand im Backend | Backend-Eintrag |
|---|---|---|
| 1 Aktueller Stand | umgesetzt als `GET /getSnvState`, dokumentiert in `docs/techdocs/interfaces.md` | `TASK-040`, `TASK-038`, `TASK-039` |
| 2 Prüfung auf Variantendaten | offen | `STORY-008` |
| 3 Daten ohne Filter, alle Patienten | umgesetzt, aber anders als vorgeschlagen (siehe unten); „ohne Vererbungsmodus“ offen | `TASK-042`, `STORY-009` (fertig); `STORY-010` (offen) |
| 4 Umlaute | Decoder liest UTF-8 und Latin-1, nur Latin-1 ist getestet; Test offen | `TASK-043`; dazu `TASK-044` (Groß-/Kleinschreibung bei Umlauten) |
| Teilweises Laden | nicht aufgenommen | — |

Gegenüber dem Stand vom 2026-11-30 (0.13.1) hat sich an den offenen Blöcken nichts geändert; 0.13.4 ergänzt nur kompatible Felder (Anzeigefelder des Patienten).

Folgen für die UI: Die UI-Specs von `STORY-026` und `STORY-025` bauen auf dem
echten Endpunkt (kein Mockup mehr). Neu im Backend, ohne UI-Block: Die
Einstellungsdatei braucht `annotations.patient_specific`, sonst antwortet jeder
Endpunkt mit `500 variant_filter_configuration_invalid`; Warnungen können ohne
Patient kommen; neue Warnungen `GENERAL_ANNOTATION_MISMATCH` und
`PATIENT_SPECIFIC_ANNOTATIONS_EMPTY`; `TASK-047` wählt die neueste Analyse.

## Rahmen für alle Blöcke

- Repository `ukf-hoppmann/EZF-VariantFilter`, Rust-Domain-Plugin
  `VariantFilter` (Stand 0.12.0) des EZF-Backends. Bestehende Endpunkte:
  `POST /loadSnvData`, `POST /filterSnvData`, `GET /getSnvTable`; die UI
  ruft sie relativ zur Backend-Adresse auf (`loadSnvData` usw.).
- UI: Plugin `molecular-data` in `ezf-ui`, Bereich „Genetics“. Man sucht
  Patienten, wählt 1 bis selten 6 aus und lädt ihre SNV-Daten in den Cache
  der Session; danach filtert man (Rollen Index, Vater, Mutter werden erst in
  der Filtermaske gesetzt) und sieht das Ergebnis als Tabelle.
- Grundsatz der UI (Architektur-Scope, Regel 4): Fachlicher Zustand (welche
  Daten geladen sind, welcher Filter gilt) liegt nur im Backend. Die UI hält
  keine Kopie im Browser und fragt den Stand beim Start und beim Zurückkehren
  in einen Tab ab. Alle Tabs einer Session zeigen so denselben Stand.
- Im Backend gelten dessen Architekturregeln
  (`docs/development/architecture.md`): neue Fehler über
  `VariantFilterError` und `Api::error_response` (R-ERR-1, R-ERR-4),
  Session-Schlüssel und Prüfung des Nutzers wie bei den bestehenden
  Endpunkten (R-SEC-3), keine Patientendaten in Fehlerdetails (R-SEC-2).
  Interface-Doku (`docs/development/interfaces/`, `docs/techdocs/interfaces.md`)
  und Tests im selben Schritt.

## Block 1 — Aktueller Stand der Session (dringend, für `STORY-026`) — umgesetzt

Umgesetzt wie unten beschrieben als `GET /getSnvState`; der Text bleibt als Auftrag erhalten. Abweichungen: `loading` wird immer geschickt (nicht nur bei laufendem Laden); ein erstes Laden, das noch läuft, ist `status: "none"` mit `loading: true`; ein Nachladen meldet den alten Stand weiter als `loaded` mit `loading: true`; Warnungen des ganzen Ladevorgangs haben `patient_id` und `analysis_id` mit `null`; das Lesen erneuert die Zeitgeber der Session.

**Was die UI macht:** Nach dem Neuladen der Seite und jedes Mal, wenn ein Tab
wieder in den Vordergrund kommt, fragt sie das Backend: Was ist in meiner
Session geladen, und welcher Filter gilt? Sie zeigt genau das an. Hat sich
der Stand geändert (anderer Tab hat geladen oder gefiltert), übernimmt sie
ihn; ist nichts geladen, zeigt sie „nichts geladen“. Die Filtermaske
(`STORY-025`) füllt sich aus den zuletzt angewendeten Filtereinstellungen,
damit Filter und gefilterte Daten nie auseinanderlaufen.

**Was im Backend fehlt:**
- Es gibt keinen Endpunkt, der den geladenen Stand liefert. Die Angaben
  liegen vor (SNV-Cache: Patienten, Analysen, Generation, Anzahl,
  Annotationsnamen), werden aber nur einmal in der Antwort von
  `/loadSnvData` zurückgegeben.
- Das Backend merkt sich die angewendeten `FilterSettings` nicht: der
  Filterergebnis-Cache hält nur einen Fingerprint. Es muss je Session die
  zuletzt erfolgreich angewendeten `FilterSettings` selbst halten.

**Gewünschter Endpunkt:** `GET /getSnvState` (Name frei wählbar, bitte der UI
mitteilen), ohne Parameter, Session und Nutzer wie bei den anderen.

Antwort `200` immer, auch wenn nichts geladen ist:

```json
{
  "status": "loaded",
  "load_id": "…",
  "generation": 3,
  "patients": [{ "patient_id": "…", "analysis_id": "…" }],
  "variant_count": 12345,
  "annotation_names": ["hugo_symbol", "…"],
  "loaded_at": "2026-11-25T10:15:00Z",
  "warnings": [{ "code": "TEMPORARY_ANALYSIS_AUTO_SELECTION", "patient_id": "…", "analysis_id": "…", "message": "…" }],
  "filter": {
    "settings": { "…": "FilterSettings wie bei /filterSnvData" },
    "kept_variant_count": 321,
    "applied_at": "2026-11-25T10:20:00Z"
  }
}
```

- Nichts geladen: `{ "status": "none" }` (übrige Felder fehlen oder `null`).
- `filter` ist `null`, solange seit dem letzten Laden kein Filter erfolgreich
  lief. Ein neues Laden setzt `filter` auf `null` (die alten Einstellungen
  können Patienten nennen, die nicht mehr geladen sind). Ein fehlgeschlagener
  Filterlauf ändert `filter` nicht.
- `warnings` wie beim Laden, damit die UI die vorläufige Warnung auch nach
  dem Neuladen zeigen kann.
- Abgelaufener Cache (TTL) gilt als „nichts geladen“.
- Fehler: `403 variant_filter_owner_mismatch`, wenn die Session Daten eines
  anderen Nutzers hält; interne Fehler wie bei den anderen Endpunkten.
- Läuft gerade ein Ladevorgang, bitte zusätzlich `"loading": true` (die UI
  zeigt dann den Fortschritt auch in anderen Tabs), sofern das ohne großen
  Aufwand geht.

**Reihenfolge:** Die UI baut zuerst gegen ein Mockup dieser Antwort; das
Backend zieht nach.

## Block 2 — Prüfen, ob für Patienten Variantendaten vorliegen — offen (Backend `STORY-008`)

**Was die UI macht:** Man sucht Patienten über die Patientensuche (Patienten
aus der Stammdatenverwaltung) und fügt sie der Auswahl hinzu. Die UI soll bei
jedem Treffer bzw. Chip anzeigen, ob für ihn SNV-Daten vorliegen, damit man
nicht Patienten ohne Daten lädt.

**Was im Backend fehlt:** Ob ein Patient eine Analyse mit SNVs hat, erfährt
man heute nur durch Laden. Fehlt einem der gewählten Patienten die Analyse,
bricht `/loadSnvData` den ganzen Ladevorgang ab (`not_loaded`,
`NO_ANALYSIS_FOUND`).

**Gewünschter Endpunkt:** `POST /checkSnvAvailability` (Name frei wählbar)

```json
{ "patient_ids": ["…", "…"] }
```

Antwort `200`:

```json
{ "patients": [
  { "patient_id": "…", "has_snv_data": true, "analysis_count": 1 },
  { "patient_id": "…", "has_snv_data": false, "analysis_count": 0 }
] }
```

- Liest nur, ändert keinen Cache; für bis zu etwa 20 Patienten je Aufruf
  schnell genug für eine Suchliste.
- Unbekannte Patienten-IDs: `has_snv_data: false`.
- Validierung wie bei `/loadSnvData` (leer, Doppelte).

**Reihenfolge:** Bis das Backend liefert, lädt die UI ungeprüft; kein Mockup
nötig.

## Block 3 — Geladene Daten ohne Filter und für alle Patienten — Tabelle umgesetzt, „ohne Vererbungsmodus“ offen

**Umgesetzt (Backend `TASK-042`), anders als vorgeschlagen:**
- Kein Parameter `source`. Die Quelle folgt der Session: ohne angewendeten
  Filter zeigt `GET /getSnvTable` alle geladenen Varianten (`source: "loaded"`),
  danach die gefilterten (`filtered`). Die Antwort meldet `source`.
- Zurücksetzen: `POST /filterSnvData` mit dem Body `null` löscht den
  angewendeten Filter; die Antwort hat `source: "loaded"`.
- Eine Zeile je Variante. Spaltenschlüssel mit Gruppe: `variant:<name>`,
  `general:<annotation>`, `specific:<patient-uuid>:<annotation>` (statt
  einer Spalte `patient_id`); Schlüssel ohne Gruppe sind `400`. Die Seite hat
  `variant_ids` statt `occurrence_ids`; `raw_data` hat das erste Vorkommen
  je Patient. `404 filtered_result_not_found` gibt es nicht mehr.
- Das ist ein inkompatibler Formatwechsel der Tabellenabfrage (ohne
  Versionssprung); die geteilte Tabelle in `src/shared` muss die Schlüssel
  bilden können (`STORY-025`).

**Offen (Backend `STORY-010`):** `mode_of_inheritance` bleibt Pflicht
(`DOM | REC | COMP_HET`), ein Wert `NONE` gibt es nicht. Vorschlag des
Backends: `NONE`, Standard bleibt `DOM`; was bei `NONE` plus Elternteil
passiert, ist dort noch zu entscheiden.

Ursprünglicher Auftrag:

**Was die UI macht:** Nach dem Laden soll man die geladenen Varianten sehen
können, bevor ein Filter läuft, und zwar von allen geladenen Patienten (mit
einer Spalte, zu welchem Patienten die Variante gehört), mit Tabellenfilter,
Sortierung und Seiten wie bei `/getSnvTable`. Außerdem soll ein Filterlauf
nur mit einfachen Filtern (Gene, Lesetiefe, Impact, eigene Spaltenfilter)
möglich sein, ohne Vererbungsmodus.

**Was im Backend fehlt:**
- `/getSnvTable` antwortet erst, nachdem `/filterSnvData` gelaufen ist
  (`404 filtered_result_not_found`).
- `/filterSnvData` legt immer den Vererbungsfilter an
  (`mode_of_inheritance` ist Pflicht; die Factory erzeugt immer
  `MoiVariantFilter` oder `CompHetFilter`) und wertet nur Varianten des Index
  aus.

**Was die UI sich wünscht (Lösung legt das Backend fest):**
- `GET /getSnvTable` mit einem Parameter, der die Quelle wählt, z. B.
  `source=loaded` für alle Vorkommen aller geladenen Patienten ohne Filter,
  `source=filtered` (Standard, heutiges Verhalten). Gleiche Tabellenabfrage
  (`filter=<base64>`), gleiche Antwort, zusätzlich die Patienten-Zuordnung je
  Zeile (z. B. eingebaute Spalte `patient_id` für Filter und Sortierung).
- `mode_of_inheritance` optional bzw. Wert `NONE`: kein Vererbungsfilter;
  dann bleibt es bei den Varianten des Index nach den einfachen Filtern.

**Reihenfolge:** offen; betrifft `STORY-025` und die spätere Visualisierung,
nicht `STORY-026`.

## Block 4 — Prüfpunkt Tabellenabfrage mit Umlauten — offen (Backend `TASK-043`)

**Was die UI macht:** Die geteilte Tabelle der UI kodiert die Tabellenabfrage
für `/getSnvTable` als Base64 von UTF-8 (nicht `btoa` von Latin-1).

**Was zu prüfen ist:** Laut Doku akzeptiert der Decoder (`decode_table_query`)
Latin-1-Text aus `btoa`. Ob UTF-8-Base64 mit Umlauten in Filterwerten richtig
ankommt, bitte mit einem Test belegen und sonst unterstützen.

**Beispiel:** Gibt man im Tabellenfilter „Müller“ ein, kodiert die UI den
Filter als Base64 von UTF-8 (das „ü“ sind zwei Bytes). Liest das Backend die
Bytes als Latin-1, steht dort „MÃ¼ller“ und der Filter findet nichts. Gewünscht
ist ein Test mit Umlauten (UTF-8 und Latin-1), der die richtige Auswertung
belegt. Verwandt: `TASK-044` (Groß-/Kleinschreibung bei Umlauten, z. B.
„ä“ gegen „Ä“).

## Zur Entscheidung, noch nicht beauftragt (Stand 2026-11-30: im Backend nicht aufgenommen)

- **Teilweises Laden:** Patienten ohne Analyse überspringen statt den ganzen
  Ladevorgang abzubrechen (`status: loaded` mit Warnung
  `NO_ANALYSIS_FOUND` je übersprungenem Patienten). Mit Block 2 weniger
  dringend.
