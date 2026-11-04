# TASK-099 — Builder: Layout der Bearbeitungsseite klären

## State

- Goal/Status: Besprechung läuft; Themen 1 bis 5 entschieden, Thema 6 (Vorschau) vorgelegt (2026-11-04)
- Next step: Entscheidung des Owners zu Thema 6, dann Spec schreiben und Umsetzungs-Tasks vorschlagen
- Open:
  - Thema 6: Umschalter „Bearbeiten | Vorschau“ (2026-11-04)
  - Später prüfen: Vorlage als Wurzel im Baum mit Bearbeitung rechts statt Titel (2026-11-04)
- Decided:
  - Kern-Seitenleiste bleibt; später einer von mehreren Einträgen (2026-11-04)
  - Variante B: Baum und Bausteine links, Felder Mitte, Eigenschaften und Entfernt rechts; Elemente bleiben einzeln umstellbar (2026-11-04)
  - Kopfzeile über allen Spalten: Name als Titel, Knöpfe „Neu“ und „Öffnen ▾“, Speichern rechts (2026-11-04)
  - Bausteine als Liste ohne Knöpfe, Vorschlag 2: Gruppen Formulare und Felder, Felder mit Zwischentiteln, aufklappbar, Optik wie früher (2026-11-04)
  - Überschriften „Aufbau“ (Baum) und „Hinzufügen“ (Bausteine) (2026-11-04)
  - Formularname als bearbeitbarer Titel der Mitte, Entfernen im Menü ⋯, rechts nur Feld-Einstellungen (2026-11-04)
  - Jede Komponente in einem eigenen Paper (2026-11-04)
  - Bereich „Entfernt“ rechts statt am Platz; Umsetzung in STORY-020, deren Spec angepasst (2026-11-04)
- References: `STORY-019` (Vorschau), `STORY-020` (entfernte Elemente), `TASK-081` (Thema 8), `TASK-098` (Palette)

State confirmed after entry 2026-11-04 — Thema 5: entfernte Elemente im Bereich rechts (93f4930c129f)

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

## 2026-11-04 — Thema 2: Neu/Öffnen/Speichern in der Kopfzeile (a)

### Discussed

- Varianten: a Kopfzeile über allen Spalten (Name als Titel direkt bearbeitbar, Menü „Vorlage“ mit Neu und Öffnen, Speichern rechts mit Hinweis „ungespeichert“); b Abschnitt „Vorlage“ oben in der linken Spalte wie früher, Speichern oben rechts. Empfehlung a.
- Frage des Owners: Ist das ohne echten neuen Code verschiebbar? Antwort: Teilweise. Heute ist die Knopfleiste eine lokale Funktion `Toolbar` in `EditorPage.tsx`, der Name ein eigenes `LabelTextField`. Für a braucht es eine kleine neue Komponente `TemplateHeader` (Titel, Knöpfe, Hinweis), danach ist sie frei platzierbar. Neu für a: der direkt bearbeitbare Titel. Das Menü „Vorlage ▾“ mit „Öffnen…“ als Untermenü bräuchte `TemplateMenu` aus der öffentlichen API des ProcessManagers (heute nur `TemplatePicker` exportiert). Ohne API-Änderung geht: „Neu“ und „Öffnen ▾“ (`TemplatePicker` mit Pfeil) als zwei schlanke Knöpfe in der Kopfzeile.

### Decided

- Variante a als Plan, wird ausprobiert. Grund: Owner folgt der Empfehlung, Bausteine bleiben einzeln umstellbar.

### Open

- Thema 2: Menü „Vorlage ▾“ (braucht Export von `TemplateMenu`) oder zwei schlanke Knöpfe „Neu“ und „Öffnen ▾“ ohne API-Änderung
- Thema 3: Form der Bausteine

## 2026-11-04 — Thema 2 Detail und Thema 3: zwei Knöpfe, Bausteine als Liste

### Discussed

- Thema 2 Detail: Menü „Vorlage ▾“ (braucht Export von `TemplateMenu`) gegen zwei Knöpfe „Neu“ und „Öffnen ▾“ ohne API-Änderung.
- Thema 3 Varianten: i Liste aller Bausteine untereinander, ersetzt die Knöpfe „+ Formular hinzufügen“ und „+ Feld“ (Klick fügt beim gewählten Element ein, Ziehen legt gezielt ab); ii Raster in zwei Spalten mit gekürzten Namen; iii Knöpfe bleiben, Palette dazu. Empfehlung i.
- Einwand des Owners zu i: „Formular“ als erster Eintrag der Liste wirkt wie ein Feld. Formulare und Felder müssen gut trennbar sein. Optisch eher wie der alte Stand (Überschriften mit Pfeil, eingerückte Einträge mit Symbol, Trennlinie).

### Decided

- Start mit zwei Knöpfen „Neu“ und „Öffnen“ in der Kopfzeile, ohne Menü. Grund: Entscheidung des Owners; kein Eingriff in die API des ProcessManagers.
- Bausteine als Liste ohne Knöpfe (Variante i), aber mit klarer Trennung zwischen Formular und Feldern und Optik nach dem alten Stand. Grund: Owner findet die Liste gut, die gemeinsame Liste ist missverständlich.

### Open

- Thema 3: Gestaltung der Trennung von Formular und Feldern (Vorschläge vorgelegt)

## 2026-11-04 — Thema 3: Gestaltung der Bausteine (Vorschlag 2)

### Discussed

- Vorschläge: 1 zwei Gruppen „Formulare“ und „Felder“ wie früher; 2 wie 1, Felder mit Zwischentiteln „Text und Zahlen“, „Zeit“, „Auswahl“, „Verschachtelung“; 3 „Neues Hauptformular“ als gestrichelte Fläche über einem gerahmten Block „Felder“; 4 „+ Hauptformular“ als letzte Zeile im Baum, Bausteine nur Felder. Gemeinsam: aufklappbare Überschriften mit Pfeil, eingerückte Einträge, eigenes Symbol für Formulare (Blatt mit Plus), Unterformular als Doppelordner, Griff erst beim Darüberfahren. Empfehlung 2.
- Hinweis: Baum und Bausteine stehen untereinander; heißen beide „Formulare“, ist es missverständlich. Vorschlag: Baum „Aufbau“, Bausteine „Hinzufügen“.

### Decided

- Vorschlag 2: Gruppen „Formulare“ (Neues Hauptformular) und „Felder“ mit Zwischentiteln, aufklappbar, eingerückt, Optik wie früher. Grund: Entscheidung des Owners nach Empfehlung.

### Open

- Benennung der Überschriften von Baum und Bausteinen
- Thema 4: Ort der Formular- und Feld-Einstellungen

## 2026-11-04 — Benennung, Thema 4 (Einstellungen) und Abgrenzung durch Paper

### Discussed

- Thema 4 Varianten: a Formularname als direkt bearbeitbarer Titel der Mitte, „Formular entfernen“ im Menü ⋯ daneben, rechts nur die Einstellungen des gewählten Felds; b rechts immer die Eigenschaften des gewählten Elements (Feld, sonst Formular). Empfehlung a.
- Idee des Owners: Im Baum über den Formularen wieder die Vorlage als Wurzel; Klick auf Vorlage oder Formular öffnet rechts den Editor dieses Elements (nur Name änderbar). Damit könnten die zwei breiten Namensfelder entfallen. Das entspricht Variante b. Bestätigt: Bei Vorlage und Formular ist heute nur der Name bearbeitbar (dazu Formular entfernen).
- Idee des Owners: Die einzelnen Komponenten durch Paper abtrennen, wie im alten Stand, damit jedes Element abgehoben ist und sich gruppiert. Einschätzung: gut; je Komponente ein Paper (links „Aufbau“ und „Hinzufügen“, Mitte Feldliste, rechts „Eigenschaften“ und „Entfernt“), kein Paper im Paper, schlicht (outlined bzw. leicht abgehobene Fläche) und in Hell und Dunkel prüfen.

### Decided

- Überschriften: Baum „Aufbau“, Bausteine „Hinzufügen“. Grund: vermeidet zweimal „Formulare“; kann später geändert werden.
- Thema 4 Variante a als Plan. Grund: Entscheidung des Owners nach Empfehlung; später prüfen, ob b besser ist.
- Komponenten werden durch Paper abgetrennt, je Komponente eines. Grund: Idee des Owners, gruppiert wie im alten Stand.

### Open

- Später prüfen: Vorlage als Wurzel im Baum mit Bearbeitung rechts (Variante b) statt Titel
- Thema 5: entfernte Elemente (Spalte gegen Einblenden am Platz, STORY-020)

## 2026-11-04 — Thema 5: entfernte Elemente im Bereich rechts

### Discussed

- Konflikt: Spec STORY-020 sah „keine eigene Spalte“ vor (Schalter, Einblenden am Platz). Optionen: Bereich „Entfernt“ rechts wie früher, nur am Platz, beides. Empfehlung: Bereich rechts.
- Frage des Owners: Wird das hier umgesetzt oder in STORY-020? Antwort: in STORY-020; die Layout-Umsetzung legt nur die rechte Spalte an, das Paper „Entfernt“ kommt mit STORY-020.

### Decided

- Bereich „Entfernt“ als Paper rechts unter „Eigenschaften“, gruppiert nach Formularen und Feldern; kein Einblenden am Platz. Grund: Entscheidung des Owners. Ziel, Spec und Notizen von STORY-020 am 2026-11-04 angepasst.
- Umsetzung des Bereichs in STORY-020, nicht in den Layout-Tasks.

### Open

- Thema 6: Ort und Wirkung des Umschalters „Bearbeiten | Vorschau“ (STORY-019)
