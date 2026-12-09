# TASK-144 — Builder: Knopf und JSON-Ansicht der Vorlage

## State

- Goal/Status: 2026-12-09 Umgesetzt und geprüft, Kopplung bleibt (Owner); wartet auf die Bestätigung des Owners (`Awaiting confirmation`).
- Next step: 2026-12-09 Bestätigung des Owners (`Completed`).
- Open:
  - Keine (2026-12-09)
- Decided:
  - Angezeigt wird das Speicherformat (`templateToRequest`), also genau das, was ans Backend und in die DB geht, mit dem aktuellen, auch ungespeicherten Stand (2026-12-09)
  - Der Knopf ist immer sichtbar; die Ansicht zeigt nur an, sie bearbeitet und speichert nicht (2026-12-09)
  - Das JSON lässt sich kopieren (2026-12-09)
  - Der Dialog ist das Core-Modal mit eigenen Knöpfen und voller Höhe (TASK-143) (2026-12-09)
  - Darstellung: Kombination – Karten mit Details und Rohdaten je Bereich als Grundansicht, Umschalter auf Baum und gesamtes JSON nebeneinander mit gekoppeltem Scrollen (2026-12-09)
  - Nur UI im Plugin `process-builder`: eigene Komponente, Knopf in `EditorFooter`, Aufruf in der Bearbeitungsseite; die Speicherlogik wird nur gelesen (2026-12-09)
  - Leistung: Option 1 umgesetzt (Owner); `JsonLines` hat statt `activeAnchor` ein Handle `setActive` (2026-12-09)
  - Navigationsbaum der Formulare links neben den Karten, nur in der Kartenansicht (Owner-Wunsch, Spec ergänzt) (2026-12-09)
  - Kopplung bleibt, kein Umbau auf „Springen“ (Owner) (2026-12-09)
- References: Plan `docs/development/plans/TASK-144_plan.md`; Spec TASK-144_spec.md; Notizen von STORY-034 (Mockup und Abwägungen); `src/plugins/process-builder/model/wire.ts`

State confirmed after entry 2026-12-09 — Entscheidung des Owners und Abschluss (05c1c6182af5)

## 2026-12-09 — Übernahme aus STORY-034

### Discussed

- Format: interne Bearbeitungsform oder Speicherformat; der Owner will das Speicherformat, weil es um das geht, was in die DB geht.
- Darstellung: reines JSON, Baum neben JSON (Variante A) oder Karten mit Details (Variante B); ein Mockup zeigte A und B. Der Owner wählte die Kombination.
- Umfang: Der Owner fragte, ob nur UI betroffen ist; im Builder ja, die einzige Änderung außerhalb ist die Erweiterung des Core-Dialogs (eigener Task).

### Decided

- Entscheidungen wie im Head (Owner).

## 2026-12-09 — Umsetzungsplan

### Discussed

- Der Owner ließ den Plan schon schreiben, während TASK-143 noch lief; die Schnittstelle von TASK-143 (`actions`, `height`, `action` im Ergebnis) war zu dem Zeitpunkt gebaut und wurde im Plan zugrunde gelegt.
- Parallel oder nacheinander: Die Abschnitte 1–4 brauchen TASK-143 nicht, erst das Öffnen des Dialogs (§5). Parallel auf demselben Branch drohen aber Konflikte in Backlog, Notizen und Tagesbericht; TASK-143 war fast fertig. Empfehlung: nach TASK-143 starten.
- Im Plan festgelegt, wo die Spec Spielraum ließ: Zerlegung des JSON in Zeilen mit Ankern als reine Funktion; Rückmeldung „kopiert“ über einen kleinen Speicher je Dialog, weil der Knopf in der Knopfleiste den Inhalt nicht erreicht; ohne Zwischenablage fehlt „JSON kopieren“ (Spec angepasst, die Core-Knöpfe kennen kein „deaktiviert“); Symbol `DataObject`; Syntax-Farben aus dem Theme.

### Decided

- Plan geschrieben (Owner-Auftrag); Start nach TASK-143.

## 2026-12-09 — Umsetzungsbeginn

### Discussed

- TASK-143 steht auf `Awaiting confirmation` und ist auf `development`; `actions`, `height` und `action` im Ergebnis sind in `modals.md` beschrieben. Der Owner hat den Plan freigegeben; Umsetzung nach `TASK-144_plan.md`, Abschnitte 1–6.

### Decided

- Status `In progress`; Arbeit auf `development`, Cloud-Sitzung (Dateimodus).

## 2026-12-09 — Stand §1–§5 und Leistungsmessung (Stopp-Punkt §6)

### Discussed

- §1–§5 sind umgesetzt (`json-view/`, Knopf in `EditorFooter`, Aufruf in `EditorPage`, Texte de/en/fr, Test-IDs, Doku in `editor.md`, `process-builder.md` und Techdocs). `npm test` (2834 Tests) und `npm run lint` waren grün; beim Build fiel ein Typfehler auf (`t("jsonView.counts", counts)`), er ist behoben, Typprüfung, Lint und Build sind danach grün.
- Leistung bei 300 Feldern, einmaliger Messlauf im Chromium (headless, Container ohne GPU; 6 Formulare mit je 50 Feldern, 3662 JSON-Zeilen, Wegwerf-Seite mit `TemplateJsonView`, nicht eingecheckt):
  - Karten öffnen: rund 640 ms bis zum ersten Bild, 4760 DOM-Knoten.
  - Umschalten auf „Baum + JSON“: rund 690 ms, 19350 DOM-Knoten (die JSON-Zeilen mit je einem `span` je Token).
  - Gekoppeltes Scrollen (120 Schritte, je ein Bild): mittlere Bilddauer rund 200 ms, 95. Perzentil rund 500 ms, Höchstwert rund 640 ms – das sind etwa 5 Bilder pro Sekunde, also ruckelig.
  - Folge: Die Sperre gegen das Hin-und-her (100 ms) läuft bei so langen Bildern ab; nach einem Klick auf eine Karte war die rechte Spalte danach nicht mehr am angeklickten Element (aktiv war ein anderes). Die Leistung gefährdet damit auch die Richtigkeit des gekoppelten Scrollens.
- Vermutete Ursachen (nicht einzeln gemessen): Jeder Wechsel des aktiven Elements rendert alle rund 3660 JSON-Zeilen neu; je Scroll-Ereignis werden beide Spalten über `getBoundingClientRect` neu vermessen (erzwingt Layout bei rund 19000 Knoten); das JSON-Rendern mit einem `span` je Token ist teuer. Die im Plan genannte Ausweichlösung (Oberkanten einmal beim Mount und bei `ResizeObserver` messen) behebt nur den zweiten Punkt.
- Die Messung im Container (Software-Rendering) ist langsamer als ein Desktop-Browser; Größenordnung und Tendenz sind aber eindeutig genug, um nicht zu raten.

### Decided

- Stopp laut Plan §6: Es werden keine Funktionen gestrichen und kein größerer Umbau ohne den Owner begonnen. Der Task bleibt `In progress`.

### Open

- Wie soll die Leistung von „Baum + JSON“ verbessert werden? Vorschläge (Empfehlung zuerst):
  1. Aktiven Anker und Markierung nicht über React-State der Zeilen, sondern über eine Klasse am Element setzen (kein Neu-Rendern der Zeilen), Oberkanten einmal messen und bei `ResizeObserver` erneuern, Scroll-Ereignisse per `requestAnimationFrame` bündeln; JSON-Zeilen mit einem Textknoten je Zeile statt je Token, gefärbt per CSS-Klassen/`innerHTML` aus einem fertigen String. Umfang: `JsonLines`, `JsonSplitView`; keine Funktion entfällt.
  2. Zeilen virtualisieren (nur die sichtbaren rendern). Wirkt am stärksten, braucht aber eine Zeilenhöhe fest oder eine Bibliothek (kein neues Paket erlaubt laut Plan) und erschwert das Markieren und Kopieren über den ganzen Text.
  3. Nur beim Scrollen die Markierung nachführen, die Kopplung selbst nicht ändern (kleinster Eingriff, hilft vermutlich nicht genug).
  4. Für große Vorlagen (z. B. über 150 Felder) die Ansicht „Baum + JSON“ einschränken – streicht Funktion, nur auf ausdrücklichen Wunsch.
- Der Browser-Check mit Screenshot für den Owner steht noch aus; sobald die Leistung geklärt ist.

## 2026-12-09 — Option 1 umgesetzt, erneute Messung

### Discussed

- Der Owner wählte Option 1 und notierte als mögliche Alternative „zu der Stelle springen“ statt paralleles Scrollen (eingetragen in den Notizen von STORY-034); zuerst Option 1, dann testet der Owner.
- Umgesetzt: `JsonLines` baut die Zeilen als einen HTML-String (eine Zuweisung statt eines React-Elements je Token) und markiert über `setActive(anchor)` am Handle direkt per `data-active`, ohne neu zu rendern; `JsonSplitView` misst die Oberkanten einmal (und bei `ResizeObserver`), beantwortet Scroll-Ereignisse einmal je Bild (`requestAnimationFrame`) und setzt die Markierung links und rechts direkt an den Elementen; der Baum ist `memo`. Ein Klick verwirft noch wartende Scroll-Antworten, damit sie den Sprung nicht überschreiben. Schnittstelle von `JsonLines` geändert gegenüber dem Plan: kein `activeAnchor`/`lineRef` mehr, dafür das Handle.
- Erneute Messung im Chromium (wie zuvor, 300 Felder, Container): Scrollen mittlere Bilddauer 16,7 ms (vorher rund 200 ms), 95. Perzentil rund 17 ms, Höchstwert rund 20 ms – also 60 Bilder pro Sekunde, in beide Richtungen. Klick auf eine Karte endet mit dem angeklickten Element in beiden Spalten aktiv. Unverändert: Karten öffnen rund 0,7 s, Umschalten auf „Baum + JSON“ rund 0,6 s (19000 DOM-Knoten); das ist ein Einmalaufwand beim Öffnen, nicht beim Scrollen.
- Ein Befund der Messung: Playwrights `click` scrollt die Karte zuerst in den Sichtbereich, und das noch nicht ausgelieferte Scroll-Ereignis überschrieb den Sprung; mit einem Klick ohne vorheriges Scrollen (wie beim Benutzer) tritt es nicht auf. Die Abwehr (Frames im Klick verwerfen) steht trotzdem drin.

### Decided

- Option 1 ist umgesetzt; ob das reicht, entscheidet der Owner nach seinem Test (Springen statt paralleles Scrollen bleibt als Alternative offen).

### Open

- Test durch den Owner; danach entscheiden, ob es bei „Baum + JSON“ mit Kopplung bleibt.
- Browser-Check mit Screenshot und Abnahme der Spec; Status noch `In progress`.

## 2026-12-09 — Navigationsbaum in der Kartenansicht

### Discussed

- Der Owner wünscht den Baum aus der Navigation des Builders (Hauptformulare mit verschachtelten Unterformularen), um schneller zu den Formularen zu kommen. Das erweitert die Spec (dort nicht vorgesehen); der Owner ist der Auftraggeber, daher als Änderung der Spec übernommen.
- Umsetzung: `JsonNavigation` links neben den Karten (nur Formulare, keine Felder; gleiche Optik über `treeStyle`/`TreeRow` aus `shared`); Klick (auch ein zweiter auf dieselbe Zeile) scrollt die Karten sanft zum Formular, die Zeile ist markiert; „Entfernte anzeigen“ blendet entfernte Formulare auch im Baum aus. In „Baum + JSON“ nicht eingebaut, weil die linke Spalte dort schon der Baum mit allen Feldern ist.

### Decided

- Navigationsbaum in der Kartenansicht (Owner-Wunsch); Test-IDs `jsonNav`, `jsonNavItem(anchor)`. Spec und Doku ergänzt.

### Open

- Ob der Baum auch in „Baum + JSON“ oder mit Feldern gewünscht ist (bisher nicht).

## 2026-12-09 — Entscheidung des Owners und Abschluss

### Discussed

- Der Owner hat die Ansicht getestet und entschieden: die Kopplung bleibt, „Springen statt paralleles Scrollen“ wird nicht umgebaut.
- Abnahme der Spec geprüft: (1) Knopf im Fuß, immer aktiv, öffnet den Dialog – Integrationstest, auch Vorschau-Modus und neue Vorlage; (2) Karten als Standard, Umschalter auf „Baum + JSON“ – Komponenten- und Integrationstest; (3) angezeigtes und kopiertes JSON gleich `JSON.stringify(templateToRequest(…), null, 2)`, auch ungespeichert und mit entfernten Elementen, und gleich dem gespeicherten Body – Integrationstest; (4) Details und Rohdaten je Element auf/zu, Rohdaten kopierbar – Komponententest; (5) gekoppeltes Scrollen in beide Richtungen und Sprung per Klick – im Komponententest nur das Markieren und der Aufruf von `scrollTo`, das echte Scrollverhalten im Chromium mit einer Wegwerf-Seite (300 Felder, nicht im echten Builder) gemessen: 60 Bilder/s, Klick endet am angeklickten Element; (6) Schließen ändert Entwurf und „ungespeichert“ nicht – Integrationstest; (7) Texte de/en/fr, Unit- und Komponententests, Typprüfung und Lint grün.
- Letzter Lauf: `npm test` 2836 bestanden (16 übersprungen), `npm run lint` und `npm run build` grün.
- Einschränkung: Das Scrollverhalten wurde nicht im Builder selbst mit echter Vorlage geprüft, sondern nur mit der Wegwerf-Seite und vom Owner getestet.

### Decided

- Kopplung bleibt (Owner). Task auf `Awaiting confirmation` gesetzt; die Notiz zur Alternative „Springen“ in STORY-034 bleibt als Hintergrund stehen, ist aber nicht umzusetzen.
