# STORY-016 — Eingabemuster für Felder ohne sichtbare Regex

Stand: 2026-11-05. Entscheidungen: Notizen von `TASK-081` (Thema 4.3) und
dieser Story.
Baut auf `STORY-017` auf (Eigenschaftsbereich, Spec dort
Abschnitt 8).

## 0. Stand: zurückgestellt (2026-11-05)

Das Backend speichert keine Regex: Laut ERD haben weder `fields` noch
`form_fields` eine Spalte für `field_regex_restriction` oder
`field_regex_validation` (auch nicht für `restriction_dateField_min_date`).
Im Altcode wurden sie nur im Frontend gesetzt (`PatientCoreToForm.ts`,
Stammdaten-Formular). Der Owner klärt im Team, ob die Story umgesetzt wird.

Wiederaufnahme, falls ja:

1. Speicherort im Backend festlegen (Vorschlag: zwei Text-Spalten in
   `fields`; Alternativen in den Notizen).
2. Die offenen Themen 1, 3 und 4 der Notizen entscheiden (je mit Vorschlag).
3. Diese Spec und, bei Thema 1, Ziel und Abschlusskriterien der Story
   anpassen; dann `TASK-087` planen.

## 0a. Stand 2026-12-14

Zusatzinfos eines Felds (Datumsgrenzen, Regex) werden als Feld-Optionen
gespeichert, nicht als eigene Attribute. Das Backend (Repo `EZF-Backend`,
Branch `Development`, noch nicht in `main`) speichert Zusatzwerte jetzt in
`field_option_attributes`:

- Eine Feld-Option (`field_options[]`) hat zusätzlich
  `attributes: [{ id?, active?, attribute }]`. `attribute` ist ein Text mit
  höchstens 256 Zeichen; `active` ist standardmäßig `true`; `id` wird bei
  Fehlen erzeugt. Nur Objekte, keine String-Arrays.
- Fehlt `attributes` oder ist es `null`, bleiben gespeicherte Attribute
  unverändert; `[]` löscht sie; ein gefülltes Array ersetzt die Menge.
- Laden: `GET getTreeByProcessId?pid=…` (Vorlage, vom Builder genutzt),
  ebenso Formular-Reads und Export. Speichern: `POST persistProcessTemplate`
  (Body: Liste mit der einen Vorlage). Ohne Attributzeilen fehlt `attributes`.
- Die Attribute hängen an der gemeinsamen Optionsdefinition
  (`field_options`, Name global eindeutig), nicht an Feld oder Formularfeld.
  Ein Wert gälte also für alle Felder mit dieser Option.
- Das alte `value: { active, inactive }` bleibt nur für
  `child_formvalue_label` (Listen von Feld-IDs); für andere Optionen wertet das
  Backend nur das Aktiv-Flag aus.

Ein Wert je Feld ist damit nicht speicherbar (anders als bei `enum_options`,
die eine Spalte `field_id` haben). Entscheidung (Owner, 2026-12-14): Die
Regex-Muster werden als global gespeicherte Feld-Optionen umgesetzt. Ein
benanntes Muster ist eine Option, die Regex steht in ihrem Attribut
(nicht kleingeschrieben, bis 256 Zeichen); ein Feld nutzt das Muster, indem
es die Option bekommt.

Offen (Notizen, Themen 10–13): Quelle der Musterliste (kein Backend-Endpunkt
für alle Optionen), Kodierung von Sperre und Prüfung, Schutz der globalen
Attribute beim Speichern, Zukunft der Datumsgrenzen in `TASK-121`. Das
Höchstdatum bleibt im Builder gesperrt. Datenmodell:
`TASK-121_datenmodell.md`.

## 1. Ziel

Der Nutzer legt Eingabemuster fest, ohne eine Regex zu sehen oder zu
schreiben. Die Teile sind lose gekoppelt, damit der Owner sie ausprobieren und
einzeln verwerfen kann.

## 2. Grundlagen

- Die Daten halten das Muster als Text; die Engine des ProcessManagers baut
  den `RegExp`.
- Zwei Arten, wie im Altcode und im ProcessManager umgesetzt; ein Feld kann
  beide haben:
  - Sperre (`field_regex_restriction`, hart): jede Eingabe wird sofort gegen
    das Muster geprüft und bei Verstoß nicht angenommen (`replaceFieldValue`).
    Taugt nur für Muster, die auch angefangene Eingaben erlauben
    (`^\d*$`, nicht `^\d{8}$`).
  - Prüfung (`field_regex_validation`, weich): ein gefüllter Wert, der nicht
    passt, macht das Feld rot, sobald es berührt wurde, und das Speichern
    wird verweigert (`validateForm`, `useFormSave`).
  - Beispiel PIZ (Altcode): Sperre `^\d*$` (keine Buchstaben), Prüfung
    `^\d{8}$` (genau 8 Ziffern).
- Feldtypen: zunächst nur `str`. Die Komponente bekommt Feld bzw. Muster,
  nicht den Feldtyp, damit sie später an andere Typen gehängt werden kann.
- Die Teile hängen über eine schmale Schnittstelle am Eigenschaftsbereich
  (z. B. ein eigener Abschnitt der Box) und lassen sich einzeln entfernen.
- Der Builder liest und sendet beide Attribute schon unverändert mit
  (`wire.ts`), die Vorschau übernimmt sie (`previewForm.ts`); gespeichert
  werden sie vom Backend nicht (Abschnitt 0).

## 3. Teile

| Task | Inhalt |
|---|---|
| `TASK-121` | Zentraler Mechanismus für Feld-Optionen mit Wert, umgesetzt an Unter- und Obergrenze von Datumsfeldern |
| `TASK-087` | Liste benannter Muster in den Einstellungen des Builders (vom Betreiber gepflegt, gegen das Schema geprüft); Auswahl je Feld per Name; vorhandene Muster werden erkannt, unbekannte gekennzeichnet |
| `TASK-088` | Beispielwerte gegen das gewählte Muster prüfen, sofort „passt“ / „passt nicht“ |
| `TASK-089` (optional) | erlaubte Zeichen, Länge von/bis, fester Anfang ergeben die Regex |
| `TASK-090` (optional) | Regex direkt eintragen, Syntaxprüfung, Testfeld |
