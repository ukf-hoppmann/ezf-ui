# MEMO-008
Uid: ff7cbc72-4c38-4781-94f5-fef95e1263aa
Summary: Sprint: zu klärende Punkte (6 Themen: Plugin-Auswahl vom Backend, Logs, Gerippe-Endpunkt, Repo-Aufteilung) mit Kurzabschnitt je Punkt
Status: snoozed
Topic: TOPIC-003
Review: 2026-11-21T14:00:58.630283Z
Mode: any
Created: 2026-10-15T06:21:42.68936Z
Updated: 2026-11-23T12:37:40.553911Z
Archived: false
Deleted: 2026-11-23T12:37:40.553911Z

# Sprint: zu klärende Punkte (Stand 2026-10-22)

## Übersicht

| Nr | Thema | Mit wem | Worum es geht |
|---|---|---|---|
| 1 | Plugin-Auswahl vom Backend (MEMO-004) | Team | Das Backend soll nach dem Login sagen, welche Programmteile ein Nutzer sieht – in der heutigen Form von `plugins.json` |
| 2 | Patientendaten in Zugriffslogs (MEMO-002) | Team | Dürfen PIZ und Namen in Server-Logs stehen? |
| 3 | Log-Endpunkt (STORY-009) | Team | Das neue Log-Format im Backend einplanen |
| 4 | Umlaute und Sonderzeichen im Tabellenfilter (TASK-044) | Team | Dekodiert das Backend den Base64-Filter als UTF-8? |
| 5 | Gerippe eines Prozesses (EPIC-002) | Team | Ein Endpunkt, der den ganzen Formularbaum eines Prozesses nur mit Labels und IDs liefert |
| 6 | Repos aufteilen: Haupt-Repo mit Modul-Repos | Team | Backend und ezf-ui je als Haupt-Repo, jedes Plugin als eigenes Repo darin |

## Punkte im Detail

### 1. Plugin-Auswahl vom Backend (MEMO-004)

Statt der Datei `plugins.json` soll das Backend der UI nach dem Login liefern, welche Plugins ein Nutzer sieht (und die Reihenfolge der Tabs und Sidebar-Einträge). Der Vorschlag steht in MEMO-004 (`GET /getUiPluginConfig`, 401 ohne Anmeldung, nicht zwischenspeichern).

Die Antwort hätte dieselbe Form wie die heutige `plugins.json` (Schema `src/core/config/pluginSelection.schema.json`, beschrieben in `docs/techdocs/configuration.md`):

```json
{
  "plugins": {
    "layout-header-sidebar": { "enabled": true },
    "patient": { "enabled": true, "features": { "suche": true } },
    "example": { "enabled": false }
  },
  "navigation": {
    "start": "example/overview",
    "core.main": ["patient/liste", "example/overview"],
    "example.hub": ["example/eins", "patient/details"]
  }
}
```

- `plugins` (Pflicht): je Plugin-ID (kebab-case, gleich dem Ordnernamen) ein Objekt mit `enabled` (Pflicht) und optional `features` (Feature-ID → an/aus). Nicht genannte Plugins sind aus. Auch die Layouts sind Plugins (`layout-plain`, `layout-header`, `layout-sidebar`, `layout-header-sidebar`).
- `navigation` (optional): `start` = Ansicht hinter `/` (`<Besitzer>/<Name>`, Sidebar-Eintrag `<Host-ID>/<Host-Name>/<Besitzer>/<Name>`); `core.main` = Reihenfolge der Tabs; `<Besitzer>.<Name>` = Reihenfolge der Einträge einer Sidebar. Nicht genannte Einträge folgen nach fester Regel.
- Weitere Felder sind auf keiner Ebene erlaubt; Plugin-Settings (`settings`) gibt es noch nicht.

Zu klären:
- Wonach das Backend auswählt: je Nutzer, Rolle, Gruppe oder Standort – für `plugins`, `features` und `navigation` gleich oder getrennt?
- Wo die Auswahl gepflegt wird und wer sie pflegt.
- Unbekannte Plugin-IDs im UI-Build: Überspringen mit Log-Eintrag oder Start abbrechen (heute bricht er ab, `config-unknown-plugin`).
- Endgültiger Name des Endpunkts.
- Ob `/isAuthenticated` als Verbindungstest im Backend bestehen bleibt (die UI nutzt ihn dafür seit TASK-040).
- Danach die Spec unter EPIC-005 anlegen.

### 2. Patientendaten in Zugriffslogs (MEMO-002)

Pfad und Query einer Anfrage stehen standardmäßig im nginx-Zugriffslog. Das betrifft `?piz=` beim Laden der Seite und die Patientensuche im Backend, bei der der Filter als Base64 (keine Verschlüsselung) in der URL eines GET steht. Das Fragment (`#`) wird nie an den Server geschickt.
Zu klären:
- Dürfen Patientendaten (PIZ, Namen) in Zugriffslogs stehen?
- Wenn nein, Möglichkeiten: eigenes nginx-Log-Format mit `$uri` statt `$request` (zentral, ohne Code-Änderung), Backend-Suche per POST mit Filter im Inhalt, prüfen ob Backend (Application-Server) und Keycloak URLs loggen.

### 3. Log-Endpunkt (STORY-009)

Das neue Frontend schreibt ausführlichere Log-Einträge (Sitzungs-ID, Fehler-ID u. a.), damit der Support einen Fehler im Backend-Log samt Vorgeschichte findet. Die Spec liegt in STORY-009 und muss im Sprint eingeplant werden.
Zu klären:
- Einplanen und wer es umsetzt.
- Anfragen bis mindestens 1 MB annehmen, unbekannte Zusatzfelder mitspeichern.
- Sitzungs-ID, Fehler-ID, Level, Herkunft, Zeit und Nutzer als durchsuchbare Felder.
- Ob das Backend übergangsweise beide Formate annimmt (entscheidet das Team).
- Das Feld `data` kann Patientendaten enthalten (intern so entschieden), verknüpft mit Punkt 2.

### 4. Umlaute und Sonderzeichen im Tabellenfilter (TASK-044)

Die alte UI baut den Filter der Tabelle mit `window.btoa(JSON.stringify(...))`. `btoa` wirft bei Zeichen außerhalb von Latin-1 einen Fehler (z. B. „Łukasz“). Die neue gemeinsame Tabelle kodiert stattdessen den JSON-Text als UTF-8 und bildet daraus Base64; für reines ASCII ist das Ergebnis gleich.
Zu klären:
- Dekodiert das Backend den Base64-Filter als UTF-8? Bis zur Antwort gilt UTF-8 als Annahme.
- Bei Nein: welche Kodierung erwartet es (und wie gehen heutige Namen mit Umlauten durch)?

### 5. Gerippe eines Prozesses (EPIC-002)

Der neue Viewer des ProcessManagers navigiert über einen Baum statt über Stepper und Breadcrumbs. Beim Wählen eines Prozesses kommt das ganze Gerippe: Prozess, Formulare, Unterformular-Felder und deren Einträge, beliebig tief, nur mit Labels und IDs, ohne Feldwerte. Die Daten eines Knotens werden erst beim Anklicken geladen. Für einen neuen Prozess kommt das Gerippe aus der Vorlage (Formulare ohne `form_value_id`).
Das Team baut den Endpunkt ein, das dauert noch. Bis dahin baut sich das Frontend das Gerippe in einer Funktion selbst aus den bestehenden Endpunkten zusammen (Prozess, Formulare, Unterformulare); später wird nur diese Funktion durch den Aufruf des Endpunkts ersetzt.
Zu klären:
- Die Form des Baums: Das Frontend legt sie in seiner Zwischenlösung fest (Typ `ProcessTree`) und gibt sie dem Team als Vorlage.
- Ob derselbe Endpunkt Vorlage und Patientenprozess liefert (wie heute `template=true/false`).
- Ob inaktive Formulare und Felder fehlen oder markiert mitkommen.
- Reihenfolge der Einträge eines Unterformular-Felds (heute nach `created_at`).
- Beschriftung der Einträge: Alle Einträge eines Unterformular-Felds haben dasselbe Formular-Label, im Baum sähe man dreimal „Vorerkrankung“. Kann das Backend je Eintrag ein fertiges Label im Gerippe liefern? Ohne die Option `child_formvalue_label` „Label : Datum“ (z. B. „Vorerkrankungen : 2026-10-12 14:03“), mit der Option zusammengesetzt aus den gewählten Feldern des Eintrags (z. B. „Demenz in Jugend“). Dann zeigt das Frontend nur dieses Label und muss keine Einträge nachladen. Bis dahin zeigt das Frontend immer „Label : Datum“.

### 6. Repos aufteilen: Haupt-Repo mit Modul-Repos

Idee: Backend und ezf-ui werden je ein Haupt-Repo, in dem jedes Plugin (bzw. Backend-Modul) ein eigenes Git-Repo ist. Git nennt das „Submodule“ (`git submodule`): Das Haupt-Repo merkt sich je Unter-Repo einen bestimmten Commit. Alternative mit demselben Ziel: `git subtree` (Plugin-Code liegt mit im Haupt-Repo, wird aber mit einem eigenen Repo abgeglichen) oder Plugins als eigene npm-Pakete.
Zu klären:
- Was das Ziel ist: getrennte Rechte je Plugin, eigene Versionen und Releases, Wiederverwendung in anderen Projekten, kleinere Repos?
- Submodule, Subtree oder Pakete – und ob Backend und UI dasselbe Verfahren nutzen.
- Gehören Backend-Modul und UI-Plugin eines Fachgebiets zusammen in ein Repo oder getrennt?
- Was im Haupt-Repo bleibt (Core, Layouts, Build, `plugins.json`-Vorlage) und wie Build, Tests und CI über die Repos laufen.
- Auswirkungen auf Branch-Modell und Versionierung (heute ein Repo, ein Versionsstand).
