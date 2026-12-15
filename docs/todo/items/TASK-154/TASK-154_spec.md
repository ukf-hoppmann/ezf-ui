# TASK-154 — Varianten als Paper, konfigurierbar, mit Seiten

Erster Task von `STORY-025`. Entscheidungen und Mockup: Notizen von
`STORY-025` (Einträge vom 2026-12-15), Mockup A unter
https://claude.ai/artifact/3qRvLRCjHeQPtDqs4tVKc4.

## Was und warum

Die Varianten der Sitzung sollen auf einen Blick lesbar sein: ein Paper je
Variante mit den wichtigsten Angaben, statt einer breiten Tabelle. Welche
Angaben das sind und wie sie heißen, ist konfigurierbar, weil die
Annotationen vom Backend abhängen und sich ändern werden. Die
Konfiguration liest nur ein Adapter, damit sie später ein API-Endpunkt des
Backends liefern kann, ohne dass Seite oder Paper sich ändern.

## Umfang

Drin:

- Seite „Varianten“ im Bereich „Genetics“ (Sidebar-Eintrag, eigene Route,
  Feature `variants`).
- Abfrage von `GET /getSnvColumns` und `GET /getSnvTable` (nur Seiten,
  ohne Filter und Sortierung).
- Konfiguration der Paper (Slots, Felder, Labels, Darstellung) mit Adapter
  und eingebauter Standardkonfiguration.
- Eine Kopfzeile mit den Labels der Slots über den Papern, ohne Filter und
  Sortierung.
- Seitenwahl mit wählbarer Seitengröße, Seite und Größe in der URL; Anzahl
  der Varianten (`total`).
- Zustände „nichts geladen“, „lädt“, „Fehler“.
- Entfernen von `DebugLoadedDataBox` (Datei und Verwendung in
  `pages/FilterPage.tsx`).

Nicht drin (eigene Tasks später): Spaltenfilter und Sortierung in der
Kopfzeile, „+ Filter“ mit den übrigen Spalten, Kopf mit den geladenen
Patienten und Zahlen, kompakte Paper, Rollen (Index, Vater, Mutter),
Anzeige „WT“ für einen fehlenden Patienten, besondere Farben für
Zygotie oder Pathogenität, Detailansicht beim Klick.

## Backend

Backend-Plugin `VariantFilter`, Stand `Development` (Doku:
`docs/techdocs/interfaces.md`, `docs/development/interfaces/table-view.md`
im Repository `EZF-VariantFilter`).

`GET /getSnvColumns` → `200`:

```json
{ "generation": 3, "columns": [
  { "path": ["variant", "chromosome"], "group": "variant", "label": "chromosome", "type": "text" },
  { "path": ["general", "hugo_symbol"], "group": "general", "label": "hugo_symbol", "type": "text" },
  { "path": ["specific", "<patient uuid>", "zygosity"], "group": "specific", "label": "zygosity",
    "type": "enum", "values": ["het", "hom", "loh", "unk"] } ] }
```

- `type`: `number`, `text`, `boolean`, `enum` (`values` nur bei `enum`).
- Fehler: `404 snv_cache_not_found` (nichts geladen),
  `403 variant_filter_owner_mismatch`.

`GET /getSnvTable?table=snv&filter=<base64>` → `200`:

```json
{ "source": "loaded", "total": 2, "offset": 0, "generation": 3, "rows": [
  { "variant_id": "…",
    "variant": { "chromosome": "1", "start_position": 100001, "end_position": 100001,
                 "reference_allele": "A", "alt_allele": "G", "variant_type": "germline" },
    "general": { "hugo_symbol": ["TESTGENE1"], "is_oncogene": [false] },
    "specific": { "<patient uuid>": { "zygosity": "hom", "t_alt_count": 52 } } } ] }
```

- `general`: je Name eine Liste (Vereinigung über die Patienten).
- `specific`: je Patient, der die Variante trägt; ein fehlender Patient
  trägt sie nicht (Wildtyp). Eine fehlende Annotation ist ein fehlender
  Schlüssel, nicht `null`.
- Fehler: `404 snv_cache_not_found`, `403 variant_filter_owner_mismatch`,
  `400 invalid_table_query`, `400 invalid_filter_request`,
  `503 variant_filter_cache_capacity`, `500 …`.
- Der Parameter `filter` wird mit `createStandardAdapter` (`src/shared`)
  gebaut: `translate({ rows, sort: [], filters: {} }, []).rows`. Ein Umbau
  des Adapters auf Pfade ist nicht nötig, weil hier weder gefiltert noch
  sortiert wird.

## Typen (`types.ts`)

Feldnamen wie im Backend:

- `SnvColumnType = "number" | "text" | "boolean" | "enum"`
- `SnvColumn { path: string[]; group: "variant" | "general" | "specific"; label: string; type: SnvColumnType; values?: string[] }`
- `SnvColumns { generation: number; columns: SnvColumn[] }`
- `SnvValue = string | number | boolean`
- `SnvRow { variant_id: string; variant: Record<string, SnvValue>; general: Record<string, SnvValue[]>; specific: Record<string, Record<string, SnvValue>> }`
- `SnvTablePage { source: "loaded" | "filtered"; total: number; offset: number; generation: number; rows: SnvRow[] }`

## Endpunkte (`api.ts`)

- `getSnvColumns`: Query, Argument ist die `generation` des geladenen
  Stands (nur Cache-Schlüssel, nicht gesendet).
- `getSnvTable`: Query, Argument `{ generation, startRow, endRow }`;
  `generation` nur Cache-Schlüssel.
- Beide ohne `refetchOnFocus` (der geladene Stand wird über
  `useLoadedState` beim Zurückkehren in den Tab neu abgefragt; ändert sich
  `generation`, ändern sich die Argumente).
- Meldet eine Seite eine andere `generation` als die geladenen Spalten,
  werden die Spalten für diese `generation` neu geholt, bevor die Seite
  gezeigt wird.

## Konfiguration der Paper

### Ort und Adapter

- Die Konfiguration steht in den Plugin-Einstellungen
  `plugins.molecular-data.settings.variantPaper` und wird über das
  `settingsSchema` des Plugins geprüft (Scope `plugins`, Regel 3.2).
- Nur ein Modul liest sie: `variants/paperLayoutSource.ts` mit dem Hook
  `usePaperLayout(): PaperLayout`. Es liest `usePluginSettings()` und nimmt
  ohne Eintrag `defaultPaperLayout`. Seite, Paper und Kopfzeile kennen nur
  den Typ `PaperLayout`. Später ersetzt ein Endpunkt diesen Hook; sein
  Ergebnis hat dann denselben Typ.

### Form

```json
"variantPaper": {
  "slots": [
    { "id": "variant", "label": { "de": "Variante", "en": "Variant", "fr": "Variant" }, "width": "160px",
      "fields": [
        { "path": ["variant", "chromosome"] },
        { "path": ["variant", "start_position"] },
        { "path": ["variant", "reference_allele"] },
        { "path": ["variant", "alt_allele"] },
        { "path": ["variant", "variant_type"], "display": "secondary" } ] },
    { "id": "gene", "label": { "de": "Gen · HGVS", "en": "Gene · HGVS", "fr": "Gène · HGVS" }, "width": "1.4fr",
      "fields": [
        { "path": ["general", "hugo_symbol"], "display": "strong" },
        { "path": ["general", "CChange"] },
        { "path": ["general", "AAChange"] },
        { "path": ["general", "transcript"], "display": "secondary" } ] },
    { "id": "consequence", "label": { "de": "Folge", "en": "Consequence", "fr": "Conséquence" }, "width": "1fr",
      "fields": [
        { "path": ["general", "sequence_ontology"] },
        { "path": ["general", "is_gene_positive_list"], "display": "flag",
          "label": { "de": "Positivliste", "en": "Positive list", "fr": "Liste positive" } } ] },
    { "id": "patient", "width": "96px",
      "fields": [ { "path": ["specific", "*", "zygosity"], "display": "chip" } ] }
  ]
}
```

- `slots`: Reihenfolge = Reihenfolge im Paper und in der Kopfzeile.
- `id`: eindeutig, `a-z0-9-`; Teil der Test-ID.
- `label`: je Sprache `de`, `en`, `fr`; fehlt die aktuelle Sprache, gilt
  `de`, fehlt `label` ganz, gilt das `label` der ersten Spalte aus
  `/getSnvColumns`.
- `width`: CSS-Spurbreite im Raster (`px` oder `fr`); Standard `1fr`.
- `fields[].path`: Spalten-Pfad wie in `/getSnvColumns`. `"*"` als zweites
  Glied bei `specific` heißt „jeder geladene Patient“.
- `fields[].label`: wie `slot.label`; nur für `display: "flag"` sichtbar.
- `fields[].display`:
  - `text` (Standard): der Wert als Text.
  - `strong`: hervorgehoben (fett, größer).
  - `secondary`: kleiner und gedämpft.
  - `chip`: der Wert als Chip.
  - `flag`: nur bei `boolean`; `true` zeigt das Label als Chip,
    `false` und fehlend zeigen nichts.
- Ein Slot, dessen Felder `"*"` enthalten, ist ein Patienten-Slot: Er
  erscheint je geladenem Patient in der Reihenfolge von
  `useLoadedState().patients`, die Überschrift ist der Name des Patienten
  (`last_name, first_name`, sonst die PIZ, sonst die ersten 8 Zeichen der
  ID). Ein Patienten-Slot darf nur `specific`-Pfade mit `"*"` enthalten.
- Die Standardkonfiguration ist die obige Form (Werte wie dort) und steht
  als Konstante `defaultPaperLayout` im Adapter-Modul.

### Auflösen und Darstellen (reine Funktionen)

- `resolveLayout(layout, columns, patients, language)`: ergibt die Slots
  eines Papers mit aufgelösten Pfaden, Labels und Breiten. Pfade, die es in
  `columns` nicht gibt (auch nach Einsetzen der Patienten-ID), fallen weg;
  ein Slot ohne verbleibende Felder fällt weg.
- `formatValue(value, column, language)`: `number` im Format der Sprache
  (auch Positionen mit Tausendertrennung der Sprache, z. B. `100.001` in de,
  `100,001` in en), `boolean` als
  Text „ja“/„nein“ (außer `flag`), Listen mit „, “ verbunden, fehlender
  Wert leer.
- Mehrere Felder eines Slots stehen untereinander; die Felder `variant`
  `chromosome`, `start_position` werden nicht zusammengezogen (eine Zeile
  je Feld). Ein späteres Format wie `chr1:100001 A>G` ist eine Erweiterung
  von `display`, nicht Teil dieses Tasks.

## Seite „Varianten“

- Beitrag `molecular-data.genetics`, Name `variants`, Titel
  `entry.variants`, Feature `variants`, Seite `pages/VariantsPage.tsx`
  (lazy). Feature in `plugin.json` ergänzen, in
  `configs/plugins.example.json` mit `true` eintragen.
- Die Seite ist über das Feature `variants` an- und abschaltbar (Scope
  `plugins`, Regel 1.6): ist es aus, gibt es keinen Sidebar-Eintrag und die
  URL führt nicht auf die Seite; die Seite „Filter“ und das Laden bleiben
  unverändert. Ein Integrationstest prüft beide Fälle.
- Aufbau von oben: Zeile mit „n Varianten“ (`total`) und Seitenwahl;
  Kopfzeile mit den Labels der Slots; Paper; unten nochmals die
  Seitenwahl.
- Ein Paper ist ein MUI `Paper` (`variant="outlined"`) mit CSS-Grid; die
  Spuren kommen aus den Breiten der aufgelösten Slots. Die Kopfzeile nutzt
  dieselben Spuren.
- Seitengröße wählbar wie in AG-Grid: 10, 25, 50, 100; Standard 25. Seite
  und Größe stehen in den View-Parametern `page` (1-basiert, Standard 1)
  und `size`; ein Wert außerhalb der Auswahl gilt als 25. Seitenwechsel und
  Größenwechsel navigieren (Scope `plugins`, Regel 2.5); ein Größenwechsel
  setzt die Seite so, dass die erste bisher sichtbare Variante sichtbar
  bleibt. Ist die Seite größer als die letzte (z. B. nach neuem Laden), wird
  auf die letzte gewechselt; bei `total = 0` gibt es keine Seitenwahl und den Text
  „Keine Varianten“.
- Ein neuer Ladestand (`generation` aus `useLoadedState`) setzt die Seite
  nicht zurück, holt aber Spalten und Seite neu.

### Zustände

| Zustand | Anzeige |
|---|---|
| `useLoadedState` lädt (`pending`) | `LoadingState` „lädt“ |
| nichts geladen (`none`) oder `404 snv_cache_not_found` | Hinweis „Nichts geladen“ mit Link zur Seite „Filter“, wenn das Feature `filter` aktiv ist |
| Spalten oder Seite laden | `LoadingState` „lädt“ im Listenbereich; die vorige Seite bleibt sichtbar, solange die nächste lädt |
| Fehler einer Abfrage (außer 404) | über den Core (`useReportRequestError`) und `LoadingState` „fehlgeschlagen“ mit Wiederholen |

## Zustandstabelle des Scopes

`docs/development/architecture/plugins/molecular-data.md`, Regel 4.4,
bekommt (Änderung braucht die Freigabe des Owners):

| State | Kind | Lives in |
|---|---|---|
| Columns of the table (`getSnvColumns`) | domain, read only | backend, API cache per generation |
| Page and page size of the variant list | view | URL (view parameters `page`, `size`) |
| Layout of the variant papers | configuration | plugin settings `variantPaper`, read only through the layout adapter |

## Test-IDs (`testIds.ts`)

- `variantsPage`: `molecular-data.variants-page`
- `variantsCount`: `molecular-data.variants-count`
- `variantsPagination`: `molecular-data.variants-pagination`
  (oben; unten `…-pagination-bottom`); `variantsPageSize`:
  `molecular-data.variants-page-size`
- `variantsHeader`: `molecular-data.variants-header`
- `variantPaper(variantId)`: `molecular-data.variant-paper.<variantId>`
- `variantSlot(variantId, slotKey)`:
  `molecular-data.variant-slot.<variantId>.<slotKey>`; `slotKey` ist die
  `id`, bei Patienten-Slots `<id>.<patientId>`
- `variantsNothingLoaded`: `molecular-data.variants-nothing-loaded`

## Texte

Namespace `molecular-data`, de, en, fr: `entry.variants`,
`variants.count` (Plural), `variants.none`, `variants.nothingLoaded`,
`variants.toFilter`, „ja“/„nein“.

## Tests

- API (`getSnvColumns`, `getSnvTable`): URL und Parameter `filter`
  (Zeilenbereich), Antwort, `404 snv_cache_not_found`, ein anderer Fehler.
- Unit: Schema der Einstellungen (gültig, ungültig), `usePaperLayout`
  (Einstellung, Standard), `resolveLayout` (Labels je Sprache und Rückfall,
  `"*"` je Patient, fehlende Pfade und leere Slots fallen weg),
  `formatValue` (alle Typen, Listen, fehlend, `flag`).
- Integration (Seite mit gemocktem Backend): Paper und Slots je Variante,
  Patienten-Slot je Patient, fehlender Patient leer, Seitenwechsel und
  Größenwechsel ändern URL und Anfrage, ungültige `size` → 25, `page` zu groß → letzte Seite, `generation` neu →
  Spalten und Seite neu geholt, nichts geladen, Fehler.
- Kein Systemtest in diesem Task.

## Doku

- Interface-Katalog `docs/development/interfaces/plugins/molecular-data.md`
  (neue Endpunkte, Seite, Konfiguration).
- Techdocs: Einstellung `variantPaper` mit Beispiel und Feature
  `variants`.
- Zustandstabelle des Scopes (oben).

## Akzeptanz

Siehe Abschlusskriterien des Tasks. Geprüft im Browser gegen das lokale
Backend: Laden auf „Filter“, Wechsel auf „Varianten“, Paper mit den
Standard-Slots, Blättern, neues Laden.
