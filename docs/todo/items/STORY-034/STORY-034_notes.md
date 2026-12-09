# STORY-034 — Builder: Vorlage als JSON in einem Popup anzeigen

## State

- Goal/Status: 2026-12-09 In Klärung; Grundsätze entschieden, Darstellung im Popup wird per Mockup abgestimmt.
- Next step: 2026-12-09 Owner wählt zwischen den Mockup-Varianten (A: Baum und Rohdaten nebeneinander mit gekoppeltem Scrollen; B: verschachtelte Karten mit aufklappbaren Details und Rohdaten je Bereich).
- Open:
  - Darstellung im Popup: Variante A oder B oder Mischung (2026-12-09)
  - Ob das Core-Modal einen Dialog nur mit „Schließen“ ohne Erweiterung kann (2026-12-09)
- Decided:
  - Angezeigt wird das Speicherformat, also genau das, was beim Speichern ans Backend und in die DB geht (`templateToRequest`), mit dem aktuellen, auch ungespeicherten Stand (2026-12-09)
  - Der Knopf ist immer sichtbar; das Popup zeigt nur an, es bearbeitet und speichert nicht (2026-12-09)
  - Der Rohtext (JSON) lässt sich kopieren (2026-12-09)
  - Das Popup ist das Modal des Core (2026-12-09)
  - Neben dem Rohtext gibt es eine grafische Baumansicht (Prozess → Formulare → Felder) (2026-12-09)
- References: `src/plugins/process-builder/model/wire.ts`; `src/core/modals/types.ts`; EPIC-003

State confirmed after entry 2026-12-09 — Grundsätze und Darstellung (ad86227d0833)

## 2026-12-09 — Grundsätze und Darstellung

### Discussed

- Welches JSON: die interne Bearbeitungsform (Namen leer, entfernte Elemente mit `active: false`) oder das Speicherformat (Namen gebaut, aktive Elemente durchnummeriert, `field_value: null`, in eine Liste verpackt). Empfehlung: Speicherformat, weil die Anzeige dann dem entspricht, was gespeichert würde.
- Popup: Das Core-Modal `confirmWithBody` erlaubt einen frei gestalteten Inhalt bis Breite `xl`; für eine reine Ansicht wäre nur „Schließen“ nötig, das ist bei der Umsetzung zu prüfen.
- Knopf: immer sichtbar oder nur für Entwickler. Empfehlung: immer, weil er nichts verändert.
- Anschaulicher als reines JSON: Baumansicht mit Umschalter zum Rohtext, Kopieren immer sichtbar, Zähler als Zugabe; kleinere Alternative wäre nur JSON mit Syntax-Farben.
- Der Owner schlug zwei Formen vor: (A) Felder als Karten in einem Baum neben den Rohdaten, Scrollen in der einen Ansicht scrollt die andere mit; (B) Formulare und Felder als abgesetzte Karten mit den nötigsten Angaben, Details und Rohdaten je Bereich aufklappbar.

### Decided

- Speicherformat wird angezeigt (Owner).
- Knopf immer sichtbar, nur Anzeige, Rohtext kopierbar (Owner).
- Popup ist das Core-Modal (Owner).
- Baumansicht gefällt; Mockup für A und B wird erstellt (Owner).

### Open

- Wahl zwischen A und B nach dem Mockup.
