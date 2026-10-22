# TASK-055 — Regeln für die Banner klären: wann und wie viel Info kommt in Banner

## State

- Goal/Status: Regeln festgehalten (Architekturregel 10, Techdocs „Banner“), bestehende Stellen erfüllen sie; wartet auf Bestätigung des Owners.
- Next step: Bestätigung des Owners.
- Open:
  - Sicherung gegen hängende Banner erst mit dem ersten Plugin-Zustandsbanner (2026-10-21)
- Decided:
  - Das Thema wird jetzt angegangen, ohne auf einen Auslöser zu warten (2026-10-21)
  - Grundsatz nach Folgen: Dialog, wenn der Nutzer handeln muss oder etwas verloren gehen kann, sonst Banner (2026-10-21)
  - Erfolgs-Banner nach jedem erfolgreichen Speichern fürs Erste; an einer Stelle (usePatientSave) gehalten, damit ein Wechsel auf „nur wenn nichts sichtbar ist“ einfach bleibt, ohne Einstellung (2026-10-21)
  - Dauer nach Art: Ereignis kurz und selbstschließend (etwa 4 s), Zustand bleibt, solange er gilt; Schwere ist Farbe und Symbol (2026-10-21)
  - Auch Plugins dürfen Zustands-Banner zeigen und schließen sie selbst; Banner sind sehr sparsam und extrem selten, Maßstab ist der Verbindungsverlust (2026-10-21)
  - Festgehalten als kurze Architekturregel 10 plus Details in den Techdocs; keine Codeänderung nötig (2026-10-21)
- References: architecture.md Regel 10; Techdocs „Banner (Core-API)“; Stellen: createConnectionMonitor, usePatientSave, PatientForm

## 2026-10-21 — Themenplan

### Discussed

- Bestehende Nutzung von Bannern im Code: Verbindungsverlust (Warnung, nicht schließbar, bleibt bis Erholung), Abmeldung nach Verbindungsverlust (Info), Erfolg nach Speichern im Patient-Plugin (Erfolg, 4 s), Formularhinweis „Bitte prüfen Sie die markierten Felder“ (Warnung, 4 s). Schwere Fehler sind Dialoge.
- Themen: (1) Grundsatz: wann Banner, wann Dialog; (2) Erfolgsmeldungen nach Speichern: immer, nie oder nur bei Besonderem; (3) Schwere und Dauer: welche Schwere wofür, wie lange sie stehen; (4) Wer darf Banner nutzen und Grenzen: Anzahl, Buttons, Ausnahmen wie der Verbindungsverlust; (5) Wo die Regeln festgehalten werden und wie die vier Stellen angeglichen werden.

### Open

- Thema 1 bis 5 offen. Der Owner hat entschieden, das Thema jetzt anzugehen, obwohl der Auslöser (weiteres Plugin will Banner nutzen) noch nicht eingetreten ist.

## 2026-10-21 — Thema 1: Banner oder Dialog

### Discussed

- Option A: nach den Folgen. Dialog, wenn der Nutzer handeln muss oder etwas verloren gehen kann, falls er die Meldung übersieht; sonst Banner. Beispiel: „Speichern fehlgeschlagen, PIZ vergeben“ ist ein Dialog (Eingaben nicht gespeichert), „Bitte markierte Felder prüfen“ ein Banner (Felder sind ohnehin markiert). Vorteil: passt auf neue Fälle; Nachteil: verlangt im Einzelfall ein Urteil.
- Option B: nach der Schwere. Fehler immer Dialog, Warnung, Info und Erfolg immer Banner. Vorteil: mechanisch; Nachteil: ein Fehler, bei dem nichts verloren geht (z. B. Liste lädt nicht), würde trotzdem blockieren.
- Empfehlung: A; die Schwere (Thema 3) folgt dann aus der Folge.

### Decided

- Thema 1: Option A. Entscheidend sind die Folgen: Dialog, wenn der Nutzer handeln muss oder etwas verloren gehen kann; sonst Banner.

### Open

- Open from 2026-10-21 (Thema 1) resolved: siehe Decided.
- Themen 2 bis 5 offen.

## 2026-10-21 — Thema 2: Erfolgsmeldung nach dem Speichern

### Discussed

- Option A: nach jedem erfolgreichen Speichern ein kurzer Erfolgs-Banner (heutiger Stand). Bei Patientendaten eine beruhigende, eindeutige Bestätigung; das Schließen des Formulars könnte sonst wie ein Abbruch wirken. Nachteil: bei vielen Speicherungen Rauschen.
- Option B: nie. Formular schließt, Tabelle lädt neu. Am ruhigsten, aber keine ausdrückliche Bestätigung.
- Option C: nur wenn das Ergebnis sonst nicht sichtbar ist. Feiner und folgt dem Grundsatz aus Thema 1, verlangt aber im Einzelfall ein Urteil.
- Empfehlung: A. Wunsch des Owners dazu: so vorbereiten, dass man einfach auf C wechseln kann, falls es zu viele Banner werden.
- Vorbereitung: Der Erfolgs-Banner entsteht schon an genau einer Stelle (usePatientSave, geteilt von Bearbeiten und Neuanlage). Ein Wechsel auf C ist damit eine Änderung an dieser Stelle. Eine Einstellung dafür wird nicht gebaut: Plugin-Einstellungen entstehen laut Migrationsregel 3.2 erst mit ihrem ersten echten Nutzer. Die Stelle wird in der Regel und in den Techdocs als Umschaltpunkt benannt (Thema 5).

### Decided

- Thema 2: Option A fürs Erste, nach jedem erfolgreichen Speichern ein kurzer Erfolgs-Banner. Die Meldung bleibt an einer einzigen Stelle (usePatientSave), damit ein Wechsel auf C einfach bleibt; keine Einstellung dafür.

### Open

- Open from 2026-10-21 (Thema 2) resolved: siehe Decided.
- Themen 3 bis 5 offen.

## 2026-10-21 — Thema 3: Dauer und Schwere

### Discussed

- Ausgangslage: Erfolg und Formularhinweis verschwinden nach 4 s, der Verbindungsverlust bleibt stehen und ist nicht wegklickbar, die Abmeldemeldung bleibt, bis sie geschlossen wird.
- Option A: Dauer nach Art der Meldung. Ereignis (gerade passiert: gespeichert, bitte Felder prüfen): kurz, selbstschließend, etwa 4 s. Zustand (gilt weiter: keine Verbindung): bleibt, solange er gilt, nicht wegklickbar, verschwindet bei Behebung. Meldung, die man nicht übersehen darf, aber kein Zustand ist (Abmeldung): bleibt, bis sie geschlossen wird. Die Schwere ist dann Farbe und Symbol.
- Option B: Dauer nach Schwere. Erfolg und Info verschwinden von selbst, Warnung und Fehler bleiben bis zum Schließen. Einfach, aber der Formularhinweis (Warnung) bliebe stehen, obwohl die Felder ohnehin markiert sind.
- Empfehlung: A; bildet den heutigen Stand ab und folgt dem Grundsatz aus Thema 1.

### Decided

- Thema 3: Option A. Ereignis: kurz und selbstschließend (etwa 4 s). Zustand: bleibt, solange er gilt. Schwere (Erfolg grün, Info blau, Warnung gelb, Fehler rot) ist Farbe und Symbol, nicht die Dauer.

### Open

- Open from 2026-10-21 (Thema 3) resolved: siehe Decided.
- Themen 4 und 5 offen.

## 2026-10-21 — Thema 4: Wer darf bleibende Zustands-Banner zeigen

### Discussed

- Risiko: Ein Zustands-Banner (bleibt, nicht wegklickbar) muss von seinem Besitzer wieder geschlossen werden; vergisst er es, hängt er für immer.
- Option A: Jedes Plugin darf Zustands-Banner zeigen und schließt sie über das Handle selbst. Flexibel; das Risiko des hängenden Banners trägt das Plugin.
- Option B: Nur der Core zeigt Zustands-Banner (Verbindung, Anmeldung), Plugins nur Ereignisse. Einfach, passt zum heutigen Stand und zur Migrationsregel 3.2. Empfehlung des Assistenten.
- Einwand des Owners: Es kann den Fall geben, dass ein Plugin einen Zustand melden muss, z. B. wenn eine zweite Datenbank des Plugins fehlt. Das gehört dem Plugin, nicht dem Core. Banner müssen aber sehr sparsam und extrem selten sein, so etwas wie der Verbindungsverlust.

### Decided

- Thema 4: Option A. Auch ein Plugin darf einen bleibenden Zustands-Banner zeigen (z. B. fehlende zweite Datenbank des Plugins) und schließt ihn selbst, sobald der Zustand behoben ist. Banner sind sparsam und extrem selten, für Zustände vom Rang des Verbindungsverlusts.

### Open

- Open from 2026-10-21 (Thema 4) resolved: siehe Decided.
- Sicherung gegen hängende Banner (z. B. Banner an die Lebensdauer des Plugins binden, sodass er mit dem Plugin verschwindet): erst bauen, wenn das erste Plugin einen Zustands-Banner braucht (Migrationsregel 3.2).
- Thema 5 offen.

## 2026-10-21 — Thema 5: Wo die Regeln stehen und Angleichung

### Discussed

- Die vier bestehenden Stellen erfüllen die Regeln schon: Verbindungsverlust (Zustand, bleibt), Abmeldung (bleibt bis geschlossen), „Gespeichert“ und Formularhinweis (Ereignisse, 4 s). Es ist keine Codeänderung nötig.
- Option A: kurze verbindliche Architekturregel (architecture.md, Regel 10 „Messages to the user“) plus Details in den Techdocs („Banner“, Verweis bei „Dialoge“). Option B: nur Techdocs; beschreibt, bindet aber niemanden. Empfehlung: A.

### Decided

- Thema 5: Option A. Regel 10 in architecture.md (drei Sätze: Folgen entscheiden, Dauer nach Art, Banner selten und vom Besitzer geschlossen) und ausführliche Regeln in den Techdocs, inkl. Umschaltpunkt usePatientSave für den Erfolgs-Banner. Die Freigabe der Änderung an der Architekturdatei hat der Owner mit dieser Entscheidung gegeben.
- Der Auslöser aus Abnahmekriterium 3 (weiteres Plugin will Banner nutzen) ist durch die vorgezogene Klärung erledigt.

### Open

- Open from 2026-10-21 (Thema 5) resolved: siehe Decided.
- Bestätigung des Owners steht aus.

## 2026-10-22 — Korrektur Regel 10.3 (2026-10-22)

### Discussed

- Beim Klären von TASK-061 stellte der Owner fest, dass Regel 10.3 ("Banner sind selten") zu breit ausgefallen ist: gemeint waren nur bleibende Zustands-Banner.

### Decided

- Regel 10.3 und der Satz in den Techdocs sind neu gefasst: Banner geben nützliche, nicht wichtige Informationen, protokollieren nicht jeden Schritt; bleibende Zustands-Banner sind extrem selten (Owner).
