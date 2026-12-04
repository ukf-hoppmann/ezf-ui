# NEW-process-deactivate — Spec: Prozesse inaktivieren und wiederherstellen

## Umfang

Nur die Seite „Prozesse“ des Plugins `process-manager` (Prozessliste und
Formularansicht eines gespeicherten Prozesses). Nicht im Umfang: Vorlagen und
der Builder, Unterformular-Einträge (sie haben keinen eigenen Schalter),
Rechteprüfung (es gibt nur die allgemeine Anmeldung).

## Backend (Stand `Development`, Plugin ProcessTracker)

- `POST /setProcessValueActiveState`, Body `{ "process_value_id": "<uuid>", "active": true|false }`,
  beide Felder Pflicht. Antwort `200` mit `{ process_value_id, active }`; ungültiger Body 400.
- Inaktivieren: betrifft genau die Zeile mit dieser ID (`active = 0`). Ist sie
  schon inaktiv, passiert nichts (gleiche Antwort). Formulare und Feldwerte bleiben unverändert.
- Aktivieren: ist die Zeile schon aktiv, passiert nichts. Sonst aktiviert das
  Backend die **neueste inaktive Zeile desselben Patienten und derselben
  Vorlage**; das ist nicht zwingend die übergebene ID. Die Antwort nennt die
  tatsächlich aktivierte ID, und die UI übernimmt sie.
- Es gibt keine Prüfung auf eine bereits aktive Version. Unbekannte ID und
  „nichts zum Reaktivieren“ sind Fehler (SQL 51301/51302; die Abbildung auf
  HTTP-Codes ist am Swagger zu prüfen).
- `getProcessListById` (`template=false`) liefert pro Patient und Vorlage
  **eine** Zeile: eine aktive hat Vorrang, nur ohne aktive kommt die neueste
  inaktive mit `active: false`. Das Feld `active` gibt es also schon; der
  Typ `Process` im Client kennt es noch nicht.
- `getTreeByProcessValueId` liefert `active` des Prozesses und filtert nicht
  nach dem Zustand des Prozesswerts (am Swagger mit einem inaktiven Prozess zu prüfen).

## Verhalten in der UI

- Liste: aktive Karten wie bisher, inaktive ausgegraut. Ein Knopf neben dem
  Sortieren blendet die inaktiven ein oder aus.
- Aktion je Karte: Symbol „Inaktivieren“ (aktiv) oder „Wiederherstellen“
  (inaktiv). Die Karte ist heute ein `<button>`; ein Knopf darin ist ungültig,
  die Karte wird dafür umgebaut (Klickfläche und Symbol nebeneinander).
- Nur-Lesen: ein inaktiver Prozess lässt sich öffnen. Alle Feldkomponenten
  (`FieldComponentProps` in `fieldRegister.ts`) bekommen eine Eigenschaft für
  deaktiviert/nur lesen, durchgereicht von `FormView`. `FormEditor` zeigt
  dann keinen Speichern-Knopf und meldet keine ungespeicherten Änderungen.
  Aktionen, die Daten ändern (neuer Eintrag, Kopieren), entfallen.

## Offene Punkte

Siehe Notizen, Abschnitt „Open“.
