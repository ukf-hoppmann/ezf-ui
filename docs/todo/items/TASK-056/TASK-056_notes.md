# TASK-056 — Features pro Plugin: Konzept klären und spezifizieren

## State

Alle Konzeptfragen sind entschieden und in Spec und Architekturregeln 3.6, 4.4, 6.3 festgehalten. Korrektur 2026-10-22: ein Tab mit Sidebar bleibt auch ohne Einträge und zeigt den Hinweis (Regel 4.4 angepasst). Folge-Tasks TASK-057 bis TASK-062 sind angelegt.

State confirmed after entry 2026-10-22 — Korrektur Regel 4.4 durch Entscheidung in TASK-059 (cba7ff54ad9a)

## 2026-10-22 — Ausgangslage und erste Entscheidungen

### Discussed

- Idee: Teile eines Plugins (ProcessManager: Einträge machen, Prozessübersicht-Tabelle) als einzeln schaltbare Features führen; eine Config (später aus dem Backend) legt fest, welche an sind.
- Braucht das eine Architekturänderung? Nein, ein Zusatz zu Slots (Regel 4) und Aktivierung (Regel 6): eine Ebene zwischen Plugin an/aus und Beitrag im Slot.
- Skizze: Feature-Liste im Manifest plugin.json (Regel 3.5: Aktivierung vor dem Laden von Plugin-Code); Config unter plugins.<id>.features, vom Core gegen das Manifest geprüft, ohne Angabe sind alle an; Routen- und Slot-Beiträge tragen optional ein feature, der Core registriert nur aktive; Komponenten fragen über einen Hook useFeature ab.
- Abhängigkeiten zwischen Features (requires pro Feature): nicht jetzt; höchstens später eine Prüfung unmöglicher Kombinationen.
- Plugin oder Feature ist eine Designentscheidung des Owners; Claude weist nur hin, wenn eine Seite klar besser passt (eigene State- und API-Besitzer sprechen für Plugin).

### Decided

- Abhängigkeiten zwischen Features: vorerst nein (Owner).
- Die Entscheidung Plugin oder Feature trifft der Owner im Einzelfall.
- Der Eintrag liegt unter STORY-003; die Story wurde dafür wieder geöffnet (Owner: Eintrag in der Core-Story, STORY-003 gewählt).

### Open

- Genaue Form der Config: Liste aktiver Features oder Map mit true/false.
- Soll ein Feature im Hook auch außerhalb des eigenen Plugins abfragbar sein?
- Verhalten der Navigation, wenn die Startseite eines Plugins zu einem abgeschalteten Feature gehört.

## 2026-10-22 — Form der Config für Features

### Discussed

- Option A: Liste der aktiven Features ("features": ["entries"]). Pro: passt zu "nicht aufgeführt = aus", sofort sichtbar was an ist. Contra: neue Features nach Plugin-Update erst nach Config-Eintrag sichtbar, bestehende Configs ohne features brauchen eine Sonderregel.
- Option B: Map mit true/false ("features": {"overview-table": false}). Pro: gleiches Muster wie enabled, bestehende Configs laufen unverändert, Backend kann einzelne Schalter liefern, nur Abweichungen stehen in der Config. Contra: nicht genannte Features sind an (bei Plugins: aus); welche Features es gibt, steht nur im Manifest.
- Option C: Liste der abgeschalteten Features (disabledFeatures). Gleiche Wirkung wie B, aber kein Wert pro Feature, unflexibel für spätere Erweiterung.
- Empfehlung war B; die Abweichung zur Plugin-Regel ist begründbar, weil ein Feature nur existiert, wenn sein Plugin aktiv ist.

### Decided

- B: Map mit true/false unter plugins.<id>.features; nicht genannte Features sind an (Owner).
- Die Auswertung (Config -> Menge der aktiven Features) wird vom Rest des Systems abgekoppelt: Registry und Hook fragen nur eine Auflösungsfunktion bzw. deren Ergebnis, nicht das Config-Format. So kann das Format später auf Option A (oder anderes) umgestellt werden, ohne Registry, Hook oder Plugins anzufassen (Owner).

### Open

- Soll ein Feature im Hook auch außerhalb des eigenen Plugins abfragbar sein?
- Verhalten der Navigation, wenn die Startseite eines Plugins zu einem abgeschalteten Feature gehört.
- Prüfung gegen das Manifest (unbekanntes Feature): gehört in die Auflösung, Fehlerfall noch festlegen.

## 2026-10-22 — Startseite eines Plugins bei abgeschaltetem Feature

### Discussed

- Beispiel: ProcessManager mit Übersicht (overview-table) und Eintrag machen (entries); die Übersicht ist normalerweise die Startseite.
- Option A: die erste verbleibende Unterseite wird Startseite. Pro: automatisch, keine Zusatzangabe. Contra: die Reihenfolge der Beiträge bestimmt die Startseite.
- Option B: das Plugin deklariert eine Startseite als Rangliste von Features. Pro: explizit. Contra: mehr Konfiguration pro Plugin; kann nachgerüstet werden.
- Option C: ohne verbleibende Unterseite verschwindet der Hauptnavigationspunkt. Allein zu hart, wenn nur die Startseite fehlt.

### Decided

- A mit C als Randfall: die erste aktive Unterseite ist die Startseite; hat ein Plugin keinen aktiven navigierbaren Beitrag mehr, entfällt auch sein Hauptnavigationspunkt (Owner). B wird nur nachgerüstet, falls die Reihenfolge nicht reicht.

### Open

- Soll ein Feature im Hook auch außerhalb des eigenen Plugins abfragbar sein?
- Fehlerfall bei unbekanntem Feature in der Config.

## 2026-10-22 — Feature-Abfrage von außerhalb des Plugins

### Discussed

- Beispiel: das Patienten-Plugin will auf der Stammdatenseite einen Link auf die Prozesse eines Patienten zeigen, nur sinnvoll wenn ProcessManager mit overview-table aktiv ist.
- Option A: nein, useFeature gilt nur für das eigene Plugin; fremde UI wird über Slots erweitert, und ein abgeschaltetes Feature registriert seinen Slot-Beitrag nicht. Pro: Plugin-Grenzen bleiben, das abfragende Plugin muss das andere nicht kennen.
- Option B: ja, über die öffentliche API des Besitzer-Plugins (Regel 5), mit requires. Pro: möglich, wenn ein Slot nicht reicht. Contra: Kopplung.
- Option C: ja, frei über einen Core-Hook mit plugin/feature. Contra: fremdes Plugin ohne requires bekannt, widerspricht Regel 3 und 5.

### Decided

- A: useFeature nur für das eigene Plugin; andere Plugins erweitern über Slots (Owner, Empfehlung übernommen). B nur, falls sich zeigt, dass ein Slot nicht reicht.

### Open

- Fehlerfall bei unbekanntem Feature in der Config.

## 2026-10-22 — Unbekanntes Feature in der Config

### Discussed

- Beispiel: "overview-tabel": false (Tippfehler). Bei unbekannten Plugins wirft die App heute einen ConfigError (config-unknown-plugin).
- Option A: Konfigurationsfehler, App startet nicht (analog zu Plugins). Contra: eine veraltete Backend-Config legt die ganze App lahm.
- Option B: nur Warnung im Log, Eintrag ignoriert. Contra: fällt nur auf, wenn jemand das Log liest.
- Option C: nur das betroffene Plugin gilt als failed. Contra: ein falscher Schalter nimmt ein ganzes Plugin weg.
- Empfehlung war A.

### Decided

- Abwandlung von A (Owner): ein unbekanntes Feature macht nichts unbrauchbar. Es gibt eine Warnung an die UI und ans Backend; das unbekannte Feature gilt als false, alles andere läuft normal. Die Prüfung sitzt in der Auflösung der aktiven Features.

### Open

- Form der Warnung in der UI nach Regel 10: Dialog (Nutzer muss handeln) oder Banner; Banner sind selten und nur für Zustände, ein Tippfehler in der Config wäre ein Zustand bis zum Neuladen der Config. Vorschlag: Log an das Backend (vorhandene Log-Ausgabe) plus ein Banner für den Zustand, nur für Rollen, die die Config pflegen können?
- Auswirkung klären: bei einem Tippfehler im Abschalter bleibt das echte Feature an (nicht genannt = an); die Warnung muss den Namen des unbekannten Eintrags nennen.

## 2026-10-22 — Korrektur: nicht eingetragene Features sind aus; Form der UI-Warnung

### Discussed

- Missverständnis aufgeklärt: gemeint war, dass ein nicht eingetragenes Feature auf false steht, also aus ist. Features sollen nicht versehentlich angehen; lieber versehentlich ausgeschaltet.
- Folge: die frühere Entscheidung zu Option B (nicht genannte Features sind an) wird korrigiert. Die Config bleibt eine Map true/false, aber nicht genannt = aus (wie bei Plugins). Ein neues Feature nach einem Plugin-Update ist erst nach Config-Eintrag sichtbar.
- Folge für den Tippfehler: "overview-tabel": true ist unbekannt (Warnung, gilt als false), und das echte overview-table ist nicht eingetragen und damit aus. Beides ist sichtbar und fail-safe.
- UI-Warnung: Option B (Banner als Zustand) mit Log ans Backend zusätzlich. Begründung des Owners: Features, die durch Tippfehler o. ä. ausgeschaltet sind, sind ein gravierendes Problem; der Banner ist für alle sichtbar.

### Decided

- Nicht eingetragene Features sind aus (Owner, ersetzt die frühere Festlegung "nicht genannte sind an").
- Warnung bei unbekanntem Feature: Banner als Zustand (bleibt, bis die Config korrigiert ist) plus Log ans Backend; Banner zunächst für alle (Owner).

### Open

- Verhalten, wenn ein Plugin Features im Manifest deklariert, in der Config aber gar kein features-Schlüssel steht: alle aus (einheitliche Regel, Empfehlung) oder alle an (Sonderfall für Abwärtskompatibilität; heute deklariert kein Plugin Features).
- Soll auch ein deklariertes, aber nicht eingetragenes Feature gemeldet werden, damit ein Tippfehler im Namen auffällt? (Empfehlung: ja, als Hinweis im Log; der Banner nur für unbekannte Einträge.)

## 2026-10-22 — Fehlender features-Schlüssel und nicht eingetragene Features

### Discussed

- Option A: ohne features-Schlüssel sind alle deklarierten Features aus; einheitliche Regel, fail-safe wie bei Plugins.
- Option B: alle an als Sonderfall für Abwärtskompatibilität; heute nicht nötig, widerspricht dem Grundsatz, Features nie versehentlich anzustellen.
- Meldung für deklarierte, aber nicht eingetragene Features: Hinweis im Log, kein Banner.

### Decided

- A: ohne features-Schlüssel sind alle Features des Plugins aus. Das entspricht dem Verhalten bei Plugins: ein Tippfehler lässt ein Plugin ungenannt und schaltet es damit aus; ein leerer Features-Eintrag wirkt genauso (Owner).
- Ein deklariertes, aber nicht eingetragenes Feature (auch bei fehlendem features-Schlüssel) wird ans Backend gemeldet (Log, kein Banner) (Owner).

## 2026-10-22 — Architekturregeln ergänzt, Folge-Tasks angelegt

### Discussed

- Regel 3.6 (Features im Manifest, Beiträge nennen ihr Feature, Hook nur im eigenen Plugin), Regel 4.4 (Startseite, Hauptnavigationspunkt) und Regel 6.3 (Config als Map, nicht eingetragen = aus, Fehlerfälle, eine Auswertungsfunktion) in docs/development/architecture.md ergänzt.
- Folge-Tasks unter STORY-003: TASK-057 (Schemas), TASK-058 (Auflösung, hängt von 057 ab), TASK-059 (Registry-Filter und Startseite), TASK-060 (Hook), TASK-061 (Banner und Log); alle drei hängen von 058 ab. TASK-062 unter EPIC-002 (ProcessManager als erster Nutzer, nicht für den Parent erforderlich).

### Decided

- Regeländerung vom Owner angefordert ("architektur ergänzen"); die Regeln sind verbindlich, sobald der Owner TASK-056 bestätigt.

## 2026-10-22 — Korrektur Regel 4.4 durch Entscheidung in TASK-059

### Discussed

- Beim Klären von TASK-059 hat der Owner entschieden, dass ein Tab mit Sidebar auch ohne Einträge bleibt und den Hinweis zeigt.

### Decided

- Regel 4.4 und die Spec dieses Tasks sind angepasst: Die Aussage "ohne aktiven Beitrag entfällt der Hauptnavigationspunkt" gilt nur noch für Tabs, deren eigene Seite zu einem inaktiven Feature gehört (Owner).
