# TASK-081 — Spec: ProcessBuilder (Stand der Besprechung)

Stand: 2026-11-03. Gesichert sind die Themen 1 und 2 (inklusive 2.3). Die Themen 3 bis 10 sind noch nicht besprochen und hier nur als offen geführt. Dies ist die Grundlage für die spätere Story „Vorlage anlegen und speichern“; Stories und Tasks werden erst nach der Besprechung geschnitten und vom Owner freigegeben.

## 1. Anbindung ans System (Thema 1)

- Plugin `process-builder` mit eigenem Haupt-Tab „Builder“ und eigener Sidebar mit Slot `process-builder.<name>`. Kein Slot im ProcessManager.
- Manifest: `requires: ["process-manager"]`; vorerst keine Features. Ist der ProcessManager inaktiv, ist auch der Builder inaktiv.
- Der Builder nutzt Formular-Engine, Typen und Vorlagenliste nur über die öffentliche API des ProcessManagers.
- Zugriff: allein über die Config. Wo der Builder eingeschaltet ist, darf er genutzt werden, sonst ist er nicht sichtbar. Keine Rollen.
- Offen: Name des Tabs und der Sidebar-Einträge (mit den Editor-Themen).

## 2. Vorlagenmodell und Backend-Vertrag (Thema 2)

### Umfang

- Der Builder erstellt neue Vorlagen und öffnet und bearbeitet bestehende.
- Änderungen an bereits benutzten Vorlagen wie in `src_old`: umbenennen, umsortieren, Entfernen = Deaktivieren (`active: false`, nie löschen), Neues hinzufügen. Der Feldtyp ist nach dem Anlegen fest. Kein Warnhinweis, keine Einschränkung.

### Namensbildung

- `form_name` und `field_name` sind Pfade aus Prozessname und Labels, verbunden mit einem Trenner (Aufbau `Prozess<T>Formular<T>…`). Tiefe: Hauptformular 2 Teile, Feld 3, Unterformular 4, Feld darin 5 usw.
- Namen werden bei jedem Speichern aus den aktuellen Labels neu gebildet. Das Backend ordnet über IDs zu; Namen sind im Projekt eindeutige Pfade.
- Trenner: einstellbar in `plugins.process-builder.settings` (Standard `|$|`). Er ist geschützt:
  - Bei der Eingabe von Prozessname und Labels wird er gesperrt.
  - Beim Speichern wird er zusätzlich geprüft (fängt bestehende Vorlagen ab).
  - Ein Wechsel des Trenners ändert beim nächsten Speichern die Namen aller Elemente der Vorlage.
- Beim Speichern prüft die UI: alle Namen eindeutig, keine leeren Labels (kein „unnamed“ wie im Altcode). Verstöße werden markiert und als Fehler gezeigt. Das Backend prüft zusätzlich.
- Unterformulare: Im Builder heißt ein Unterformular wie sein Subformular-Feld (z. B. „Formular › Feld“) und hat kein eigenes Label-Feld. Beim Speichern gilt `form_label` = Namensteil = `<Feld-Label>_child_form`.
- Die Namensbildung ist eine reine, getestete Funktion. Ein Test prüft für eine verschachtelte Beispielvorlage, dass alle Namen eindeutig sind.

### Laden und Speichern

- Laden einer Vorlage über `getProcessById` mit `template=true&includeInactives=true`; Formulare und Unterformulare werden einzeln nachgeladen.
- Speichern der ganzen Vorlage per `POST persistProcessTemplate` (Liste mit einem Prozess). IDs neuer Elemente vergibt das Frontend.
- Rückmeldung wie im ProcessManager: Erfolg als kurzer Banner, Ablehnung des Backends als Dialog (Regel 10). Eine Antwort mit Inhalt ist ein Fehler. Danach lädt die Vorlagenliste des ProcessManagers neu (Erweiterung seiner öffentlichen API).
- Kein `any`, kein `console.log` im Speicherpfad.

## Noch offen

- Thema 3: Arbeitszustand und URL, Schutz vor Datenverlust (nächstes Thema).
- Themen 4 bis 8: Editor, Auswahlpanel/Drag & Drop (`@dnd-kit` braucht Freigabe des Owners), Unterformulare, Vorschau, entfernte Elemente.
- Thema 9 ist durch 2.1 in die erste Story aufgegangen.
- Thema 10: Altlasten aus `src_old` laufen mit den Themen 2 bis 5 mit.
- Welche Zeichenkette als Trenner gut passt (Standard vorerst `|$|`).
