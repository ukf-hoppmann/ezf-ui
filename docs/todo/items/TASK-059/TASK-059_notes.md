# TASK-059 — Registry filtert Beiträge nach Feature, Startseitenregel

## State

Spec steht (TASK-059_spec.md), keine offenen Fragen. Entschieden: ein Tab mit Sidebar bleibt auch ohne Einträge und zeigt den Hinweis (Regel 4.4 und Abschlusskriterium 3 angepasst); die URL eines abgeschalteten Features führt zu not-found; Einträge anderer Plugins in den Slot eines abgeschalteten Hosts entfallen mit einer Warnung im Log, das Plugin bleibt aktiv. Umsetzung nicht begonnen.

State confirmed after entry 2026-10-22 — Einträge anderer Plugins in den Slot eines abgeschalteten Hosts (4c3ad84e688b)

## 2026-10-22 — Prüfung vor der Umsetzung

### Discussed

- Prüfung des Ist-Stands vor der Umsetzung (2026-10-22): Code durchgesehen, Spec angelegt. Der Router liest nur registry.active(); werden inaktive Beiträge vorher aus ActivePlugin.definition entfernt, folgen Sidebar, Route und Startseite von selbst. Stolperstein: checkSlots darf nicht gegen die gefilterte Liste laufen, sonst fällt ein Plugin aus, das in die Sidebar eines abgeschalteten Hosts hängt.

### Open

- Tab mit Sidebar ohne verbleibende Einträge: A nur wenn Features sie entfernt haben (Empfehlung), B immer.
- URL eines abgeschalteten Features: not-found (Empfehlung) oder unavailable.
- Einträge anderer Plugins in den Slot eines abgeschalteten Hosts: still weglassen (Vorschlag, bitte bestätigen).

## 2026-10-22 — Tab mit Sidebar, deren Einträge alle durch Features entfallen

### Discussed

- Beispiel: ProcessManager-Tab mit Sidebar, beide Features aus.
- A: Tab entfällt nur, wenn Features die Einträge entfernt haben (Empfehlung). B: Tab ohne Einträge entfällt immer. C: Tab bleibt immer mit dem Hinweis EmptySidebar.

### Decided

- C (Owner): der Tab bleibt mit dem Hinweis. Begründung: das ist eine Fehlkonfiguration, die so schnell Fehler bringt; würde der Tab still verschwinden, fiele sie nicht auf. Folge: Architekturregel 4.4 und das Abschlusskriterium 3 dieses Tasks sind angepasst; ein Tab, dessen eigene Seite zu einem inaktiven Feature gehört, entfällt weiterhin.

### Open

- URL eines abgeschalteten Features: not-found (Empfehlung) oder unavailable?
- Einträge anderer Plugins in den Slot eines abgeschalteten Hosts: still weglassen (Vorschlag, bitte bestätigen).

## 2026-10-22 — URL eines abgeschalteten Features

### Discussed

- Beispiel: Lesezeichen auf /process-manager/overview, Feature overview-table aus.
- A: not-found, das Feature existiert für die App nicht; keine Zusatzlogik; Nutzer sieht nicht, ob die Adresse falsch oder das Feature aus ist. B: unavailable wie bei abgeschalteten Plugins; verständlicher, aber die Registry müsste abgeschaltete Beiträge weiter kennen, was dem Grundsatz widerspricht, dass ein abgeschaltetes Feature nicht vorhanden ist.

### Decided

- A: not-found (Owner, Empfehlung übernommen). B lässt sich später nachrüsten, ohne Config oder Plugins zu ändern.

### Open

- Einträge anderer Plugins in den Slot eines abgeschalteten Hosts: still weglassen (Vorschlag, bitte bestätigen).

## 2026-10-22 — Einträge anderer Plugins in den Slot eines abgeschalteten Hosts

### Discussed

- Beispiel: Report hängt einen Eintrag in die Sidebar des Managers; der Tab mit dieser Sidebar gehört zu einem abgeschalteten Feature, der Slot ist weg. Heute wäre das ein Programmierfehler und Report würde failed.
- Klarstellung des Owners zu requires: fällt der Manager aus, fällt Report aus (bleibt); hat der Manager keine aktiven Features, läuft Report weiter und nutzt seinen State und seine API; ein Button in einer Form des Managers erscheint nur, wenn die Form da ist, ohne Sonderregel.
- A: nur der Eintrag entfällt, das Plugin bleibt aktiv, die Registry unterscheidet fehlenden Slot (Fehler) von Slot eines abgeschalteten Features. B: Report wird failed; ein Schalter würde ein anderes Plugin abschalten.

### Decided

- A (Owner), mit Warnung im Log (warn, damit es ans Backend geht): die Lösung ist unschön, soll aber auffindbar sein. In der UI kein Hinweis, weil der fehlende Eintrag die Erwartung ist.
