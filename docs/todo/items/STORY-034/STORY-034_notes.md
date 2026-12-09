# STORY-034 — Builder: Vorlage als JSON in einem Popup anzeigen

## State

- Goal/Status: 2026-12-09 In Klärung; Darstellung entschieden (Kombination aus A und B), offen ist nur noch der Dialog im Core.
- Next step: 2026-12-09 Owner bestätigt den Entwurf der konfigurierbaren Knöpfe und Höhe im Core-Modal; danach Spec schreiben.
- Open:
  - Entwurf der Core-Erweiterung: Knöpfe als Liste (`actions`) mit Text, Aussehen, Seite, schließt ja/nein, Ergebnis, optionaler Handler; Höhe (`height`) zusätzlich zur Breite; ohne Angabe das heutige Verhalten (2026-12-09)
  - Ob die Erweiterung als eigener Task (Core) vor der Ansicht kommt (2026-12-09)
- Decided:
  - Angezeigt wird das Speicherformat, also genau das, was beim Speichern ans Backend und in die DB geht (`templateToRequest`), mit dem aktuellen, auch ungespeicherten Stand (2026-12-09)
  - Der Knopf ist immer sichtbar; das Popup zeigt nur an, es bearbeitet und speichert nicht (2026-12-09)
  - Der Rohtext (JSON) lässt sich kopieren (2026-12-09)
  - Das Popup ist das Modal des Core (2026-12-09)
  - Darstellung: Kombination – Karten mit Details und Rohdaten je Bereich (Variante B) als Grundansicht, dazu ein Umschalter auf Baum und gesamtes JSON nebeneinander mit gekoppeltem Scrollen (Variante A) (2026-12-09)
  - Umfang: nur UI im Plugin `process-builder`; neue, eigene Komponente, die der Knopf über das Modal öffnet; bestehende Logik bleibt unverändert, `templateToRequest` wird nur gelesen (2026-12-09)
  - Dialog über Weg 1: Erweiterung des Core-Modals statt Umbenennen der Knöpfe oder eigenem Dialog (2026-12-09)
- References: `docs/development/architecture/core.md` (Dialoge, Regel 2.1); `docs/development/interfaces/core/modals.md`; `src/plugins/process-builder/model/wire.ts`; `src/core/modals/types.ts`; `src/core/modals/ConfirmModal.tsx`; EPIC-003

State confirmed after entry 2026-12-09 — Erweiterung des Core-Modals (16a1a3b542fe)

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

## 2026-12-09 — Erweiterung des Core-Modals

### Discussed

- Owner wählt Weg 1 und schlägt vor: kein neuer Dialog, sondern konfigurierbare Knöpfe und Größe am bestehenden Dialog; ohne Konfiguration das heutige Verhalten; mehrere Knöpfe mit eigener Funktion möglich.
- Prüfung: Die Architektur sieht das vor (`core.md`, Dialoge: „if that does not fit, `modals` is extended“). Betroffen sind nur `confirm` und `confirmWithBody` (`ConfirmModal`); `alert` bleibt.
- Entwurf: `actions` als Liste; je Knopf Text, Aussehen (`text`/`outlined`/`contained`), Seite (links/rechts), ob er schließt, mit welchem Ergebnis (`confirmed`), und ein optionaler Handler, der die aktuellen Daten des Inhalts bekommt (z. B. Kopieren ohne Schließen). Das Ergebnis nennt zusätzlich, welcher Knopf geschlossen hat. `height` (`auto`/`full`) neben `maxWidth`. Escape und Klick daneben schließen weiter nicht.
- Umfang geschätzt: Typen, `ConfirmModal`, `createModals` je wenige Zeilen; neue Unit-Tests; Schnittstellendoku `modals.md`, `interfaces.md`; Demo-Seite optional. Bestehende Aufrufer (5) bleiben unverändert.

### Open

- Bestätigung des Entwurfs; Aufteilung in Task Core-Erweiterung und Task Ansicht.
