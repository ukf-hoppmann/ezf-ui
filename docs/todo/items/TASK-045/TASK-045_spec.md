# TASK-045 — Spec: Neuanlage eines Patienten

Grundlage: Protokoll der Klärung in den Notizen dieser Task (Themen 1–5,
entschieden am 2026-10-20), Spec von STORY-006 und Spec und Notizen von
TASK-050. Vom Projektverantwortlichen freigegeben am 2026-10-21.

## Ziel

Auf der Seite `patients` legt man einen neuen Patienten an. Die Neuanlage ist
dieselbe Maske wie das Bearbeiten der Stammdaten (TASK-050), nur leer: gleiches
Formular, gleicher Platz neben der Tabelle, gleiche Steuerung. Es wird nichts
davon neu geschrieben, sondern um den Fall „neu“ erweitert.

## Entscheidungen

| Thema | Entscheidung |
|---|---|
| Ort | Rechts neben der Tabelle, am Platz des Bearbeiten-Formulars; Überschrift „Neuer Patient“ |
| URL | Ansichts-Parameter `edit` mit dem Wert `new` (`?edit=new`); `?edit=1` bleibt das Bearbeiten, beide schließen sich aus; andere Werte gelten als geschlossen |
| Aktueller Patient | Bleibt während der Neuanlage gewählt (`piz` bleibt in der URL); der neue Patient wird erst nach dem Speichern der aktuelle |
| Regeln | Dieselben wie beim Bearbeiten; das Geschlecht startet leer; keine Vorbelegung |
| `id` | Der Browser erzeugt sie mit `uuid` (`v4`), wie im Altcode; einmal beim Öffnen der Neuanlage, nicht bei jedem Speichern |
| Vorhandene PIZ | Nur das Backend prüft (Neuanlage und Bearbeiten); seine Meldung erscheint im Fehler-Dialog, das Formular behält die Eingaben |
| Nach dem Speichern | Formular schließt, Navigation mit der neuen PIZ, Tabelle lädt neu |
| Abbrechen | Schließt, der bisherige Patient bleibt; Rückfrage bei Eingaben; Browser warnt beim Neuladen oder Schließen |
| Zeilenklick bei offener Neuanlage | Wählt den Patienten, die Neuanlage bleibt mit den Eingaben offen, keine Rückfrage |
| Stift einer Zeile bei offener Neuanlage | Öffnet deren Stammdaten statt der Neuanlage, Rückfrage bei Eingaben |
| Knopf | „Neuer Patient“ ganz links in der Kopfzeile der Seite `patients`, umrandet, mit Personen-Symbol; bei laufender Bearbeitung Wechsel zur leeren Neuanlage, Rückfrage bei Änderungen |
| Andere Plugins | Zurückgestellt: keine Aktion in `usePatientActions()`, bis ein Plugin sie braucht |
| Vorbelegung über URL | Entfällt (siehe Spec von STORY-006, STORY-011) |

## Umsetzung

Was wiederverwendet und erweitert wird:

- `PatientForm`: unverändert, Start mit `emptyPatientFormValues`.
- `useCoreDataEditing`: kennt neben „zu“ und „Bearbeiten“ den Zustand „Neu“
  (`edit=new`). Die Rückfragen und die Warnung beim Neuladen gelten für beide.
  Ein Zeilenklick bei offener Neuanlage verwirft nichts und fragt deshalb nicht.
  Eine Aktion zum Öffnen der Neuanlage kommt hinzu (für den Knopf).
- `PatientsPage`: zeigt im Zustand „Neu“ am selben Platz die Neuanlage statt
  der Stammdaten; die Kopfzeile bekommt den Knopf.
- `CoreDataPanel` bzw. ein Geschwister-Baustein: Neuanlage braucht keinen
  aktuellen Patienten (`RequirePatient` entfällt dort); das Formular startet
  leer, der Titel ist „Neuer Patient“, die `id` wird einmal pro geöffneter
  Neuanlage erzeugt und bleibt über fehlgeschlagene Versuche gleich.
- `api.ts`: `persistPatient` sendet `is_new` je nach Fall. Bei einem neuen
  Patienten wird die Liste neu geladen (Tag `PatientList`); der neue Patient
  wird nach der Navigation über seine PIZ geladen. Ob dafür eine eigene
  Mutation oder ein Parameter sinnvoller ist, legt der Plan fest.
- `testIds.ts`: Test-ids für Knopf und Neuanlage (Regel 7).
- Texte in `de`, `en`, `fr`: Knopf, Überschrift, Fehler.
- `package.json`: neue Abhängigkeit `uuid` (`dependencies`, ^14, bringt eigene
  Typen mit); nach Regel 9 am 2026-10-20 freigegeben.

Nicht verändert: die Tabelle in `src/shared`, der Core, andere Plugins.

## Offen und Risiken

- Das Backend ist nicht gegen `persistPatient` mit `is_new: true` und einer
  vom Browser erzeugten `id` aus der neuen UI geprüft (im Altcode funktioniert
  es). Der Test gegen das echte Backend steht aus; er gehört zum Selenium-Teil
  in TASK-053.
- Das Backend lehnt eine vergebene PIZ ab (Angabe des Projektverantwortlichen);
  die Form der Meldung ist dieselbe wie beim Bearbeiten.

## Nachweis

Die Abschlusskriterien von TASK-045; Vitest für Steuerung, Seite und Speichern
(Neuanlage öffnen, speichern, abbrechen, Rückfragen, Klicks in der Tabelle),
Selenium mit TASK-053.
