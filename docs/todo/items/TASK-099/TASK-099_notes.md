# TASK-099 — Builder: Layout der Bearbeitungsseite klären

## State

- Goal/Status: Besprechung läuft; Thema 1 entschieden, Thema 2 (Neu/Öffnen/Speichern) vorgelegt (2026-11-04)
- Next step: Entscheidung des Owners zu Thema 2, danach Thema 3 (Palette)
- Open:
  - Thema 2: Ort und Form von Neu/Öffnen/Speichern (2026-11-04)
- Decided:
  - Kern-Seitenleiste bleibt; später einer von mehreren Einträgen (2026-11-04)
  - Variante B: Baum und Bausteine links, Felder Mitte, Eigenschaften und Entfernt rechts; Elemente bleiben einzeln umstellbar (2026-11-04)
- References: `STORY-019` (Vorschau), `STORY-020` (entfernte Elemente), `TASK-098` (Palette)

State confirmed after entry 2026-11-04 — Thema 1: Gesamtaufteilung entschieden (Variante B), Seitenleiste bleibt (536a2237351a)

## 2026-11-04 — Themenplan und erste Layout-Varianten

### Discussed

- Anlass: Der Owner findet die neue Bearbeitungsseite unaufgeräumt. Der alte Stand hatte links Werkzeuge zum Anlegen, in der Mitte die Arbeitsfläche und rechts den Papierkorb. Die Spalte links fehlt ihm, und die Knöpfe Neu/Öffnen oben gefallen ihm nicht.
- Befund: Die Kern-Seitenleiste zeigt nur den Eintrag „Editor“ und kostet etwa 320 px. Sie lässt sich pro Route abschalten (`layout: { sidebar: true }` in `src/plugins/process-builder/index.ts`).
- Themenplan: (1) Gesamtaufteilung, (2) Neu/Öffnen/Speichern, (3) Ort und Form der Palette, (4) Ort der Feld-Einstellungen, (5) Entfernte Elemente: eigene Spalte oder eingeblendet am Platz (STORY-020), (6) Vorschau-Umschalter (STORY-019).
- Thema 1, Varianten mit Mockup: A drei Spalten wie früher (Palette | Formular-Reiter und Felder, Einstellungen klappen am Feld auf | Papierkorb). Vorteil: nah am alten Stand. Nachteil: Der Baum wird zu Reitern, Unterformulare sind schlecht abbildbar, die Einstellungen machen die Liste unruhig. B Baum und Bausteine links, Felder in der Mitte, Eigenschaften und Entfernt rechts. Vorteil: übliches Builder-Muster, alles sichtbar, der Baum bleibt Ablageziel. Nachteil: Der Papierkorb ist nur ein Abschnitt. C schmale Werkzeugleiste mit Symbolen, Eigenschaften als schwebendes Fenster. Vorteil: viel Platz. Nachteil: Symbole ohne Text sind schwerer zu lesen, und das Fenster verdeckt Felder.
- Empfehlung: B. Bei allen Varianten fällt die Kern-Seitenleiste weg, und die Kopfzeile wird schlank (Name inline bearbeitbar, Menü „Vorlage“ mit Neu/Öffnen, Speichern rechts mit Hinweis „ungespeichert“).

### Open

- Thema 1: Wahl zwischen A, B und C

## 2026-11-04 — Thema 1: Gesamtaufteilung entschieden (Variante B), Seitenleiste bleibt

### Discussed

- Annahme in den Mockups war, die Kern-Seitenleiste mit dem einzigen Eintrag „Editor“ wegzulassen.
- Code-Stand: `FormTree` und `FieldPalette` sind eigene Komponenten. Die Palette steckt heute aber in `FieldsEditor` zusammen mit `FieldList` und `FieldSettings`; das gewählte Feld ist dort lokaler Zustand. Für Variante B müssen Palette und Einstellungen aus `FieldsEditor` herausgelöst und die Feldauswahl nach oben gezogen werden (Kontext oder Adresse).

### Decided

- Seitenleiste bleibt. Grund: Sie wird später umgehängt, dann ist der Builder einer von mehreren Einträgen.
- Variante B als Plan: Baum und Bausteine links, Felder in der Mitte, Eigenschaften und Entfernt rechts. Grund: Baum und Bausteine sind einzelne Elemente; sieht es nicht gut aus, werden sie anders angeordnet.

### Open

- Thema 2: Neu/Öffnen/Speichern
