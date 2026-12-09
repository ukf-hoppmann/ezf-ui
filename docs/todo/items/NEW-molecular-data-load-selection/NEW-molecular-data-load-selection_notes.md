# NEW-molecular-data-load-selection — molecular-data: Auswahl von Analyse und Probe vor dem Laden

## State

- Goal/Status: Story angelegt, Klärung noch nicht begonnen; Ausgangslage und offene Fragen sind festgehalten (2026-12-09)
- Next step: Mit dem Besitzer klären, was man vor dem Laden außer dem Patienten auswählen muss (2026-12-09)
- Open:
  - Was genau auszuwählen ist: nur die Analyse, oder Analyse und Probe(n), oder mehr (z. B. Rolle) (2026-12-09)
  - Ob die Probe durch die Analyse bestimmt ist oder getrennt gewählt werden muss (2026-12-09)
  - Welche Daten das Backend für die Auswahl liefert (heute gibt es dafür keinen Endpunkt im Plugin) und wie `loadSnvData` die Auswahl bekommt (Backend `TASK-007`) (2026-12-09)
  - Wie die Auswahl neben den Chips aussieht und was bei nur einer Möglichkeit passiert (2026-12-09)
- Decided:
  - Eigene Story unter `EPIC-004`, getrennt von der Ergebnistabelle; erst die richtige Kombination zum Laden klären, dann die Tabelle (2026-12-09)
- References: `EPIC-004` (Datenstruktur, Notiz 2026-12-09), `STORY-026`, `STORY-027`

State confirmed after entry 2026-12-09 — Ausgangslage (cb6d27327995)

## 2026-12-09 — Ausgangslage

### Discussed

Der Besitzer will vor der Tabelle das Laden klären: Ein Patient kann mehrere
Analysen haben, und wie es aussieht auch mehrere Proben. Es geht darum, die
richtige Kombination herauszusuchen. Gefragt ist, was man außer dem Patienten
vor dem Laden auswählen können muss.

Was wir wissen:

- **Heute:** `loadSnvData` bekommt nur `patient_ids`. Das Backend nimmt
  automatisch `analyses[0]` und meldet `TEMPORARY_ANALYSIS_AUTO_SELECTION`,
  „weil die UI noch keine Analyseauswahl übermittelt“. Die UI zeigt die Warnung
  als Banner. Die explizite Auswahl im Backend heißt Backend-`TASK-007`.
- **Datenmodell** (aus der Antwort von `getSnvTable`, Notiz in `EPIC-004`):
  Patient → Proben (`samples`, mit `sample_type` z. B. `germline` und
  `tissue_type`) → Sequenzen → `seq_ana_maps` → Analysen. Die Verbindung
  zwischen Sequenzen und Analysen ist n:m. Eine Analyse bestimmt also, welche
  Sequenzen und damit welche Proben (z. B. Keimbahn und Tumor) ihr zugrunde
  liegen. Eine Analyse hat `date_of_report`, `start_of_analysis`, `pipeline_id`,
  `reference_genome_id` und `qc`.
- Im Testsystem gibt es nur einen Patienten mit einer Analyse und einer Probe;
  der Fall „mehrere“ ist noch nicht gesehen.
- Der Zustand (`getSnvState`) nennt je geladenem Patienten die `analysis_id`.

Optionen, die zu klären sind (noch keine Empfehlung):

1. Nur die Analyse wählen; die Proben ergeben sich daraus. Einfach, aber nur
   richtig, wenn jede Analyse eindeutig zu ihren Proben gehört.
2. Analyse und Probe getrennt wählen. Mehr Kontrolle, aber nur sinnvoll, wenn
   das Backend beides getrennt entgegennimmt.
3. Ein Paket aus Patient und Analyse als eine Auswahlzeile (Chip pro
   Kombination), zeigt auch gleich Datum und Pipeline.

Die Wahl hängt davon ab, was das Backend dafür bereitstellt und annimmt; das
gehört zu `STORY-027`.

### Decided

- Eigene Story unter `EPIC-004`; die Ergebnistabelle (`STORY-025`) kommt danach.

### Open

- Alle Punkte unter `Open` im Kopf dieser Notizen.
