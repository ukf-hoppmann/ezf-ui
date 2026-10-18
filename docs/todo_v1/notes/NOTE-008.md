# NOTE-008
Summary: Sprint: zu klärende Punkte (7 Themen: Fragen an das Backend-Team und Patient in der URL) mit Kurzabschnitt je Punkt
Status: waiting
Topic: TOPIC-003
Review: 2026-11-14T06:42:16.221649Z
Mode: any
Created: 2026-10-15T06:21:42.68936Z
Updated: 2026-10-15T06:42:16.222383Z
Archived: false
Deleted:
Triggers:
- topic_due

# Sprint: zu klärende Punkte (Stand 2026-10-15)

## Übersicht

| Nr | Thema | Mit wem | Worum es geht |
|---|---|---|---|
| 1 | Plugin-Auswahl vom Backend (NOTE-004) | Team | Das Backend soll nach dem Login sagen, welche Programmteile ein Nutzer sieht |
| 2 | Nutzerdaten fürs Avatar-Menü (TASK-020) | Team | Name und Rechte des angemeldeten Nutzers gibt es im Backend nicht |
| 3 | Patientendaten in Zugriffslogs (NOTE-002) | Team | Dürfen PIZ und Namen in Server-Logs stehen? |
| 4 | Log-Endpunkt (STORY-009) | Team | Das neue Log-Format im Backend einplanen |
| 5 | Test-Endpunkt (STORY-010) | Du, ggf. Team | Vermutlich überflüssig, weil `/isAuthenticated` reicht |
| 6 | Log-Meldungen vor dem Login (TASK-012) | Du, ggf. Team | Sollen Fehler vor dem Login ins Backend-Log? |
| 7 | Patient in der URL (TASK-001) | Team | Soll der gewählte Patient in der Adresse stehen? |

## Punkte im Detail

### 1. Plugin-Auswahl vom Backend (NOTE-004)

Statt der Datei `plugins.json` soll das Backend der UI nach dem Login liefern, welche Plugins ein Nutzer sieht (und die Reihenfolge der Tabs und Sidebar-Einträge). Der Vorschlag steht in NOTE-004 (`GET /getUiPluginConfig`, 401 ohne Anmeldung, nicht zwischenspeichern).
Zu klären:
- Wonach das Backend auswählt: je Nutzer, Rolle, Gruppe oder Standort.
- Wo die Auswahl gepflegt wird und wer sie pflegt.
- Unbekannte Plugin-IDs im UI-Build: Überspringen mit Log-Eintrag oder Start abbrechen (heute bricht er ab).
- Endgültiger Name des Endpunkts.
- Ob `/isAuthenticated` als Verbindungstest im Backend bestehen bleibt (siehe Punkt 5).
- Danach die Spec unter EPIC-005 anlegen.

### 2. Nutzerdaten fürs Avatar-Menü (TASK-020)

Das Avatar-Menü soll den angemeldeten Nutzer zeigen. Das Backend liest Vor- und Nachname nur beim Login, einen Endpunkt mit Nutzerdaten gibt es nicht. Dafür gibt es in EPIC-005 noch kein Item.
Zu klären:
- Liefert derselbe Endpunkt wie in Punkt 1 Name und Rechte mit, oder kommt ein eigener Endpunkt?
- Danach ein Item in EPIC-005 mit Spec anlegen.

### 3. Patientendaten in Zugriffslogs (NOTE-002)

Pfad und Query einer Anfrage stehen standardmäßig im nginx-Zugriffslog. Das betrifft `?piz=` beim Laden der Seite und die Patientensuche im Backend, bei der der Filter als Base64 (keine Verschlüsselung) in der URL eines GET steht. Das Fragment (`#`) wird nie an den Server geschickt.
Zu klären:
- Dürfen Patientendaten (PIZ, Namen) in Zugriffslogs stehen?
- Wenn nein, Möglichkeiten: eigenes nginx-Log-Format mit `$uri` statt `$request` (zentral, ohne Code-Änderung), Backend-Suche per POST mit Filter im Inhalt, prüfen ob Backend (Application-Server) und Keycloak URLs loggen.

### 4. Log-Endpunkt (STORY-009)

Das neue Frontend schreibt ausführlichere Log-Einträge (Sitzungs-ID, Fehler-ID u. a.), damit der Support einen Fehler im Backend-Log samt Vorgeschichte findet. Die Spec liegt in STORY-009 und muss im Sprint eingeplant werden.
Zu klären:
- Einplanen und wer es umsetzt.
- Anfragen bis mindestens 1 MB annehmen, unbekannte Zusatzfelder mitspeichern.
- Sitzungs-ID, Fehler-ID, Level, Herkunft, Zeit und Nutzer als durchsuchbare Felder.
- Ob das Backend übergangsweise beide Formate annimmt (entscheidet das Team).
- Das Feld `data` kann Patientendaten enthalten (intern so entschieden), verknüpft mit Punkt 3.

### 5. Test-Endpunkt (STORY-010)

Die Story wollte einen leichten Endpunkt, mit dem die UI prüft, ob Backend und Anmeldung noch funktionieren. TASK-040 nutzt dafür jetzt `/isAuthenticated`, die Abhängigkeit zu STORY-010 ist entfernt. Die Story hat noch keine Spec.
Zu klären:
- STORY-010 bleibt als spätere Verbesserung, wird angepasst oder abgelehnt (deine Entscheidung).
- Mit dem Team: bleibt `/isAuthenticated` bestehen, auch wenn die UI ihn beim Start nicht mehr aufruft?

### 6. Log-Meldungen vor dem Login (TASK-012)

Vor dem Login wird nicht ins Backend geloggt, solche Meldungen (ungültige Config, Login-Fehler, Backend nicht erreichbar) stehen nur in der Konsole. Priorität „Prospective“.
Zu klären:
- Brauchen wir diese Meldungen im Backend-Log? Wenn ja, müsste das Backend Log-Meldungen ohne Token annehmen, und die Sperre `canSend` der Ausgabe wird angepasst.
- Wenn nein, kann der Task entfallen.

### 7. Patient in der URL (TASK-001)

Im alten Code ging der Patient beim Neuladen verloren, wenn er über die Tabelle gewählt wurde. Nur der Weg über `?piz=` überlebt ein Neuladen.
Zu klären:
- Soll der gewählte Patient Teil der URL sein?
- Wenn ja: wie der Core ihn liest und Plugins ihn setzen (hängt mit Punkt 3 zusammen).
- Ergebnis ist die Spec von STORY-006.
