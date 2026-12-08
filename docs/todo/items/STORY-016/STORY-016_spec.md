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

## 0a. Stand 2026-12-08

Zusatzinfos eines Felds (Datumsgrenzen, Regex) werden als Feld-Optionen mit
Wert (`value: { active, inactive }`) gespeichert, nicht als eigene Attribute.
Das Backend speichert solche Werte erst mit `field_option_attributes`
(geplant). Bis dahin ist das Höchstdatum im Builder gesperrt. Erster Schritt
danach: `NEW-feldoption-werte` (zentrale Funktionen, Datumsgrenzen
`min_fieldvalue`/`max_fieldvalue`). Die Namen der Regex-Optionen werden in
`TASK-087` geklärt; die Attribute `field_regex_*` entfallen dann.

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
| `NEW-feldoption-werte` | Zentraler Mechanismus für Feld-Optionen mit Wert, umgesetzt an Unter- und Obergrenze von Datumsfeldern |
| `TASK-087` | Liste benannter Muster in den Einstellungen des Builders (vom Betreiber gepflegt, gegen das Schema geprüft); Auswahl je Feld per Name; vorhandene Muster werden erkannt, unbekannte gekennzeichnet |
| `TASK-088` | Beispielwerte gegen das gewählte Muster prüfen, sofort „passt“ / „passt nicht“ |
| `TASK-089` (optional) | erlaubte Zeichen, Länge von/bis, fester Anfang ergeben die Regex |
| `TASK-090` (optional) | Regex direkt eintragen, Syntaxprüfung, Testfeld |
