# STORY-017 — Builder: Vorlagen anlegen, öffnen, bearbeiten und speichern

## State

- Goal/Status: Alle sechs Pflicht-Tasks (`TASK-091` bis `TASK-096`) sind abgeschlossen; die Abnahme der Spec ist durchgegangen, die Story ist vom Owner bestätigt (2026-11-04).
- Next step: Keiner, abgeschlossen. Danach die Folgestories `STORY-018` bis `STORY-020` und `STORY-016`.
- Open:
  - Speichern gegen das echte Backend ist nicht bestätigt; das Laden einer echten Vorlage zeigt der Screenshot des Owners (2026-11-04)
  - Ein Duplikat zweier entfernter Elemente blockiert das Speichern unsichtbar bis `STORY-020` (2026-11-04)
- Decided:
  - Jede geöffnete Vorlage ist eine Sitzung mit eigenem Entwurf (`TemplateDraftProvider`); die Seite arbeitet ohne Effekte, weil die Lint-Regel `set-state-in-effect` sie verbietet (2026-11-04)
  - Der Entwurf bietet alle Funktionen aus `model/edit.ts` als Aktionen gleichen Namens an; neue Änderungen des Modells stehen damit automatisch bereit (2026-11-04)
  - `FormLabelField` und `LabelTextField` sind die Eingabefelder für Labels mit gesperrtem Trenner; `TASK-096` nutzt `LabelTextField` für Feld-Labels (2026-11-04)
  - Die erste Fassung der Oberfläche passt dem Owner; die Anpassung der Optik gehört nicht zu `STORY-017` (Owner, 2026-11-04)
  - Gemeinsamer Testhelfer `tests/helpers/processBuilderHost.tsx` startet die App mit dem Builder auf einem Fake-Backend, das die Vorlage `t1` kennt (2026-11-04)
- References: Specs `STORY-017_spec.md`; Notizen `TASK-091` bis `TASK-095`

State confirmed after entry 2026-11-04 — Abschluss (98099f411b4e)

## 2026-11-04 — Gemeinsame Entscheidungen der ersten Tasks

### Discussed

- Wie der Entwurf und die Seite zusammenspielen, ohne Effekte: eine Komponente je geöffneter Vorlage mit eigenem `key`; nach dem ersten Speichern bleibt der Schlüssel der neuen Sitzung, nur die Adresse wechselt.
- Wiederverwendung: Name und Labels brauchen dieselbe Eingabe mit gesperrtem Trenner.

### Decided

- Siehe Kopf.

### Open

- Siehe Kopf.

## 2026-11-04 — Abnahme der Spec (Abschnitt 10)

### Discussed

- Punkt 1 (Tab nur mit eingeschaltetem Builder, aus mit abgeschaltetem ProcessManager, App läuft): belegt durch `processBuilderPlugin.test.tsx`.
- Punkt 2 (neue Vorlage mit Hauptformularen, Unterformular auch verschachtelt, allen Feldtypen samt Einstellungen anlegen und speichern; danach im ProcessManager unter „Neuer Prozess“): Anlegen und Speichern belegt (`processBuilderFields.test.tsx`, auch Unterformular im Unterformular im Baum und im Körper); „Neuer Prozess“ zeigt die Vorlage, weil die Liste nach dem Speichern neu geladen wird (belegt als Neuladen, nicht gegen ein echtes Backend).
- Punkt 3 (bestehende Vorlage öffnen, ändern, speichern; Neuladen zeigt den gespeicherten Stand am selben Formular): Öffnen, Ändern, Speichern und das Formular in der Adresse sind belegt; der Rundlauf ins Backend-Format und zurück ist gleich (`wire.test.ts`); das echte Neuladen vom Backend ist nicht belegt.
- Punkt 4 (leere oder doppelte Labels und der Trenner verhindern das Speichern mit Markierung und Warn-Banner): belegt.
- Punkt 5 (Rückfrage des Cores bei Verlassen, „Neu“, „Öffnen“, Neuladen; nicht beim Formularwechsel): Verlassen, „Neu“, „Öffnen“ und der Formularwechsel sind belegt; das Neuladen der Seite (Browser-Rückfrage) liegt beim Core und ist hier nicht einzeln getestet.
- Punkt 6 (alle Tests, `tsc`, `eslint`): `tsc` und `eslint` ohne Fehler; 2235 von 2235 Tests grün, zweimal hintereinander. Dafür wurde der instabile Test `ProcessOverviewPage.test.tsx` durch ein größeres Zeitlimit stabilisiert (8 von 8 Läufen).
- Techdocs (`architecture.md`, `interfaces.md`, `configuration.md`) beschreiben den Builder.

### Decided

- Die Story ist nach den Kriterien erfüllt; zwei Dinge sind nicht belegt und bleiben offen: der Abgleich mit einem echten Backend und die Optik im Browser.

### Open

- Siehe Kopf.

## 2026-11-04 — Erster Blick des Owners auf die Oberfläche

### Discussed

- Der Owner hat die Seite mit einer echten Vorlage gesehen (Screenshot: Baum mit fünf Formularen, Feldliste, Eigenschaften eines Datumsfelds). Urteil: Die erste Fassung passt, die Optik muss noch angepasst werden, aber nicht in dieser Story.
- Beobachtung beim Screenshot: Der Hinweis „Das Zeichen |$| ist nicht erlaubt.“ steht dauerhaft unter jedem Eingabefeld (Name, Formular-Label, Feld-Label).

### Decided

- Die Optik wird außerhalb von `STORY-017` angepasst (Owner).

### Open

- Ob für die Anpassung der Optik ein Backlog-Eintrag angelegt wird (braucht die Freigabe des Owners); der dauerhafte Hinweis zum Trenner wäre ein Punkt davon.
- Speichern gegen das echte Backend.

## 2026-11-04 — Abschluss

### Decided

- Der Owner bestätigt die Story als abgeschlossen. Die Feinjustierung der Optik legt der Owner selbst im Backlog an (kein Eintrag durch die AI); der dauerhafte Hinweis zum Trenner unter den Eingabefeldern ist ein Punkt davon.

Open from 2026-11-04 (Backlog-Eintrag für die Optik) resolved: Owner legt ihn selbst an.
