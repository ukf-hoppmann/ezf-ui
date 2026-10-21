# TASK-054 — Schutz vor Datenverlust beim Seitenwechsel (Tab, Sidebar, Adresse)

## State

- Goal/Status: Umgesetzt und verifiziert (Build und alle Tests grün); wartet auf Bestätigung durch den Owner.
- Next step: Bestätigung des Owners.
- Open:
  - Keine
- Decided:
  - Mechanismus im Core, patient als erster Nutzer (2026-10-20)
  - Wächter nur bei Pfadwechsel; Plugins regeln intern, Grenzübertritte macht der Core; Zurück-Lücke akzeptiert (2026-10-21)
  - Seite kann eigenen Rückfragetext liefern, sonst allgemeiner Text des Cores (2026-10-21)
  - Mehrere Meldungen: der Core sammelt alle und fragt einmal (2026-10-21)
  - Plugininterne Rückfragen in patient bleiben; patient meldet zusätzlich dem Core (2026-10-21)
- References: Spec TASK-054_spec.md; TASK-045, TASK-050

## 2026-10-20 — Ziel verallgemeinert

### Discussed

- Anforderung des Owners: Der Core soll Seitenwechsel registrieren, damit z. B. ein neu angelegter, noch nicht gespeicherter Patient beim Tab-Wechsel nicht verloren geht.
- Option: eigener Eintrag unter EPIC-001 statt Erweiterung von TASK-054.

### Decided

- TASK-054 wird erweitert statt eines neuen Eintrags.
- Das Ziel ist allgemein: ein Mechanismus im Core, der Datenverlust beim Seitenwechsel verhindert; später auch für bearbeitete Prozesse u. Ä.
- Erster Nutzer ist `patient` mit Bearbeiten der Stammdaten und Neuanlage; daher neue Abhängigkeit zu TASK-045.
- Titel, Ziel, Abnahmekriterien und Zusammenfassung entsprechend angepasst.

### Open

- Ob der Task wegen des allgemeinen Charakters unter EPIC-001 statt STORY-006 gehören sollte.

## 2026-10-21 — Planung: Themenplan und Entscheidung 1 (Reichweite des Wächters)

### Discussed

- Themenplan: (1) Reichweite des Wächters, (2) Dialogtext allgemein oder pro Seite, (3) mehrere Meldungen gleichzeitig, (4) Verhältnis zu den bisherigen Rückfragen in patient.
- Thema 1, Option A: Der Core hält nur bei Wechsel des Pfads an (Tab, Sidebar-Eintrag, Adresse). Query-Änderungen wie ?edit= regelt die Seite selbst (Architekturregel 4.3). Vorteil: keine doppelte Rückfrage, patient bleibt unverändert. Nachteil: Der Zurück-Knopf von ?edit=1 zu ?edit= fragt nicht.
- Thema 1, Option B: Der Core hält bei jeder Adressänderung an. Lückenlos, aber patient müsste komplett auf den Core-Weg umgebaut werden; mehr Aufwand als nötig.
- Empfehlung: A. Technisch: useBlocker (react-router 8, kein neues Paket) im AppFrame, Hook useUnsavedChanges(isDirty) im Core.

### Decided

- Thema 1: Option A. Jedes Plugin regelt intern, was es allein kann; Grenzübertritte (Routing) macht der Core. Plugins wissen nichts voneinander, alles, was mehrere Plugins betrifft, löst der Core.
- Die Lücke beim Zurück-Knopf innerhalb einer Seite ist verkraftbar.

### Open

- Thema 2: Dialogtext allgemein oder pro Seite.
- Thema 3: Dürfen mehrere Seiten gleichzeitig melden.
- Thema 4: Bleiben die Rückfragen in patient wie sie sind.

## 2026-10-21 — Entscheidung 2 (Text der Rückfrage)

### Discussed

- Option A: ein allgemeiner Text vom Core für alle Seiten. Einfach und einheitlich, aber der Nutzer sieht nicht, was verloren geht.
- Option B: Die Seite liefert beim Melden optional einen eigenen Text, sonst gilt der allgemeine des Cores. Der Nutzer sieht, was auf dem Spiel steht; patient hat passende Texte (coreData.discard, newPatient.discard) schon. Mehr Pflegeaufwand pro Seite.
- Empfehlung: B.

### Decided

- Thema 2: Option B. Die Seite kann einen eigenen Text liefern, sonst zeigt der Core den allgemeinen Text. Titel und Knöpfe bleiben beim Core.

### Open

- Open from 2026-10-21 (Thema 2) resolved: siehe Decided.
- Thema 3: Dürfen mehrere Seiten gleichzeitig melden.
- Thema 4: Bleiben die Rückfragen in patient wie sie sind.

## 2026-10-21 — Entscheidung 3 (mehrere Meldungen gleichzeitig)

### Discussed

- Option A: Der Core sammelt alle aktiven Meldungen und stellt eine gemeinsame Rückfrage. Verwerfen lässt den Wechsel zu, Abbrechen lässt alles stehen. Einmal klicken; der Core muss die Texte mehrerer Meldungen zusammenführen.
- Option B: Nur eine Seite darf melden. Einfacher, passt aber nicht zu späteren Nutzern wie Prozessen; eine zweite Meldung müsste die erste überschreiben oder abgelehnt werden.
- Empfehlung: A, passend zur Regel, dass alles, was mehrere Plugins betrifft, der Core löst.

### Decided

- Thema 3: Option A. Der Core sammelt alle Meldungen und fragt einmal.

### Open

- Open from 2026-10-21 (Thema 3) resolved: siehe Decided.
- Thema 4: Bleiben die Rückfragen in patient wie sie sind.

## 2026-10-21 — Entscheidung 4 (Rückfragen in patient)

### Discussed

- Die Rückfragen in patient (andere Zeile, Stift einer anderen Zeile, Neuer Patient, Abbrechen) sind plugininterne Fälle: Der Pfad bleibt gleich, nur die Query (?edit=) ändert sich. Nach Entscheidung 1 regelt die Seite sie selbst.
- Option A: Sie bleiben unverändert; patient meldet zusätzlich dem Core. Nachteil: zwei Stellen öffnen einen ähnlichen Dialog, die Texte könnten auseinanderlaufen.
- Option B: patient wird auf den Core-Weg umgestellt. Ein Mechanismus, aber größerer Umbau von gerade fertigem Verhalten (TASK-045, TASK-050).
- Empfehlung: A. Rückfrage des Owners: Es sind plugininterne Fälle, der Core behandelt nur pluginübergreifendes und Routing; das trifft zu.

### Decided

- Thema 4: Option A. Plugininterne Rückfragen bleiben beim Plugin, der Core behandelt nur Pfadwechsel und Pluginübergreifendes.

### Open

- Open from 2026-10-21 (Thema 4) resolved: siehe Decided.
- Spec schreiben und Umsetzungsplan zur Freigabe vorlegen.

## 2026-10-21 — Umsetzung abgeschlossen

### Discussed

- Umgesetzt nach Spec: Register und Hook useUnsavedChanges (src/core/unsavedChanges), UnsavedChangesGuard im AppFrame (useBlocker bei Pfadwechsel, eine Rückfrage für alle Meldungen, beforeunload), patient meldet über useCoreDataEditing und liefert seine vorhandenen Texte; eigener beforeunload-Listener in patient entfällt.
- Tests: Vitest für Register, Hook und Guard, Test im App-Gerüst mit echtem Router (Tab- und Sidebar-Wechsel bei geändertem Formular und bei neuem Patienten). Build und alle Tests grün (125 Dateien, 1483 Tests).
- Techdocs: neuer Abschnitt „Ungespeicherte Änderungen (Core-API)“, Anpassungen bei Stammdaten und Neuer Patient, Zeile in architecture.md.

### Decided

- Status auf Awaiting confirmation gesetzt; Bestätigung durch den Owner steht aus.

### Open

- Open from 2026-10-21 (Spec schreiben, Plan vorlegen) resolved: Spec geschrieben, Plan freigegeben und umgesetzt.
