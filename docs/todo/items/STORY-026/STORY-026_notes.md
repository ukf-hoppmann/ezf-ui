# STORY-026 — Plugin `molecular-data`: Bereich für molekulare Daten

## State

- Goal/Status: Planung läuft; Zielbild: Daten-Plugin ähnlich `patient`, das genetische Daten für weitere Plugins bereitstellt (2026-11-24)
- Next step: Thema 1: technischer Name von Hauptroute und Slot entscheiden (2026-11-24)
- Open:
  - Technischer Name der Hauptroute und des Slots (Vorschlag `genetics`, URL `/molecular-data/genetics/…`, Slot `molecular-data.genetics`) (2026-11-24)
  - Beschriftung in de und fr (Vorschlag „Genetik“, „Génétique“) (2026-11-24)
  - Ob die Hauptroute anfangs eine eigene Seite hat oder nur Sidebar-Einträge anderer Plugins (2026-11-24)
  - Welche genetischen Daten `molecular-data` bereitstellt und ab wann (2026-11-24)
- Decided:
  - Eigenes Plugin `molecular-data` statt Route im Core oder im `variant-filter` (2026-11-24)
  - Name `molecular-data`, weil allgemeiner als nur genetische Daten (2026-11-24)
  - Beschriftung der Hauptroute vorerst „Genetics“, Standardlayout mit Kopfbereich und Sidebar (2026-11-24)
  - Eigene Story, vor dem Filter umzusetzen (2026-11-24)
- References: Notizen `STORY-025` (Thema 1); Architektur `plugins.md`, Regel 5.3; Migration 3.2

State confirmed after entry 2026-11-24 — Zielbild und Themenplan (cc134f308dd4)

## 2026-11-24 — Anlage der Story

### Discussed

- Herkunft: Thema 1 von `STORY-025` (wo der Filter
  eingehängt wird). Neben „Übersicht“ (Core) und „Prozesse“
  (`process-manager`) kommt ein Bereich, in den mehrere Plugins für
  molekulare Daten kommen. Die Begründung für ein eigenes Plugin statt einer
  Route im Core steht dort.
- Der Owner sieht `molecular-data` als mehr als eine Task: eine eigene Story,
  die zuerst angegangen wird, weil sie die Wurzel für den Filter ist.
- Die Hauptroute darf vorerst „Genetics“ heißen.

### Decided

- Eigene Story `molecular-data` unter `EPIC-004`; `STORY-025`
  hängt von ihr ab.
- Beschriftung der Hauptroute vorerst „Genetics“.

### Open

- Technischer Name von Hauptroute und Slot.
- Beschriftung in de und fr.
- Eigene Seite der Hauptroute oder nur Sidebar-Einträge.

## 2026-11-24 — Zielbild und Themenplan

### Discussed

- Zielbild des Owners (für später): `molecular-data` wird ein Daten-Plugin
  ähnlich `patient`. Es stellt die genetischen Daten für weitere Plugins
  bereit (öffentliche API mit State und Endpunkten), statt dass jedes Plugin
  sie selbst lädt.
- Das geht über die bisherige Entscheidung hinaus, State und Endpunkte erst
  mit einem zweiten Nutzer aufzunehmen (Regel 5.3, Migration 3.2). Wann und
  welche Daten (z. B. die Endpunkte von `VariantFilter`) hierher wandern,
  wird später besprochen.
- Themenplan: 1. Technischer Name von Hauptroute und Slot. 2. Beschriftung
  in de und fr. 3. Eigene Seite der Hauptroute oder nur Sidebar-Einträge.
  4. Architektur-Scope. Später: Daten-Plugin (welche Daten, welche API).

### Open

- Welche genetischen Daten `molecular-data` bereitstellt und ab wann.
