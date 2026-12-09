# TASK-145 — Builder: JSON-Ansicht nachbessern (Reiter JSON, Einklappen, Suche)

## State

- Goal/Status: 2026-12-09 §1–§4 umgesetzt und gepusht; Stopp bei §5: Sammelaktionen (alle Formulare/Details auf, Suche leeren) brauchen bei 300 Feldern rund 1 s.
- Next step: 2026-12-09 Entscheidung des Owners zur Leistung, dann Umsetzung, Gesamtlauf, Status, Release 2.1.0.
- Open:
  - Wie die Sammelaktionen bei 300 Feldern beschleunigt werden (Vorschlag: Karten als memo mit stabilen Eigenschaften) (2026-12-09)
- Decided:
  - Details bleiben wie sie sind: leere Werte ausgelassen, vollständig stehen sie in den Rohdaten (Owner) (2026-12-09)
  - Umfang: Reiter „JSON“, „Im JSON zeigen“, Einklappen, zwei Umschalter, Einrückung der Felder und abgesetzte Hauptformulare, Suche, Kennzeichen, stehenbleibender Formularkopf, Kopieren im Kartenkopf (Owner) (2026-12-09)
  - Release 2.1.0 (minor) nach diesem Task (Owner) (2026-12-09)
  - Umsetzungsplan §1–§6 vom Owner freigegeben (2026-12-09)
- References: Spec TASK-145_spec.md; Notizen von STORY-034 (Besprechung); Spec von TASK-144 (archiviert)

State confirmed after entry 2026-12-09 — §1–§4 umgesetzt, Messung mit 300 Feldern (Stopp-Punkt §5) (afc7863a4e55)

## 2026-12-09 — Übernahme aus der Besprechung

### Discussed

- Der Owner sah die Ansicht im echten Builder (Formulare „Freeze Organoids“, „Modellvorhaben“) und wünschte die Nachbesserungen; die Besprechung steht in den Notizen von STORY-034.
- Details: Die Auslassung leerer Werte passt, weil die Rohdaten alles zeigen; meine Rückfrage zu `form_fields`/`child_forms` in den Details entfällt.
- „Baum“ meint die Karten: Felder sollen eingerückt unter dem Formular stehen, Hauptformulare sich von Unterformularen abheben (Unterformulare sehen schon gut aus).
- Beide Umschalter ja; Reiter „JSON“ ja; neu vom Owner: ein „Springen zu“ neben „Rohdaten“, das im Reiter „JSON“ zur Stelle springt und sie hervorhebt.
- Vorschläge 1–4 (Suche, Kennzeichen, stehenbleibender Formularkopf, Kopieren im Kartenkopf) aufgenommen; Vorschlag 5 (Änderungen gegenüber dem gespeicherten Stand) nicht.

### Decided

- Entscheidungen wie im Head (Owner). Task unter STORY-034 angelegt; die Story steht dafür wieder auf `In progress`.

### Open

- Freigabe des Umsetzungsplans.

## 2026-12-09 — Plan freigegeben, Umsetzungsbeginn

### Discussed

- Plan mit sechs Abschnitten vorgelegt (§1 reine Funktionen, §2 Reiter „JSON“ und „Im JSON zeigen“, §3 Karten, §4 Suche und Navigationsbaum, §5 Doku und Messung, §6 Release 2.1.0), Stopp-Punkte: spürbar schlechte Leistung bei 300 Feldern, nötige Änderung bestehender Tests, nicht sauber stapelnde Köpfe (dann nur Hauptformulare sticky).

### Decided

- Der Owner gab den Plan frei („setze es so um“); Status `In progress`.

## 2026-12-09 — §1–§4 umgesetzt, Messung mit 300 Feldern (Stopp-Punkt §5)

### Discussed

- Umgesetzt (alle mit Test zuerst): §1 `cardsState.ts` (Suche, Umschalter-Zustand, Vorfahren-Formulare); §2 Reiter „JSON“ (`JsonTextView`), „Im JSON zeigen“, Ansichten bleiben nach der ersten Wahl erhalten (verborgen statt entfernt, damit Öffnen und Scrollposition bleiben); §3 Felder eingerückt mit Führungslinie, Hauptformulare abgesetzt (`data-root`), Formulare einklappbar, zwei Umschalter, Kennzeichen (`fieldBadges`, Parameter geweitet), Kopieren im Kartenkopf, stehenbleibender Formularkopf mit Stapelung; §4 Suche mit Trefferzahl, Navigationsbaum mit eigenem Auf/Zu, Klick öffnet geschlossene Formulare, Markierung folgt dem Scrollen (ohne Neu-Rendern der Karten).
- Abweichung von der Spec: Ein getroffenes Formular oder Feld zeigt auch alles darunter (sonst stünde ein Formular ohne Felder da); Spec angepasst.
- Messung im Chromium (headless, Container, Wegwerf-Seite, 342 Felder in 8 Formularen, 3 Ebenen tief): Öffnen 0,9 s; Scrollen der Karten mittlere Bilddauer 16,8 ms (95. Perzentil 38 ms); Formulare alle zu 0,33 s; Suche „Feld 3-1“ 0,23 s; Stapelung der Köpfe über drei Ebenen sieht richtig aus; „Im JSON zeigen“ springt und markiert. Langsam sind die Sammelaktionen, bei denen viele Karten entstehen: alle Formulare auf 1,1 s, alle Details auf 1,6 s, alle Details zu 1,2 s, Suche leeren 1,0 s, Umschalten auf „Baum + JSON“ 1,0 s.
- Ursache (aus dem Code, nicht einzeln gemessen): Jede Zustandsänderung rendert alle Karten neu, weil `FormCard` und `FieldCard` nicht `memo` sind und das `controls`-Objekt bei jedem Render neu entsteht.

### Decided

- Stopp laut Plan §5 (Leistung spürbar schlecht bei Sammelaktionen): kein Umbau ohne den Owner. Doku, Texte, Gesamtlauf sind erledigt; Release 2.1.0 wartet auf die Entscheidung und den Abschluss.

### Open

- Wie die Sammelaktionen beschleunigt werden: Vorschlag (Empfehlung): Karten als `memo`-Komponenten mit stabilen Eigenschaften je Karte (offen/geschlossen, Details auf/zu als einzelne Wahrheitswerte statt der ganzen Mengen), damit nur geänderte Karten neu rendern; keine Funktion entfällt. Alternative: nur die Fortschrittsanzeige/Verzögerung hinnehmen (rund 1 s bei 300 Feldern im Container, auf einem Desktop vermutlich kürzer).
