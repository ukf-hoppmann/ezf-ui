# TASK-099 — Builder: Layout der Bearbeitungsseite klären

## State

- Goal/Status: Besprechung abgeschlossen, Spec geschrieben, Umsetzung in STORY-022; wartet auf Bestätigung (2026-11-04)
- Next step: Bestätigung durch den Owner
- Open:
- Decided:
  - Alle Layout-Entscheidungen der Themen 1 bis 6 stehen in der Spec (2026-11-04)
  - Bereich „Entfernt“ in STORY-020, Vorschau in STORY-019; deren Specs angepasst (2026-11-04)
  - Umsetzung: STORY-022 mit TASK-104, TASK-107, TASK-105, TASK-106, TASK-108 (2026-11-05)
  - Spec bleibt hier; Umsetzungs-Tasks haben eigene Specs mit Auszügen (2026-11-04)
  - Bäume teilen nur das Aussehen über `src/shared` (TASK-107) (2026-11-04)
  - Ein Baustein „Formular“: im Baum Hauptformular, in der Feldliste Unterformular (TASK-106) (2026-11-04)
  - Kopfzeile und Vorlagenname neu geregelt in TASK-108 (2026-11-05)
- References: `TASK-099_spec.md`, `STORY-022`, `TASK-104` bis `TASK-108`, `STORY-019`, `STORY-020`

State confirmed after entry 2026-11-05 — „Später prüfen“ erledigt durch TASK-108 (ad3f05fc63dd)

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

## 2026-11-04 — Thema 6: Vorschau-Umschalter in der Kopfzeile; Spec geschrieben

### Discussed

- Optionen: a Umschalter in der Kopfzeile, Vorschau auf derselben Seite (links nur „Aufbau“, Mitte `FormView`, rechts und „Hinzufügen“ ausgeblendet); b eigene Seite oder großer Dialog. Empfehlung a.

### Decided

- Variante a. Grund: Entscheidung des Owners; passt zur Spec von STORY-019, die am 2026-11-04 angepasst wurde.
- Spec `TASK-099_spec.md` mit allen Entscheidungen der Themen 1 bis 6 geschrieben.

### Open

- Umsetzungs-Tasks vorgeschlagen, Freigabe des Owners steht aus

## 2026-11-04 — Umsetzung angelegt: STORY-022 mit drei Tasks

### Discussed

- Vorschlag: neue Story unter EPIC-003 mit der Spec dieses Tasks als Grundlage, drei Tasks nacheinander (alle ändern die Bearbeitungsseite), Start erst nach TASK-101 und TASK-102 der Vorschau.

### Decided

- Freigegeben vom Owner: STORY-022 „Builder: Bearbeitungsseite im neuen Layout“ mit TASK-104 (Kopfzeile und Formulartitel), TASK-105 (drei Spalten mit Papers, Eigenschaften rechts), TASK-106 (Bausteinliste „Hinzufügen“). Abhängigkeiten: TASK-104 nach TASK-101 und TASK-102, dann TASK-105, dann TASK-106. TASK-099 hängt jetzt unter STORY-022.

## 2026-11-04 — Specs der Umsetzungs-Tasks

### Discussed

- Vorschlag: Spec von TASK-099 zu STORY-022 umziehen. Owner lehnt ab: Die Spec gehört in die Klärung; die relevanten Teile kommen zusätzlich in die Umsetzungs-Tasks, damit sie sich einzeln umsetzen lassen.

### Decided

- Spec bleibt bei TASK-099. TASK-104, TASK-105 und TASK-106 haben je eine eigene Spec mit dem relevanten Auszug, Voraussetzungen, betroffenen Komponenten, Abgrenzung und Abnahme.

## 2026-11-04 — Baum der Detailansicht im Builder wiederverwenden?

### Discussed

- Frage des Owners: Lässt sich der Baum der Detailansicht (`ProcessTreeView`, ProcessManager) für den Builder konfigurierbar wiederverwenden, statt einer eigenen Komponente?
- Befund: Es ist heute nicht so. Beide nutzen `SimpleTreeView` von MUI; das Aussehen (`treeStyle`: Führungslinie, gewählte Zeile mit Balken) ist fast wörtlich kopiert. `ProcessTreeView` ist schon öffentliche API des ProcessManagers.
- Unterschiede: Daten (Prozess mit Einträgen, Subform-Feldern als Gruppen mit Anzahl gegen Vorlage mit verschachtelten Unterformularen ohne Einträge); Auswahl (Subform-Gruppen nicht wählbar gegen Unterformulare wählbar); Zusätze (Punkt „ungespeichert“ und Zähler gegen Griff, Sortieren, Ablageziel, Hervorheben beim Drop und Fehlermarke).
- Optionen: A ein Baum für beide, konfigurierbar (Daten, Zeilenaufbau, wählbare Knoten, Hülle je Zeile für Ziehen und Ablegen). Spart wenig, weil der gemeinsame Teil klein ist; die öffentliche API des ProcessManagers würde um Bedürfnisse des Builders wachsen; jede Änderung an einem Baum gefährdet den anderen. B nur das Aussehen teilen: `treeStyle` und eine schlichte Zeile (Symbol, Text, optionales Element rechts) nach `src/shared`; jede Seite behält ihre Logik. Beseitigt die Kopie und hält beide Bäume gleich aussehend. C so lassen.
- Empfehlung: B.

### Open

- Baum: nur Aussehen teilen (B), ein Baum für beide (A) oder so lassen (C)

## 2026-11-04 — Baum: nur Aussehen teilen

### Decided

- Option B: Stil des Baums, schlichte Zeile und Zeilentext (`RowText`, lange Namen) nach `src/shared`; `ProcessTreeView` und `FormTree` behalten Daten und Logik. Grund: Entscheidung des Owners nach Empfehlung; beseitigt die Kopie des Stils, ohne die API des ProcessManagers um Builder-Bedürfnisse zu erweitern.
- Umsetzung in TASK-107 (mit Spec) unter STORY-022, vor TASK-105; TASK-105 hängt jetzt auch von TASK-107 ab.

## 2026-11-04 — Idee: ein Baustein „Formular“, die Ablage entscheidet

### Discussed

- Idee des Owners: Statt „Neues Hauptformular“ und Feldtyp „Unterformular“ ein Baustein „Formular“. Ablage zwischen die Hauptformulare im Baum ergibt ein Hauptformular; Ablage auf ein Formular im Baum oder in die Feldliste ergibt ein Unterformular (Subform-Feld).
- Einschätzung: sinnvoll. Ein Begriff weniger; die Gruppe „Verschachtelung“ in „Felder“ entfällt. Technisch klein: Feldtyp `form` in Liste und auf `formTarget` gibt es schon (TASK-098); neu ist nur die Einfügestelle zwischen Hauptformularen für einen neuen Baustein (`canDrop`/`applyDrop`).
- Bedingungen: deutlich unterscheidbare Ziele (Linie zwischen Hauptformularen = Einfügestelle, Fläche auf einem Formular = hinein); das gezogene Schild zeigt, was entsteht („Neues Hauptformular“ oder „Neues Unterformular“); Klick ohne Ziehen braucht eine feste Regel, Vorschlag: Klick legt ein Hauptformular am Ende an, ein Unterformular nur per Ziehen; Tastatur wie beim Ziehen.
- Folgen: Abschnitt 4 der Spec ändern (Gruppe „Formulare“ mit Baustein „Formular“, Feldtyp „Unterformular“ raus aus „Felder“), Spec von TASK-106 anpassen; Ziehen eines Hauptformulars war dort ausgeschlossen.

### Open

- Ein Baustein „Formular“ mit Ablage-Regel: übernehmen? Klick-Regel? Teil von TASK-106 oder eigener Task?

## 2026-11-04 — Baustein „Formular“: Ablage-Regel nach Bereich

### Discussed

- Vorschlag des Owners statt Unterscheidung im Baum: Ablage im Baum ergibt immer ein Hauptformular, Ablage in der Feldliste immer ein Unterformular (Subform-Feld). Die Ablagezone macht klar, was entsteht; im Baum muss nicht zwischen „zwischen“ und „hinein“ unterschieden werden.
- Einschätzung: passt und ist eindeutiger als die Unterscheidung im Baum. Folge: Der Baustein „Formular“ auf einem Formular im Baum legt kein Unterformular mehr dort an (für Feldtypen bleibt die Ablage auf ein Formular im Baum wie in TASK-098). Position im Baum: Linie auf Ebene der Hauptformulare an der Stelle des Zeigers; über einem Unterformular gilt die Stelle hinter dessen Hauptformular.

### Decided

- Ein Baustein „Formular“ in der Gruppe „Formulare“; Feldtyp „Unterformular“ und Zwischentitel „Verschachtelung“ entfallen aus „Felder“. Ablage im Baum = Hauptformular an der Linie; Ablage in der Feldliste (auch leeres Formular) = Unterformular-Feld an der Stelle; Klick = Hauptformular am Ende. Das gezogene Schild zeigt „Neues Hauptformular“ oder „Neues Unterformular“. Grund: Entscheidung des Owners, eindeutig durch die Zone.
- Umsetzung in TASK-106; Specs von TASK-099 (Abschnitt 4) und TASK-106 angepasst.

## 2026-11-05 — „Später prüfen“ erledigt durch TASK-108

### Decided

- Der offene Punkt „Vorlage als Wurzel im Baum“ ist in TASK-108 entschieden: Kopfzeile entfällt, Vorlagenname als Prozess-Karte oben im Baum mit Neu/Öffnen, Vorschau und Speichern im Fuß der linken Spalte. Abschnitte 2, 3 und 8 dieser Spec gelten insoweit als überholt; maßgeblich ist die Spec von TASK-108.
