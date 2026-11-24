# NEW-molecular-data — Plugin `molecular-data`: Bereich für molekulare Daten

## State

- Goal/Status: Story angelegt; Planung beginnt als nächstes, weil das Plugin die Wurzel für `variant-filter` ist (2026-11-24)
- Next step: Umfang klären: Slot-Name, Texte, ob anfangs nur Hauptroute und Slot, Architektur-Scope (2026-11-24)
- Open:
  - Technischer Name der Hauptroute und des Slots (Vorschlag `genetics`, URL `/molecular-data/genetics/…`, Slot `molecular-data.genetics`) (2026-11-24)
  - Beschriftung in de und fr (Vorschlag „Genetik“, „Génétique“) (2026-11-24)
  - Ob die Hauptroute anfangs eine eigene Seite hat oder nur Sidebar-Einträge anderer Plugins (2026-11-24)
- Decided:
  - Eigenes Plugin `molecular-data` statt Route im Core oder im `variant-filter` (2026-11-24)
  - Name `molecular-data`, weil allgemeiner als nur genetische Daten (2026-11-24)
  - Beschriftung der Hauptroute vorerst „Genetics“, Standardlayout mit Kopfbereich und Sidebar (2026-11-24)
  - Eigene Story, vor dem Filter umzusetzen (2026-11-24)
- References: Notizen `NEW-variant-filter-basis` (Thema 1); Architektur `plugins.md`, Regel 5.3; Migration 3.2

State confirmed after entry 2026-11-24 — Anlage der Story (db8cfe34aca5)

## 2026-11-24 — Anlage der Story

### Discussed

- Herkunft: Thema 1 von `NEW-variant-filter-basis` (wo der Filter
  eingehängt wird). Neben „Übersicht“ (Core) und „Prozesse“
  (`process-manager`) kommt ein Bereich, in den mehrere Plugins für
  molekulare Daten kommen. Die Begründung für ein eigenes Plugin statt einer
  Route im Core steht dort.
- Der Owner sieht `molecular-data` als mehr als eine Task: eine eigene Story,
  die zuerst angegangen wird, weil sie die Wurzel für den Filter ist.
- Die Hauptroute darf vorerst „Genetics“ heißen.

### Decided

- Eigene Story `molecular-data` unter `EPIC-004`; `NEW-variant-filter-basis`
  hängt von ihr ab.
- Beschriftung der Hauptroute vorerst „Genetics“.

### Open

- Technischer Name von Hauptroute und Slot.
- Beschriftung in de und fr.
- Eigene Seite der Hauptroute oder nur Sidebar-Einträge.
