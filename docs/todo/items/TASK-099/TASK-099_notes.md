# TASK-099 — Builder: Layout der Bearbeitungsseite klären

## State

- Goal/Status: Besprechung läuft; Thema 1 (Gesamtaufteilung) mit drei Mockups vorgelegt (2026-11-04)
- Next step: Entscheidung des Owners zu Thema 1, danach Thema 2 (Neu/Öffnen/Speichern)
- Open:
  - Thema 1: Variante A, B oder C; Empfehlung B (2026-11-04)
- Decided:
- References: `STORY-019` (Vorschau), `STORY-020` (entfernte Elemente), `TASK-098` (Palette)

State confirmed after entry 2026-11-04 — Themenplan und erste Layout-Varianten (825e60748698)

## 2026-11-04 — Themenplan und erste Layout-Varianten

### Discussed

- Anlass: Der Owner findet die neue Bearbeitungsseite unaufgeräumt. Der alte Stand hatte links Werkzeuge zum Anlegen, in der Mitte die Arbeitsfläche und rechts den Papierkorb. Die Spalte links fehlt ihm, und die Knöpfe Neu/Öffnen oben gefallen ihm nicht.
- Befund: Die Kern-Seitenleiste zeigt nur den Eintrag „Editor“ und kostet etwa 320 px. Sie lässt sich pro Route abschalten (`layout: { sidebar: true }` in `src/plugins/process-builder/index.ts`).
- Themenplan: (1) Gesamtaufteilung, (2) Neu/Öffnen/Speichern, (3) Ort und Form der Palette, (4) Ort der Feld-Einstellungen, (5) Entfernte Elemente: eigene Spalte oder eingeblendet am Platz (STORY-020), (6) Vorschau-Umschalter (STORY-019).
- Thema 1, Varianten mit Mockup: A drei Spalten wie früher (Palette | Formular-Reiter und Felder, Einstellungen klappen am Feld auf | Papierkorb). Vorteil: nah am alten Stand. Nachteil: Der Baum wird zu Reitern, Unterformulare sind schlecht abbildbar, die Einstellungen machen die Liste unruhig. B Baum und Bausteine links, Felder in der Mitte, Eigenschaften und Entfernt rechts. Vorteil: übliches Builder-Muster, alles sichtbar, der Baum bleibt Ablageziel. Nachteil: Der Papierkorb ist nur ein Abschnitt. C schmale Werkzeugleiste mit Symbolen, Eigenschaften als schwebendes Fenster. Vorteil: viel Platz. Nachteil: Symbole ohne Text sind schwerer zu lesen, und das Fenster verdeckt Felder.
- Empfehlung: B. Bei allen Varianten fällt die Kern-Seitenleiste weg, und die Kopfzeile wird schlank (Name inline bearbeitbar, Menü „Vorlage“ mit Neu/Öffnen, Speichern rechts mit Hinweis „ungespeichert“).

### Open

- Thema 1: Wahl zwischen A, B und C
