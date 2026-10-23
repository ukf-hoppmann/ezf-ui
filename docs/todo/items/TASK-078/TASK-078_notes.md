# TASK-078 — Unterformular-Einträge: Kopieren im Baum statt im Formular

## State

Das Kopier-Symbol steht im Baum an jedem gespeicherten Eintrag und ist gemergt (modularRefactor). Danach geändert, aber noch nicht gemergt und nicht in den Tests gelaufen: neuer Hovertext „Neuen Eintrag mit den Werten dieses Eintrags anlegen“, und in Feldern mit „nur ein Eintrag“ fehlt das Symbol statt ausgegraut zu sein. Offen: Der Owner entscheidet, ob die Aktionen (Kopieren, „+“) oben im Baum-Kopf statt an den Zeilen stehen und nur beim Überfahren erscheinen; Prüfung gegen das echte Backend.

State confirmed after entry 2026-10-23 — Nach dem Ansehen: Hovertext, kein Symbol bei „nur ein Eintrag“, Aktionen oben statt an der Zeile (58ddb67ee6b3)

## 2026-10-23 — Umsetzung: Kopieren per Symbol im Baum

### Discussed

- Was die Nutzer brauchen: ein ausgefülltes Unterformular (ein Eintrag) als Ganzes kopieren, wenige Werte ändern, speichern; oft 5 bis 10 Mal hintereinander. Deshalb muss die Funktion an jedem Unterformular-Eintrag auffindbar sein.
- Altcode (`src_old`, RecursiveFormChildView): Kopieren gab es nur als Menüpunkt im ⋮-Menü des Eintrags, nicht bei „nur ein Eintrag“. Eine Funktion, die ein ganzes Hauptformular samt Einträgen kopiert, gibt es dort nicht.
- Der Knopf „Kopieren“ neben „Speichern“ war unklar (was wird kopiert?) und fehlte in Feldern mit „nur ein Eintrag“ ohne Erklärung.
- Orte für die Bedienung: A Symbol am Eintrag im Baum, B Symbol im Formular, C ⋮-Menü wie im Altcode. Empfehlung A.

### Decided

- Variante A (Owner, 2026-10-23): Kopier-Symbol an jedem gespeicherten Eintrag im Baum, Hovertext „Eintrag kopieren“; der Knopf im Formular entfällt.
- Felder mit „nur ein Eintrag“: Eine Kopie wäre ein zweiter Eintrag, das verbietet das Feld; das Symbol ist dort ausgegraut, der Hovertext nennt den Grund (Owner: dort nicht setzen).
- Eigene Unterformular-Einträge der Kopie bleiben leer; eindeutige Felder behalten den Wert und werden markiert; Wiederholen = die gespeicherte Kopie wieder kopieren (Owner bestätigt).
- Beim Klick lädt `useCopyEntry` den gespeicherten Stand des Eintrags frisch vom Backend (der Baum kennt nur das Label); schlägt das fehl, sagt ein Dialog es, und nichts wird angelegt. Dadurch lässt sich auch ein nicht gewählter Eintrag kopieren.

### Open

- Gegen das echte Backend ungeprüft, auch im Browser nicht angesehen (nur Tests).
- Zustand und Aussehen des Symbols (immer sichtbar, klein, grau) nach Ansicht des Owners beurteilen.

## 2026-10-23 — Nach dem Ansehen: Hovertext, kein Symbol bei „nur ein Eintrag“, Aktionen oben statt an der Zeile

### Discussed

- Der Owner hat das Symbol in der App gesehen und findet es gut; der Hovertext „Eintrag kopieren“ sagt zu wenig.
- Symbole (Kopieren, „+“) sollen nur beim Überfahren erscheinen, sonst wird der Baum voll. Das kollidiert mit dem Aufklappen langer Namen (TASK-079): Das aufgeklappte Feld deckt die Symbole am Zeilenende zu. Varianten: 1 Symbole wandern im aufgeklappten Feld mit, 2 volle Namen unter der Zeile, 3 Aufklappen verzögert.
- Einwand des Owners gegen 1: Bei langen Namen muss die Maus weit über ein enges Feld, und beim Verrutschen verschwindet das Feld. Gegenvorschlag: Die Aktionen stehen oben im Kopf des Baums (dort, wo „Forms“ steht) und gelten für das gerade angezeigte Formular: bei einem Eintrag Kopieren und „+“, bei einem Hauptformular ohne Unterformulare nichts.

### Decided

- Hovertext des Kopierens: „Neuen Eintrag mit den Werten dieses Eintrags anlegen“ (der kurze Text „Eintrag kopieren“ bleibt als Beschriftung für Screenreader).
- In einem Feld mit „nur ein Eintrag“ wird das Symbol nicht ausgegraut, sondern weggelassen (Owner).

### Open

- Aktionen oben im Baum-Kopf statt an der Zeile: Haken und Gründe geprüft, Entscheidung des Owners steht aus. Betrifft auch das „+“ (TASK-070) und ersetzt die Symbole an den Zeilen.
- Hovertext und Weglassen sind umgesetzt, aber nicht gemergt und nicht in den Tests gelaufen (Vitest startet im Haupt-Checkout nicht, Linux-Pakete in `node_modules`).
