# EPIC-004 — VariantFilter-Plugin

## State

- Goal/Status: Epic offen; Aufbau der echten Antwort von `GET /getSnvTable` (Quelle `loaded`) ist beschrieben und dient als Grundlage für die Anzeige der Varianten (2026-12-09)
- Next step: Mit den beschriebenen Daten weitermachen: Typ für die Antwort, Aufbereitung zu einer Zeile je Variante, Anzeige (2026-12-09)
- Open:
  - Wie `general:`- und `variant:`-Spalten in `raw_data` auftauchen, ist an dieser Stichprobe nicht zu sehen; sie hat nur analysespezifische Annotationen (2026-12-09)
  - Antwort mit mehreren Patienten und mehreren Analysen noch nicht gesehen (2026-12-09)
  - Ob die Antwort ohne Parameter `filter` immer so aufgebaut ist oder nur bei einer kleinen Seite (2026-12-09)
- Decided:
  - Die Datenstruktur der Antwort steht im Log unter 2026-12-09 und gilt als Referenz (2026-12-09)
  - Als Test zeigt eine temporäre Debug-Box (`DebugLoadedDataBox`, Commit 7955bcd) Zustand und Varianten als Rohtext; sie wird zurückgebaut (2026-12-09)
- References: `STORY-025`, `STORY-026`, `STORY-027`; Debug-Box `src/plugins/molecular-data/state/DebugLoadedDataBox.tsx`

State confirmed after entry 2026-12-09 — Datenstruktur der geladenen Varianten (`getSnvTable`, Quelle `loaded`) (3a91e6361ae4)

## 2026-12-09 — Datenstruktur der geladenen Varianten (`getSnvTable`, Quelle `loaded`)

### Discussed

Der Besitzer hat die echte Antwort von `GET getSnvTable` (ohne Parameter, nach
dem Laden eines Patienten, ohne Filter) aus der Debug-Box geliefert. Das
Testsystem hat einen Patienten (Max Mustermann), eine Analyse und 6 Varianten
(Fixture `01_single_patient_single_analysis`). Daraus ergibt sich:

**Oberste Ebene**

- `source`: `"loaded"` (ohne angewendeten Filter).
- `total`: Anzahl aller Varianten (6), `offset`: Beginn der Seite (0).
- `variant_ids`: Ids der Varianten dieser Seite, **in Anzeigereihenfolge**.
  Die Reihenfolge der Schlüssel in `raw_data.variants` ist eine andere
  (alphabetisch nach Id); die Reihenfolge der Zeilen kommt nur aus
  `variant_ids`.
- `raw_data`: normalisiert, ein Objekt je Tabelle; jede Tabelle ist ein Objekt
  `Id → Zeile`. Es gibt keine Listen.

**Tabellen in `raw_data`** (Schlüssel → Inhalt)

| Tabelle | Schlüssel | Felder (Auswahl) |
|---|---|---|
| `patients` | Patienten-Id | `first_name`, `last_name`, `primary_hospital_id`, `date_of_birth`, `sex` (Personendaten, Regel 3.1 des Scopes) |
| `samples` | Proben-Id | `patient_id`, `tissue_type`, `sample_id`, `sample_type` (`germline`), `tumor_cell_content` |
| `sequences` | Sequenz-Id | `sample_id`, `file_id`, `sequence_name`, `sequence_metadata` (Objekt, z. B. `read_length`, `technology`) |
| `seq_ana_maps` | `<analysis_id>:<sequence_id>` | `analysis_id`, `sequence_id` (Verbindungstabelle Analyse–Sequenz) |
| `analyses` | Analyse-Id | `reference_genome_id`, `pipeline_id`, `file_id`, `date_of_report`, `start_of_analysis`, `qc` (freies Objekt) |
| `variants` | Varianten-Id | nur `id` und Verwaltungsfelder (`created_at`, `changed_at`, `created_by`); keine fachlichen Felder |
| `simple_variants` | eigene Id | `variant_id`, `reference_allele`, `alt_allele`, `variant_type`, `chromosome`, `start_position`, `end_position`, `reference_allele_hash`, `alt_allele_hash` |
| `analysis_specific_variants` | eigene Id | `variant_id`, `analysis_id`, `tool_id` (Vorkommen einer Variante in einer Analyse) |
| `annotations` | eigene Id | `annotation_name`, `annotation_value` (immer ein Text) |
| `annotation_maps` | `<annotation_id>:<analysis_specific_variant_id>` | `annotation_id`, `analysis_specific_variant_id` (Verbindungstabelle) |

**Verknüpfungen (so liest man eine Zeile der Tabelle)**

- Zeile = ein Eintrag aus `variant_ids`.
- Position und Allele: `simple_variants`, Eintrag mit `variant_id` = Varianten-Id
  (hier genau einer je Variante).
- Annotationen: `analysis_specific_variants` mit `variant_id` = Varianten-Id
  → `annotation_maps` mit `analysis_specific_variant_id` = deren Id
  → `annotations` mit `id` = `annotation_id`.
- Patient: `analysis_specific_variants.analysis_id` → `seq_ana_maps` →
  `sequences` → `samples` → `patients` (`patient_id`). Je Variante und Analyse
  gibt es einen `analysis_specific_variants`-Eintrag; mehrere Patienten
  bedeuten mehrere davon.
- Die Schlüssel der Verbindungstabellen sind zusammengesetzt aus beiden Ids mit
  `:`; die Felder im Wert enthalten dieselben Ids einzeln, sie müssen nicht
  zerlegt werden.

**Beobachtungen**

- `annotation_value` ist immer ein Text: Zahlen als `"24"`, Wahrheitswerte als
  `"True"`/`"False"`.
- Annotationen sind dedupliziert nach Name und Wert: dieselbe Annotation-Id
  hängt an mehreren Vorkommen (z. B. `is_hotspot = False`; `hugo_symbol =
  TESTGENE3` hängt an den beiden Varianten `7:300003` und `7:300004`).
- Es kommen genau die 18 Annotationsnamen aus `getSnvState.annotation_names`
  vor, je Vorkommen eine pro Name: `AAChange`, `CChange`, `ensembl_id`,
  `hgnc_id`, `hugo_symbol`, `is_flag`, `is_gene_positive_list`, `is_hotspot`,
  `is_oncogene`, `is_tumorsuppressor`, `localization`, `n_alt_count`,
  `n_ref_count`, `sequence_ontology`, `t_alt_count`, `t_ref_count`,
  `transcript`, `zygosity`.
- `reference_allele_hash`/`alt_allele_hash` sind 32 Byte als Zahlenliste (mit
  Nullen aufgefüllt); sie sind für die Anzeige nicht gedacht.
- `variant_type` hat im Test die Werte `germline`, `somatic`, `loh`,
  `tumor only` (mit Leerzeichen).
- Der Umfang der Antwort ist groß: 6 Varianten mit je 18 Annotationen; die
  Zuordnungen in `annotation_maps` machen den größten Teil aus.

**Die 6 Varianten der Stichprobe** (Position, Allele, Typ, Gen)

| Chrom. | Position | Ref → Alt | Typ | Gen |
|---|---|---|---|---|
| 1 | 100001 | A → G | germline | TESTGENE1 |
| 2 | 200002 | C → T | germline | TESTGENE2 |
| 7 | 300003 | G → A | germline | TESTGENE3 |
| 7 | 300004 | T → C | somatic | TESTGENE3 |
| 17 | 500006 | A → AT | tumor only | TESTGENE5 |
| X | 400005 | G → T | loh | TESTGENE4 |

(Reihenfolge der Tabelle hier nach `variant_ids`; die Zeile für `X:400005` ist
dort die letzte.)

### Decided

- Diese Beschreibung ist die Referenz für die Antwort von `getSnvTable`, bis ein
  Typ in `types.ts` sie ersetzt.
- Die Zeilen der Tabelle folgen `variant_ids`; die Reihenfolge der Schlüssel in
  `raw_data` wird nicht benutzt.

### Open

- Wie `general:`- und `variant:`-Spalten in `raw_data` erscheinen: die Stichprobe
  hat nur analysespezifische Annotationen.
- Mehrere Patienten und mehrere Analysen: Aufbau der Verknüpfungen ungeprüft.
- Ob die Antwort ohne Parameter `filter` bei größeren Seiten gleich aufgebaut
  ist.
