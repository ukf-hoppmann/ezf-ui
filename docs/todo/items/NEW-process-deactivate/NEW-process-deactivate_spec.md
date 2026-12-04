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

- Liste: aktive Karten wie bisher, inaktive ausgegraut. Jeder Prozess ist
  durch seine `process_value_id` einzeln; die UI gibt sie dem Backend mit und
  bekommt sie von dort. Jeder Prozess steht genau einmal in der Liste (siehe
  Annahme zum Backend). Ein Knopf neben dem Sortieren blendet die inaktiven ein oder
  aus; vorgegeben ist „an“.
- Aktion je Karte: Symbol „Inaktivieren“ (aktiv) oder „Wiederherstellen“
  (inaktiv). Die Karte ist heute ein `<button>`; ein Knopf darin ist ungültig,
  die Karte wird dafür umgebaut (Klickfläche und Symbol nebeneinander).
- Inaktivieren: ohne Sicherheitsabfrage. Hat der geöffnete Prozess
  ungespeicherte Eingaben, wird vorher nachgefragt. Der geöffnete Prozess
  bleibt offen und wird nur lesbar. Wiederherstellen macht ihn wieder
  bearbeitbar; die UI übernimmt die ID aus der Antwort des Backends.
- Nur-Lesen: ein inaktiver Prozess lässt sich öffnen. Alle Feldkomponenten
  (`FieldComponentProps` in `fieldRegister.ts`) bekommen eine Eigenschaft
  (`readOnly`; true setzt das Feld auf deaktiviert), durchgereicht
  von `FormView`; auch Unterformular-Felder und ihre Einträge. `FormEditor`
  zeigt dann keine Speichern- und Verwerfen-Knöpfe, meldet keine
  ungespeicherten Änderungen, und statt „Gespeichert“ steht ein Hinweis, dass
  der Prozess inaktiv und nur lesbar ist. Aktionen, die Daten ändern oder
  speichern könnten (neuer Eintrag, Kopieren), sind im Nur-Lesen-Zustand
  ganz weg; Felder bleiben sichtbar und deaktiviert.

## Annahme zum Backend

Die UI geht davon aus, dass `getProcessListById` (template=false) je
`process_value_id` genau einen Eintrag liefert: den aktiven oder den letzten
inaktiven, mit `active`. Der Backend-Stand (`list_patient_processes.sql`
rangiert je Patient und Vorlage) weicht davon ab; das behebt das Backend-Team
außerhalb dieses Backlogs. Bis dahin können Prozesse derselben Vorlage in der
Liste fehlen.

## Offene Punkte

Keine.
