# STORY-015 — Prozessübersicht: Tabelle aller Patienten zu einer Vorlage

## State

- Vorlage steht als Ansichts-Parameter `template` in der URL.
- Klick wählt den Patienten, Doppelklick öffnet „Prozesse“ dieses Patienten, solange das Feature `processes` aktiv ist (TASK-073 erledigt).
- Feature `process-overview` (Bindung in TASK-062 erledigt).
- Die Übersicht nutzt die vorhandene geteilte Tabelle (ag-grid Community, `DataTable`); der Standard-Adapter schickt feste Zusatzparameter (`pid`) mit (TASK-072 erledigt).
- Unterformular-Felder haben keine Spalte (Variante A); Zugang zu den Unterformularen über den Baum-Detailbereich im eigenen Task TASK-077. ag-grid Tree Data und Master/Detail sind Enterprise, nicht empfohlen.
- Formularauswahl in der Kopfzeile: Chips (A) und Menü (B) stehen zum Vergleich beide da; Entscheidung des Owners steht aus, danach die verlierende Variante löschen.
- Offen: Spalte „Anzahl Einträge“ (Variante B der Unterformular-Frage) nur, wenn das Backend die Zahl liefert und danach filtern kann (Frage an EPIC-005, noch nicht gestellt).

State confirmed after entry 2026-10-23 — Formularauswahl der Übersicht: Design (515f1f482290)

## 2026-10-22 — Vorlage in der URL und Doppelklick

### Discussed

- Vorschläge aus der Spec: a) die gewählte Vorlage als Ansichts-Parameter `template` (process_id), damit Neuladen und Zurück funktionieren wie bei den Prozessen; b) Doppelklick auf eine Zeile öffnet „Prozesse“ dieses Patienten, entsprechend dem Sprung in die Detailansicht (damals der ProcessManager) in `src_old`.

### Decided

- 2026-10-22: Beide Vorschläge übernommen.

## 2026-10-22 — Doppelklick bei abgeschaltetem Feature `processes`

### Decided

- 2026-10-22: Features hängen nicht voneinander ab (Regel 3.6). Ist `processes` aus, wirkt der Doppelklick wie der einfache Klick; die Prüfung über `useFeature` kommt mit TASK-062. Der Eintrag gehört zum Feature `process-overview`.

## 2026-10-23 — Unterformular-Felder in der Prozessübersicht

### Discussed

- Problem: Die Übersicht hat eine Zeile je Patient mit einer Spalte je Feld der Hauptformulare. Ein Unterformular-Feld hat aber keinen einzelnen Wert, sondern eine Liste von Einträgen mit eigenen Feldern (z. B. mehrere Vorerkrankungen je Patient). Der Altcode gab solchen Feldern eine Textspalte, die nichts Sinnvolles zeigen kann.
- Frage des Owners: Kann ag-grid eine Tree-Tabelle, sodass ein Unterformular-Feld unter der Zeile neue Zeilen mit dem Unterformular öffnet? Antwort: Tree Data und Master/Detail sind ag-grid Enterprise (lizenzpflichtig, neue Abhängigkeit nach Architekturregel 9). Außerdem lädt die geteilte Tabelle über das Infinite Row Model; das lässt sich mit Tree Data und Master/Detail nicht verbinden (dafür wäre das Server-Side Row Model nötig, ebenfalls Enterprise, mit anderem Backend-Format). Aus dem Code und dem Wissen über ag-grid geschlossen, nicht in der Dokumentation nachgelesen.
- Ideen: A) keine Spalte für Unterformular-Felder. B) Spalte „Anzahl Einträge“ je Unterformular-Feld; braucht, dass das Backend die Zahl je Zeile liefert und danach filtern kann (Backend-Wunsch, EPIC-005). C) Detailbereich unter oder neben der Tabelle: Klick auf eine Zeile zeigt den Prozess dieses Patienten als Baum (der vorhandene `ProcessTreeView`, nur lesend) mit seinen Unterformular-Einträgen; nutzt vorhandene Teile, kein Enterprise, gehört zu TASK-073 (Zeile anklicken). D) Zeile aufklappen mit Master/Detail oder Tree Data in ag-grid; Enterprise, Umbau der Tabelle, nicht empfohlen. E) Eine Zeile je Eintrag (der Patient steht mehrfach); braucht ein anderes Backend-Format.

### Decided

- 2026-10-23: Für TASK-072 gilt Variante A: Unterformular-Felder bekommen keine Spalte. Die Übersicht nutzt die vorhandene geteilte Tabelle (`DataTable`, ag-grid Community) und braucht dafür nur den festen Zusatzparameter `pid`; keine neue Tabelle.

### Open

- Wie sollen Unterformulare in der Übersicht erreichbar sein? Empfehlung: Variante C in TASK-073 prüfen (Detailbereich mit dem Baum des angeklickten Patienten), danach Variante B, falls das Backend die Zahl der Einträge je Feld liefern kann (zu klären mit dem Backend-Team, EPIC-005). Entscheidung des Owners steht aus.

## 2026-10-23 — Unterformulare in der Übersicht: Entscheidung für Variante C als eigenen Task

### Discussed

- Plan von TASK-073 (Formulare ausblenden, Zeile anklicken, Doppelklick) mit der Frage nach den Unterformularen. Variante C: Detailbereich neben der Tabelle zeigt den Prozess des gewählten Patienten als Baum (vorhandener `ProcessTreeView`, nur lesend); ein Klick auf einen Knoten öffnet „Prozesse“ an diesem Knoten.
- Warum nicht in TASK-073: Der Task hat schon vier Abschnitte, und sein Ziel würde sich ändern. Kosten von C: mehrere Anfragen je angeklicktem Patienten (Prozessliste, Prozess, ein Formular je Hauptformular, ein Aufruf je Eintrag), dasselbe wie die Seite „Prozesse“; bei mehreren Prozessen derselben Vorlage wird der neueste genommen, mit kleiner Auswahl.

### Decided

- 2026-10-23: Variante C wird als eigener Task TASK-077 unter STORY-015 angelegt (nicht Pflicht für die Story, hängt an TASK-073). TASK-073 bleibt wie spezifiziert.
- Der Doppelklick in TASK-073 öffnet vorerst den neuesten Prozess des Patienten; TASK-077 stellt ihn auf den Prozess der gewählten Vorlage um.

### Open

- Variante B (Spalte „Anzahl Einträge“ je Unterformular-Feld) braucht, dass das Backend die Zahl je Zeile liefert und danach filtern kann; Frage ans Backend-Team (EPIC-005), noch nicht gestellt.

## 2026-10-23 — Formularauswahl der Übersicht: Design

### Discussed

- Der Owner war mit den Schaltern aus dem Altcode (je Formular einer) nicht zufrieden: gleiche graue Schalter wirken gesperrt, die Reihe wächst mit jedem Formular, das Plus am Vorlagenknopf sieht nach „neu anlegen“ aus, und es steht nirgends, wofür die Schalter sind.
- Vorgeschlagen (mit Mockup): A) Chips mit Beschriftung „Formulare“ (gefüllt mit Haken = gezeigt, Umriss = ausgeblendet); B) ein Menü „Formulare · n von m“ mit Häkchen je Formular und „Alle anzeigen“; C) gruppierte Spaltenköpfe mit Einklappen (braucht Spaltengruppen in der geteilten Tabelle, größerer Umbau, zurückgestellt).

### Decided

- 2026-10-23: A und B werden zum Vergleich beide eingebaut (teilen denselben Zustand), der Vorlagenknopf bekommt einen Pfeil statt des Plus. Der Owner schaut beide in der App an und entscheidet; die verlierende Variante wird danach gelöscht.

### Open

- Entscheidung zwischen A und B.
- Im Screenshot des Owners standen alle fünf Schalter auf „aus“; Code und Tests zeigen zu Beginn alle Formulare. Beim Ansehen in der App prüfen, ob die Formulare zu Beginn gezeigt sind.
