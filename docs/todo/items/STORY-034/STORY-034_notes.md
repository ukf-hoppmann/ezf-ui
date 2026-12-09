# STORY-034 — Builder: Vorlage als JSON in einem Popup anzeigen

## State

- Goal/Status: 2026-12-09 Abgeschlossen: vom Owner bestätigt, archiviert.
- Next step: 2026-12-09 Keiner; Selenium-Test der Ansicht läuft als Task unter STORY-012.
- Open:
  - Keine (2026-12-09)
- Decided:
  - Aufteilung: Core-Erweiterung des Dialogs (TASK-143) vor der Ansicht im Builder (TASK-144) (2026-12-09)
  - Entscheidungen zum Dialog stehen in TASK-143, zur Ansicht in TASK-144 (2026-12-09)
  - Leistung von „Baum + JSON“: Option 1 umgesetzt, Kopplung bleibt; „Springen statt paralleles Scrollen“ wird nicht umgesetzt (Owner) (2026-12-09)
  - Nachbesserungen der JSON-Ansicht als eigener Task, Details bleiben, Vorschläge 1–4 hinein, Release 2.1.0 danach (Owner) (2026-12-09)
- References: Spec STORY-034_spec.md; Notizen und Specs von TASK-143, TASK-144 und TASK-145; EPIC-003

State confirmed after entry 2026-12-09 — Story bestätigt (cefb84d751ff)

## 2026-12-09 — Grundsätze und Darstellung

### Discussed

- Welches JSON: die interne Bearbeitungsform (Namen leer, entfernte Elemente mit `active: false`) oder das Speicherformat (Namen gebaut, aktive Elemente durchnummeriert, `field_value: null`, in eine Liste verpackt). Empfehlung: Speicherformat, weil die Anzeige dann dem entspricht, was gespeichert würde.
- Popup: Das Core-Modal `confirmWithBody` erlaubt einen frei gestalteten Inhalt bis Breite `xl`; für eine reine Ansicht wäre nur „Schließen“ nötig, das ist bei der Umsetzung zu prüfen.
- Knopf: immer sichtbar oder nur für Entwickler. Empfehlung: immer, weil er nichts verändert.
- Anschaulicher als reines JSON: Baumansicht mit Umschalter zum Rohtext, Kopieren immer sichtbar, Zähler als Zugabe; kleinere Alternative wäre nur JSON mit Syntax-Farben.
- Der Owner schlug zwei Formen vor: (A) Felder als Karten in einem Baum neben den Rohdaten, Scrollen in der einen Ansicht scrollt die andere mit; (B) Formulare und Felder als abgesetzte Karten mit den nötigsten Angaben, Details und Rohdaten je Bereich aufklappbar.

### Decided

- Speicherformat wird angezeigt (Owner).
- Knopf immer sichtbar, nur Anzeige, Rohtext kopierbar (Owner).
- Popup ist das Core-Modal (Owner).
- Baumansicht gefällt; Mockup für A und B wird erstellt (Owner).

### Open

- Wahl zwischen A und B nach dem Mockup.

## 2026-12-09 — Variante und Umfang

### Discussed

- Mockup mit Variante A (Baum und Rohdaten nebeneinander, gekoppeltes Scrollen) und B (Karten mit aufklappbaren Details und Rohdaten je Bereich) gezeigt; Kombination als dritte Möglichkeit vorgeschlagen.
- Der Owner fragte, ob nur UI betroffen ist und außer dem Knopf nichts in die bestehende Struktur eingreift. Antwort: Im Builder ja – neue Komponente, Knopf in `EditorFooter`, Aufruf in der Bearbeitungsseite, Texte und Test-IDs; die Speicherlogik wird nur gelesen.
- Einschränkung: `confirmWithBody` zeigt immer „Abbrechen“ und „Bestätigen“ und gibt dem Inhalt keine feste Höhe. Möglichkeiten: (1) kleine Core-Erweiterung, ein Dialog mit Inhalt und nur „Schließen“ (sauber, berührt aber Core und dessen Schnittstellendoku); (2) `confirmWithBody` mit umbenannten Knöpfen weiterverwenden (kein Core-Eingriff, aber ein sinnloser zweiter Knopf); (3) eigener MUI-Dialog im Plugin (umgeht den Core-Mechanismus, widerspricht der Entscheidung „Core-Modal“). Empfehlung: (1).

### Decided

- Kombination aus A und B (Owner).
- Nur UI, eigene Komponente, die der Knopf über das Modal öffnet (Annahme des Owners, durch Prüfung des Codes bestätigt; Ausnahme Dialog, siehe Open).

### Open

- Wahl zwischen (1), (2) und (3) für den Dialog.

## 2026-12-09 — Erweiterung des Core-Modals

### Discussed

- Owner wählt Weg 1 und schlägt vor: kein neuer Dialog, sondern konfigurierbare Knöpfe und Größe am bestehenden Dialog; ohne Konfiguration das heutige Verhalten; mehrere Knöpfe mit eigener Funktion möglich.
- Prüfung: Die Architektur sieht das vor (`core.md`, Dialoge: „if that does not fit, `modals` is extended“). Betroffen sind nur `confirm` und `confirmWithBody` (`ConfirmModal`); `alert` bleibt.
- Entwurf: `actions` als Liste; je Knopf Text, Aussehen (`text`/`outlined`/`contained`), Seite (links/rechts), ob er schließt, mit welchem Ergebnis (`confirmed`), und ein optionaler Handler, der die aktuellen Daten des Inhalts bekommt (z. B. Kopieren ohne Schließen). Das Ergebnis nennt zusätzlich, welcher Knopf geschlossen hat. `height` (`auto`/`full`) neben `maxWidth`. Escape und Klick daneben schließen weiter nicht.
- Umfang geschätzt: Typen, `ConfirmModal`, `createModals` je wenige Zeilen; neue Unit-Tests; Schnittstellendoku `modals.md`, `interfaces.md`; Demo-Seite optional. Bestehende Aufrufer (5) bleiben unverändert.

### Open

- Bestätigung des Entwurfs; Aufteilung in Task Core-Erweiterung und Task Ansicht.

## 2026-12-09 — Aufteilung in Tasks

### Discussed

- Der Owner bestätigte den Entwurf der Core-Erweiterung und die Aufteilung in zwei Tasks.

### Decided

- Zwei Pflicht-Tasks angelegt: TASK-143 (Core-Dialog) und TASK-144 (Ansicht, abhängig vom ersten). Die Entscheidungen der früheren Einträge sind in die Notizen der Tasks übertragen; die Specs stehen dort.

## 2026-12-09 — Leistung von „Baum + JSON“: Umsetzung und Alternative

### Discussed

- Bei TASK-144 ruckelte das gekoppelte Scrollen mit 300 Feldern (rund 5 Bilder pro Sekunde, Messwerte in den Notizen von TASK-144). Vier Optionen standen zur Wahl; der Owner wählte Option 1 (Markierung und Oberkanten ohne React-State der Zeilen, Scroll-Ereignisse gebündelt, schlankere JSON-Zeilen).
- Der Owner nannte eine mögliche Neuausrichtung der Ansicht: statt paralleles Scrollen zweier Spalten „zu der Stelle springen“. Es scrollt dann immer nur eine Ansicht (die Kartenansicht), und man springt von dort zur passenden Stelle im JSON (und zurück). Vorteil: keine Kopplung, keine Sperre gegen Hin-und-her, kein Messen bei jedem Scroll-Ereignis; Nachteil: das Mitlaufen beim Scrollen entfällt.

### Decided

- Zuerst Option 1 umsetzen (Owner); danach testet der Owner die Ansicht, und es wird gemeinsam entschieden, ob es dabei bleibt oder ob die Ansicht auf „Springen statt paralleles Scrollen“ umgebaut wird.

### Open

- Ob „Baum + JSON“ nach Option 1 ausreicht oder auf Springen umgebaut wird (Entscheidung nach dem Test des Owners).

## 2026-12-09 — Entscheidung zur Kopplung

### Decided

- Der Owner behält die Kopplung von „Baum + JSON“; die Alternative „Springen statt paralleles Scrollen“ wird nicht umgesetzt. TASK-144 steht auf `Awaiting confirmation`.

## 2026-12-09 — Tasks bestätigt, Story zur Bestätigung

### Decided

- Der Owner hat TASK-143 und TASK-144 bestätigt (`Completed`, archiviert). Die Abschlusskriterien der Story sind erfüllt (Knopf öffnet den Dialog mit der Vorlage als JSON, Schließen ändert nichts, Texte de/en/fr, Tests und Doku aktuell); die Story steht auf `Awaiting confirmation`.

## 2026-12-09 — Nachbesserungen nach der Bestätigung (Besprechung)

### Discussed

- Der Owner möchte nach der Bestätigung von TASK-143 und TASK-144 noch Änderungen an der JSON-Ansicht:
  1. Kartenmodus, Details: alle Attribute zeigen, auch `field_options: []`, `enum_options: []`, `field_value: null` (bisher werden laut Spec leere Werte ausgelassen; die Rohdaten zeigen sie schon).
  2. Navigationsbaum besser darstellen; Formulare einklappen können (Karte eines Formulars auf den Kopf, Details und Formular getrennt einklappbar).
  3. „Alle Details auf“ / „Alle zu“ werden ein Umschalter; ein zweiter Umschalter für alle Formulare auf/zu.
  4. Neuer Reiter „JSON“ neben „Karten“ und „Baum + JSON“: nur das JSON.
  5. Verbesserungsvorschläge zur Bedienung gewünscht; zuerst besprechen, nichts umsetzen.
- Version: Es gab bisher kein Versionsupdate (docs/VERSION 2.0.7, seit dem letzten Release 10 Commits unter den Release-Pfaden). Nach den Regeln wird bei der Bestätigung einer Änderung durch den Owner ein Release fällig; der Owner sieht die JSON-Ansicht als `minor` (erlaubt: 2.1.0).
- Umfang: TASK-143 und TASK-144 sind abgeschlossen und archiviert; die Nachbesserungen bräuchten einen neuen Task unter STORY-034 (Anlegen und Wiedereröffnen nur nach Zustimmung des Owners).

### Decided

- Nichts umsetzen, bis die Punkte besprochen sind (Owner).

### Open

- Antworten des Owners auf die Rückfragen und Vorschläge (siehe Antwort in der Sitzung): Details mit `form_fields`/`child_forms`?, Baum mit Feldern?, Einklappen unabhängig vom Baum?, Zählung des Umschalters bei gemischtem Zustand, welche UX-Vorschläge, neuer Task, Zeitpunkt des Releases 2.1.0.

## 2026-12-09 — Nachbesserungen beschlossen, neuer Task

### Decided

- Der Owner beschloss die Nachbesserungen und legte fest: Details bleiben (leere Werte ausgelassen, Rohdaten zeigen alles); „Baum“ meint die Karten (Felder eingerückt, Hauptformulare abgesetzt); zwei Umschalter; Reiter „JSON“; „Im JSON zeigen“ neben „Rohdaten“; Vorschläge 1–4 (Suche, Kennzeichen, stehenbleibender Formularkopf, Kopieren im Kartenkopf) kommen hinein; Release 2.1.0 (minor) danach.
- Neuer Pflicht-Task `TASK-145` unter dieser Story (Spec und Notizen dort). Die Story steht dafür wieder auf `In progress`.

### Open from 2026-12-09 (Nachbesserungen, Rückfragen) resolved: siehe oben.

## 2026-12-09 — Alle Tasks bestätigt

### Decided

- Der Owner hat auch TASK-145 bestätigt (`Completed`, archiviert, enthalten in Release 2.1.0). Alle Pflicht-Tasks der Story (TASK-143, TASK-144, TASK-145) sind abgeschlossen; die Abschlusskriterien der Story sind erfüllt (Knopf öffnet den Dialog mit der Vorlage als JSON, Schließen ändert nichts, Texte de/en/fr, Tests und Doku aktuell); die Story steht wieder auf `Awaiting confirmation`.

## 2026-12-09 — Kleine Änderung und Selenium-Eintrag

### Decided

- Der Owner wünschte nach der Bestätigung noch, dass der Pfeil „Details“ im Kartenkopf das erste Symbol ist; umgesetzt (kleine Änderung ohne eigenen Task, Commit „Details-Pfeil als erstes Symbol“).
- Der Owner wünschte einen Backlog-Eintrag für einen Selenium-Test der JSON-Ansicht: als Task unter `STORY-012` angelegt (Muster wie die anderen nachgezogenen Selenium-Abläufe, Knoten „Systemtests (Selenium)“), nicht unter dieser Story.

## 2026-12-09 — Story bestätigt

### Decided

- Der Owner hat STORY-034 bestätigt (`Completed`, archiviert). Umgesetzt mit TASK-143, TASK-144 und TASK-145 in den Releases 2.1.0 und 2.1.1; der Selenium-Test der Ansicht ist als eigener Task unter STORY-012 angelegt.
