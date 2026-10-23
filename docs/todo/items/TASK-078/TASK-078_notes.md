# TASK-078 — Unterformular-Einträge: Kopieren im Baum statt im Formular

## State

Umgesetzt und gemergt (modularRefactor): Jeder gespeicherte Unterformular-Eintrag trägt im Baum ein Kopier-Symbol („Eintrag kopieren“), in Feldern mit „nur ein Eintrag“ ausgegraut mit Erklärung. Der Knopf im Formular entfällt. Die Kopie verhält sich wie in TASK-071. Tests, `tsc`, ESLint grün. Offen: Ansicht im Browser und Prüfung gegen das echte Backend.

State confirmed after entry 2026-10-23 — Umsetzung: Kopieren per Symbol im Baum (56c96794d96d)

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
