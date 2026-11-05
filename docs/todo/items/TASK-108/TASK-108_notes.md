# TASK-108 — Builder: Kopfzeile schlanker, Prozessname und Neu/Öffnen in den Baum

## State

- Goal/Status: Umgesetzt und in modularRefactor gemergt, wartet auf Bestätigung (2026-11-05)
- Next step: Sichtprüfung durch den Owner, dann Bestätigung
- Open:
  - Sichtprüfung in der App, Hell und Dunkel (2026-11-05)
- Decided:
  - Task unter STORY-022 angelegt, required_for_parent Ja (2026-11-04)
  - Kopfzeile entfällt; Umschalter und Speichern im festen Fuß unten links (2026-11-05)
  - Speichern nur aktiv bei ungespeicherten Änderungen, sonst ausgegraut; kein Punkt (2026-11-05)
  - Neu und Öffnen als Symbole mit Hover-Text, der beim Klick verschwindet (2026-11-05)
  - Vorlagenname als Karte im Stil der Detailansicht, bis zwei Zeilen, feste Höhe (2026-11-05)
  - Kein Titel über dem Baum (2026-11-05)
  - Papierkorb auch im Baum bei Hauptformularen, ohne Rückfrage; Titel behält seinen (2026-11-05)
  - Neue unberührte Vorlage: Speichern grau bis zur ersten Änderung (2026-11-05)
- References: `TASK-108_spec.md`, Commit a87bc391, TASK-106 (HintTooltip), TASK-104, TASK-105, TASK-107, STORY-020

State confirmed after entry 2026-11-05 — Umgesetzt und gemergt (b15cfd3dcdc2)

## 2026-11-04 — Anlass und Bewertung der Vorschläge des Owners

### Discussed

- Anlass: Nach Sicht auf TASK-106 schlug der Owner vor: (2) „Aufbau“ besser benennen oder weglassen und den Prozessnamen als Textfeld oben in den Baum, (3) Neu/Öffnen als Symbole in den Baum, (6) Bearbeiten/Vorschau und Speichern besser platzieren, dann ist die Kopfzeile überflüssig. Die Punkte 1, 4, 5 (Hinzufügen ohne Akkordeon, Formular entfernen als Symbol, Hover-Texte) wurden schon in TASK-106 umgesetzt.
- Bewertung zu 2: Der Prozessname als Wurzel des Baums ist stimmig. Haken: Der Baum ist schmal (200–300 px), lange Namen werden eng; der Titel in der Kopfzeile hat Platz. Zum Namen des Papers: „guide tree“ wäre in en und fr wieder eigen zu übersetzen; Empfehlung ist „Struktur“ oder kein Titel.
- Bewertung zu 3: Neu und Öffnen wirken auf die ganze Vorlage; als Symbole neben dem Prozessnamen passt das (Datei-Menü). Die Vorlagenauswahl des ProcessManagers (`TemplatePicker`) braucht dafür einen Symbol-Auslöser, ist also mehr als ein Verschieben.
- Bewertung zu 6: Ohne Kopfzeile fehlt ein fester Ort für Umschalter, „ungespeichert“ und Speichern; sie dürfen beim Scrollen nicht wegrutschen. Eine schmale Leiste nur mit diesen drei Elementen wäre ehrlicher als eine versteckte Lösung.

### Decided

- Der Owner ließ den Task mit „Task anlegen“ anlegen (2026-11-04); required_for_parent Ja, weil er das Layout der Story ändert.

### Open

- Name des Papers: „Struktur“, ein englischer Name wie „guide tree“ oder kein Titel
- Kopfzeile ganz weg (Umschalter und Speichern an anderem festen Platz) oder schmale Leiste nur mit Umschalter, „ungespeichert“ und Speichern
- Prozessname im schmalen Baum: Umgang mit langen Namen (Kürzen mit Hover-Text, mehrzeilig oder im Mittelpaper)

## 2026-11-05 — Themenplan und Thema 1: Kopfzeile

### Discussed

- Themenplan: (1) Kopfzeile weg oder schmal, Ort von Umschalter, „ungespeichert“ und Speichern; (2) Prozessname als erste Zeile im Baum, lange Namen, Neu/Öffnen als Symbole; (3) Name des Papers „Aufbau“.
- Thema 1 Varianten mit Mockup: a schmale Leiste über den Spalten nur mit Umschalter „Bearbeiten | Vorschau“, „ungespeichert“ und „Speichern“ rechts. Vorteil: fester, gewohnter Ort oben, volle Breite der Spalten bleibt. Nachteil: eine fast leere Leiste kostet eine Zeile Höhe. b Kopfzeile ganz weg; Umschalter und Speichern (Punkt am Knopf für „ungespeichert“) unten in der linken Spalte, beim Scrollen stehend, wie im alten Builder. Vorteil: alles zur Vorlage in einer Spalte (Name, Neu, Öffnen, Aufbau, Hinzufügen, Vorschau, Speichern), Mitte und rechts reine Arbeitsfläche, maximal aufgeräumt. Nachteil: Speichern weniger prominent; die linke Spalte braucht einen eigenen Scrollbereich mit festem Fuß.
- Empfehlung: b.

### Open

- Thema 1: Variante a oder b

## 2026-11-05 — Thema 1 entschieden: Kopfzeile weg, Aktionen unten links

### Decided

- Variante b: Die Kopfzeile entfällt. Umschalter „Bearbeiten | Vorschau“ und „Speichern“ stehen unten in der linken Spalte in einem festen Fuß, der beim Scrollen stehen bleibt (eigener Scrollbereich der linken Spalte); „ungespeichert“ wird ein Punkt am Speichern-Knopf. Grund: Entscheidung des Owners nach Empfehlung; alles zur Vorlage in einer Spalte, wie im alten Builder.

### Open

- Thema 2: Prozessname im Baum, lange Namen, Neu/Öffnen als Symbole

## 2026-11-05 — Thema 2 vorgelegt: Vorlagenname als Wurzel des Baums

### Discussed

- Darstellung: Der Name steht als Wurzel über den Hauptformularen, diese hängen eingerückt mit Führungslinie darunter. Technisch kein eigener Knoten des MUI-Baums (Kopfzeile des Baums), damit Auswahl, Sortieren und Ablegen unverändert bleiben.
- Lange Namen: i eine Zeile, gekürzt mit „…“, ganzer Name beim Darüberfahren (Baustein aus TASK-107). ii bis zwei Zeilen umbrechen, ab der dritten „…“ mit ganzem Namen beim Darüberfahren. Beim Bearbeiten in beiden Fällen ein Textfeld über die volle Breite, die Symbole sind solange ausgeblendet. Empfehlung ii: In der schmalen Spalte ist der Name meist ganz lesbar.
- Neu und Öffnen als Symbole rechts in der Namenszeile mit Hover-Text. Öffnen nutzt `TemplatePicker` des ProcessManagers; ein reiner Symbol-Knopf geht über die vorhandenen Props (`label` als Symbol, `icon={null}`, `variant`), braucht aber einen zugänglichen Namen (`aria-label`); falls `TemplatePicker` das nicht durchreicht, ist eine kleine Prop-Ergänzung an der öffentlichen API nötig.

### Open

- Thema 2: lange Namen i oder ii; Wurzel nur optisch (Empfehlung) oder echter Baumknoten

## 2026-11-05 — Thema 1 nachgeschärft, Thema 2 entschieden

### Discussed

- Owner zu „ungespeichert“: Ein Punkt am Knopf versteht ohne Text niemand.
- Owner zu Neu/Öffnen: Symbole gut, beide mit Hover-Text; der Hover-Text muss beim Klick verschwinden. Früher überdeckte der Hover-Text von „Öffnen“ den ersten Eintrag der Liste (unlesbar, kaum wählbar). `HintTooltip` im Builder (TASK-106) schließt beim Drücken und bleibt weg, bis der Zeiger das Element verlässt; „Öffnen“ hatte deshalb zuletzt gar keinen Hover-Text.
- Owner zur Darstellung: Der Prozess darf größer sein als der Rest, wie die Prozess-Karte der Detailansicht (`ProcessCard` in `ProcessCardList.tsx`: Rahmen, Symbol `AccountTreeOutlined`, Name fett, darunter klein das Datum). Dazu passt ii; die Karte hat genug Platz für zwei Zeilen, ohne ihre Größe zu ändern, damit die Oberfläche nicht springt.

### Decided

- Statt Punkt: „Speichern“ ist nur aktiv, wenn es ungespeicherte Änderungen gibt, sonst ausgegraut. Der aktive Knopf zeigt die Änderungen an. Grund: Entscheidung des Owners, selbsterklärend.
- Neu und Öffnen als Symbol-Knöpfe in der Prozess-Karte, beide mit Hover-Text über `HintTooltip`; der Hover-Text verschwindet beim Klick und darf die geöffnete Liste von „Öffnen“ nie überdecken (auch per Tastatur).
- Vorlagenname als Karte oben im Baum im Stil der Prozess-Karte der Detailansicht, größer als die Formulare; Name bis zwei Zeilen (ii), ab der dritten „…“ mit ganzem Namen beim Darüberfahren; die Karte hat feste Höhe für zwei Zeilen, damit nichts springt. Beim Bearbeiten Textfeld über die Breite der Karte. Technisch kein Baumknoten.

### Open

- Thema 3: Name des Papers „Aufbau“

## 2026-11-05 — Thema 3 entschieden; Thema 4: Entfernen im Baum

### Discussed

- Thema 3: kein Titel oder „Struktur“. Empfehlung kein Titel, weil die Prozess-Karte der Kopf des Baums ist.
- Thema 4 (Idee des Owners): Papierkorb-Symbol zum Entfernen eines Hauptformulars auch im Baum. Befund: Entfernen deaktiviert nur (Vorlagenmodell), es gibt heute keine Rückfrage; das Symbol im Formulartitel (`FormEditorPanel`) entfernt sofort. Zurückholen geht erst mit STORY-020 (Bereich „Entfernt“); bis dahin hilft nach einem Fehlklick nur, nicht zu speichern.
- Einschätzung: sinnvoll, wenn das Symbol nur beim Darüberfahren oder an der gewählten Zeile erscheint, rechts am Zeilenende (weit weg vom Griff links), nur bei Hauptformularen, mit Hover-Text. Fehlklicks sind dann selten und nach STORY-020 harmlos. Optionen gegen Fehlklicks bis dahin: a ohne Rückfrage (wie im Titel), b kurze Meldung mit „Rückgängig“, c Rückfrage-Dialog. Empfehlung a und STORY-020 als nächstes; b wäre neue Funktion, c bremst bei jedem Entfernen.

### Decided

- Thema 3: Kein Titel über dem Baum; die Prozess-Karte ist der Kopf. Grund: Entscheidung des Owners nach Empfehlung.

### Open

- Thema 4: Entfernen im Baum übernehmen? Schutz gegen Fehlklicks a, b oder c

## 2026-11-05 — Thema 4 entschieden; Spec geschrieben

### Decided

- Papierkorb zum Entfernen von Hauptformularen auch im Baum: nur beim Darüberfahren oder an der gewählten Zeile, rechts am Zeilenende, mit Hover-Text, ohne Rückfrage (a). Zusätzlich bleibt der Papierkorb im Formulartitel an seinem Platz. Grund: Entscheidung des Owners; einheitlich mit dem Titel, Zurückholen kommt mit STORY-020.
- Spec `TASK-108_spec.md` geschrieben. Ergänzt: Auch beim Laden, bei Fehlern und bei unbekannter Vorlage (heute `TemplateHeader` ohne Titel) bleiben Neu und Öffnen erreichbar, dann in der Prozess-Karte ohne Namen.

## 2026-11-05 — Umgesetzt und gemergt

### Discussed

- Umsetzung nach Spec in a87bc391: Prozess-Karte `TemplateCard`, Fuß `EditorFooter`, Papierkorb im Baum, `TemplatePicker` mit `aria-label`, `HintTooltip` bleibt auch nach Tastatur-Klick weg
- Tests (2379), eslint und tsc grün; Techdocs und Texte de/en/fr angepasst. Layout der Spalte mit festem Fuß in einer Testseite im Browser bestätigt, Sicht in der App (Hell und Dunkel) nicht geprüft

### Decided

- Eine neue, unberührte Vorlage hat keine Änderungen, Speichern ist dort grau (folgt aus der Spec: nur bei ungespeicherten Änderungen aktiv)

### Open

- Sichtprüfung in der App, Hell und Dunkel (Owner)
