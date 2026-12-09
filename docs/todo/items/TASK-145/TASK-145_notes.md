# TASK-145 — Builder: JSON-Ansicht nachbessern (Reiter JSON, Einklappen, Suche)

## State

- Goal/Status: 2026-12-09 Umgesetzt und geprüft; wartet auf die Bestätigung des Owners (`Awaiting confirmation`); Release 2.1.0 gemacht.
- Next step: 2026-12-09 Bestätigung des Owners (`Completed`).
- Open:
  - Keine (2026-12-09)
- Decided:
  - Details bleiben wie sie sind: leere Werte ausgelassen, vollständig stehen sie in den Rohdaten (Owner) (2026-12-09)
  - Umfang: Reiter „JSON“, „Im JSON zeigen“, Einklappen, zwei Umschalter, Einrückung der Felder und abgesetzte Hauptformulare, Suche, Kennzeichen, stehenbleibender Formularkopf, Kopieren im Kartenkopf (Owner) (2026-12-09)
  - Release 2.1.0 (minor) nach diesem Task (Owner) (2026-12-09)
  - Umsetzungsplan §1–§6 vom Owner freigegeben (2026-12-09)
  - Rohdaten je Karte: Variante C (Platzhalterzeile), Kopieren liefert das Element mit allem darunter (Owner) (2026-12-09)
  - „Baum + JSON“ ganz zurückgebaut (Owner) (2026-12-09)
  - Karten rendern nur bei eigener Zustandsänderung neu; Farben bleiben (Owner) (2026-12-09)
- References: Spec TASK-145_spec.md; Notizen von STORY-034 (Besprechung); Spec von TASK-144 (archiviert)

State confirmed after entry 2026-12-09 — Abschluss der Umsetzung (4cf036b9b370)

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

## 2026-12-09 — Rückmeldungen des Owners nach dem Test (Besprechung)

### Discussed

- Rohdaten einer Karte zeigen heute das JSON des ganzen Elements mit allen Unterelementen (ein Hauptformular mit 14 Feldern wird sehr lang). Gewünscht: nur die Daten des Elements selbst (z. B. `active`, `form_id`, `form_label`, `form_name`, `form_position`), ein Hinweis, dass es Felder gibt, aber nicht tiefer; das Ganze steht im Reiter „JSON“.
- Optionen: (A) JSON nur der eigenen Attribute ohne `form_fields`/`child_forms`, darunter ein gedämpfter Hinweis „+ 14 Felder, vollständig im Reiter JSON“ mit Knopf „Im JSON zeigen“; Anzeige und „Kopieren“ bleiben gleich und gültiges JSON (Empfehlung). (B) Das ganze JSON, aber verschachtelte Listen eingeklappt und aufklappbar (Code-Faltung): flexibler, aber deutlich mehr Aufwand, und „Kopieren“ ist dann unklar. (C) Platzhalterzeile im JSON (`"form_fields": [ … 14 Einträge ]`): gut lesbar, aber kein gültiges JSON zum Kopieren.
- Offen dabei: das Kopieren-Symbol im Kartenkopf kopiert bisher das ganze Element samt Unterelementen; es kann so bleiben (vollständig) oder ebenfalls nur die eigenen Attribute liefern.
- „Baum + JSON“ soll ganz zurückgenommen werden. Dahinter steckt nur: der Reiter und sein Bereich in `TemplateJsonView`, `JsonSplitView.tsx` samt `JsonSplitView.test.tsx`, die Test-IDs `jsonTree`/`jsonText`/`jsonViewMode("split")` und der Text `mode.split`, Doku und Spec-Zeilen; `scrollSync.ts` (`topAnchor`) bleibt, weil der Navigationsbaum es nutzt; der Integrationstest liest das JSON dann im Reiter „JSON“ (`jsonOnly`). Kein Core- und kein Speicherlogik-Bezug. Abnahmepunkt 5 von TASK-144 (gekoppeltes Scrollen) entfällt damit bewusst.
- Beschriftung: „Alle zu“ nennt die Details nicht; soll „Alle Details zu“ heißen (en „Close all details“).
- Aufgefallen auf dem Screenshot: `true` und `null` erscheinen im dunklen Theme in einem dunklen Rot, schlecht lesbar (Farbe `secondary.main`); Vorschlag: im dunklen Theme eine hellere Variante nehmen.

### Decided

- Nichts umsetzen, bis besprochen (Owner).

### Open

- Rohdaten-Variante (A/B/C), Verhalten des Kopieren-Symbols im Kartenkopf, Rücknahme von „Baum + JSON“ bestätigen, Farbe von `true`/`null`, die Leistungsfrage zu den Sammelaktionen (siehe voriger Eintrag).

## 2026-12-09 — Entscheidungen des Owners und Umsetzung

### Decided

- Rohdaten je Karte: Variante C – nur die eigenen Attribute, an der Stelle von `form_fields`/`child_forms` eine gedämpfte Platzhalterzeile (z. B. `"form_fields": [ … 14 Felder ]`). „Kopieren“ (in den Rohdaten und im Kartenkopf) kopiert wie bisher das Element mit allem darunter (Owner). Die Anzeige ist dann kein gültiges JSON zum Kopieren, das Kopierte schon.
- „Baum + JSON“ wird ganz zurückgebaut, ohne Reste (Owner): Reiter, `JsonSplitView` und Test, nicht mehr gebrauchte Test-IDs, Texte, Doku und Spec-Zeilen; `topAnchor` bleibt (Navigationsbaum).
- Leistung: Karten rendern nur noch neu, wenn sich ihr eigener Zustand ändert (Owner: „ja nur geänderte neu rendern“).
- Beschriftung „Alle Details zu“; Farben von `true`/`null` bleiben (Owner: „passt“).
- Das Release 2.1.0 folgt nach dem Abschluss des Tasks.

## 2026-12-09 — Umsetzung der Entscheidungen, erneute Messung

### Discussed

- Umgesetzt: Rohdaten Variante C (`buildLines` mit `summarize`, neuer Token-Art `note`, Platzhalterzeile je `form_fields`/`child_forms`; Kopieren unverändert vollständig); „Baum + JSON“ ganz entfernt (`JsonSplitView` samt Test, Reiter, Test-IDs `jsonTree`/`jsonText`, Text `mode.split`, Doku- und Spec-Zeilen; `scrollSync.ts` bleibt wegen des Navigationsbaums); Beschriftung „Alle Details zu“; Karten rendern nur noch bei eigener Zustandsänderung neu (`CardsStore` mit Maske je Karte, `memo` für `FormCard`/`FieldCard`, Einheitentest dazu).
- Messkorrektur: Alle bisherigen Messwerte dieses Tasks und von TASK-144 (auch die 5 Bilder pro Sekunde bei „Baum + JSON“) stammen vom Vite-Entwicklungsserver, also mit den React-Entwicklungs-Werkzeugen, die deutlich langsamer sind. Ein Profil zeigte `jsxDEV`, `logComponentRender` und `addObjectDiffToProperties` als Spitzenreiter. Die Zahlen überschätzten die Wartezeit und sind nur mit diesem Vorbehalt zu lesen.
- Messung mit dem Produktionsbau (Wegwerf-Seite, Chromium headless im Container ohne GPU, 342 Felder in 8 Formularen, drei Ebenen tief): Öffnen 0,48 s; alle Formulare zu 0,20 s, auf 0,43 s; alle Details auf 0,62 s, zu 0,53 s; Suche 0,10 s, Suche leeren 0,48 s; Scrollen der Karten mittlere Bilddauer 16,7 ms (95. Perzentil 18 ms); Umschalten auf den Reiter „JSON“ 0,07 s. Im Entwicklungsmodus lagen die Sammelaktionen mit dem Umbau bei 0,9 bis 1,3 s gegenüber 1,1 bis 1,6 s davor; der Gewinn durch `memo` ist klein, weil Sammelaktionen fast alle Karten tatsächlich ändern (bis zu 15000 DOM-Knoten bei „Alle Details auf“).

### Decided

- Die Sammelaktionen brauchen im Produktionsbau 0,4 bis 0,6 s bei 300 Feldern (Container, Software-Rendering); Scrollen, Suchen, einzelnes Auf- und Zuklappen sind flüssig. Das liegt an der Grenze zu „ohne spürbare Wartezeit“; es wird dem Owner so vorgelegt, ohne weiter umzubauen. Weitere Beschleunigung (nur sichtbare Karten rendern) würde das Markieren und die Suche im Text berühren und ist nicht beschlossen.

## 2026-12-09 — Abschluss der Umsetzung

### Discussed

- Abnahme der Spec geprüft: (1) Reiter „Karten“ und „JSON“, kein „Baum + JSON“ – Komponententest; (2) „Im JSON zeigen“ wechselt, scrollt, markiert – Komponententest (Scrollen im Browser an der Wegwerf-Seite gesehen); (3) Einrückung, abgesetzte Hauptformulare (`data-root`), Stapelung der Köpfe im Browser über drei Ebenen gesehen; (4) Einklappen einzeln und gesamt, zwei Umschalter – Komponententests; (5) Navigationsbaum unabhängig, öffnet geschlossene Karten, folgt dem Scrollen – Komponententests; (6) Suche mit Trefferzahl, öffnet Treffer – Komponententests; (7) Kennzeichen, Formularkopf, Kopieren im Kartenkopf – Komponententests; (8) Leistung: im Produktionsbau 0,4–0,6 s bei Sammelaktionen mit 342 Feldern, sonst flüssig (siehe voriger Eintrag); (9) Texte de/en/fr, `npm test` 2869 bestanden (16 übersprungen), `npm run lint` und `npm run build` grün.
- Einschränkung: Die Browser-Messung und der Blick auf die Darstellung stammen von einer Wegwerf-Seite mit erzeugten Daten, nicht vom echten Builder.
- Release 2.1.0 (minor) wie vom Owner verlangt nach der Umsetzung.

### Decided

- Status `Awaiting confirmation`.
