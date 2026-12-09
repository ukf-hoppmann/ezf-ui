# STORY-034 — Builder: Vorlage als JSON in einem Popup anzeigen

## State

- Goal/Status: 2026-12-09 In Klärung; Darstellung entschieden (Kombination aus A und B), offen ist nur noch der Dialog im Core.
- Next step: 2026-12-09 Owner entscheidet, wie der Dialog nur mit „Schließen“ entsteht (kleine Core-Erweiterung oder vorhandenes Modal); danach Spec schreiben.
- Open:
  - Dialog nur zum Ansehen: `confirmWithBody` hat immer „Abbrechen“ und „Bestätigen“; Vorschlag: kleine Erweiterung im Core (2026-12-09)
- Decided:
  - Angezeigt wird das Speicherformat, also genau das, was beim Speichern ans Backend und in die DB geht (`templateToRequest`), mit dem aktuellen, auch ungespeicherten Stand (2026-12-09)
  - Der Knopf ist immer sichtbar; das Popup zeigt nur an, es bearbeitet und speichert nicht (2026-12-09)
  - Der Rohtext (JSON) lässt sich kopieren (2026-12-09)
  - Das Popup ist das Modal des Core (2026-12-09)
  - Darstellung: Kombination – Karten mit Details und Rohdaten je Bereich (Variante B) als Grundansicht, dazu ein Umschalter auf Baum und gesamtes JSON nebeneinander mit gekoppeltem Scrollen (Variante A) (2026-12-09)
  - Umfang: nur UI im Plugin `process-builder`; neue, eigene Komponente, die der Knopf über das Modal öffnet; bestehende Logik bleibt unverändert, `templateToRequest` wird nur gelesen (2026-12-09)
- References: `src/plugins/process-builder/model/wire.ts`; `src/core/modals/types.ts`; `src/core/modals/ConfirmModal.tsx`; EPIC-003

State confirmed after entry 2026-12-09 — Variante und Umfang (2cad8a5614d9)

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

## 2026-12-09 — Variante und Umfang

### Discussed

- Mockup mit Variante A (Baum und Rohdaten nebeneinander, gekoppeltes Scrollen) und B (Karten mit aufklappbaren Details und Rohdaten je Bereich) gezeigt; Kombination als dritte Möglichkeit vorgeschlagen.
- Der Owner fragte, ob nur UI betroffen ist und außer dem Knopf nichts in die bestehende Struktur eingreift. Antwort: Im Builder ja – neue Komponente, Knopf in `EditorFooter`, Aufruf in der Bearbeitungsseite, Texte und Test-IDs; die Speicherlogik wird nur gelesen.
- Einschränkung: `confirmWithBody` zeigt immer „Abbrechen“ und „Bestätigen“ und gibt dem Inhalt keine feste Höhe. Möglichkeiten: (1) kleine Core-Erweiterung, ein Dialog mit Inhalt und nur „Schließen“ (sauber, berührt aber Core und dessen Schnittstellendoku); (2) `confirmWithBody` mit umbenannten Knöpfen weiterverwenden (kein Core-Eingriff, aber ein sinnloser zweiter Knopf); (3) eigener MUI-Dialog im Plugin (umgeht den Core-Mechanismus, widerspricht der Entscheidung „Core-Modal“). Empfehlung: (1).

### Decided

- Kombination aus A und B (Owner).
- Nur UI, eigene Komponente, die der Knopf über das Modal öffnet (Annahme des Owners, durch Prüfung des Codes bestätigt; Ausnahme Dialog, siehe Open).

### Open

- Wahl zwischen (1), (2) und (3) für den Dialog.
