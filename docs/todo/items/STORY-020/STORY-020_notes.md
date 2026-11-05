# STORY-020 — Builder: Entfernte Elemente anzeigen und wiederherstellen

## State

- Goal/Status: Umgesetzt bis auf das Umwandeln: Hauptformular ↔ Formular-Feld ist abgeschaltet (`conversionEnabled = false`), bis das Backend es kann (STORY-023) (2026-11-05)
- Next step: STORY-023 abwarten, dann `conversionEnabled` einschalten und die übersprungenen Tests laufen lassen; Abnahme der Kinder klären
- Open:
  - Das leere, inaktive Formular-Feld nach „Feld → Hauptformular“ bleibt in der Vorlage, wird aber nicht gelistet (so verstanden) (2026-11-05)
  - Abnahme von TASK-114, TASK-115, TASK-117 nur für den abgeschalteten Stand oder erst nach dem Einschalten (2026-11-05)
- Decided:
  - Umwandeln ist abgeschaltet, für beide Wege; Backend-Änderung als STORY-023 unter EPIC-005 (2026-11-05)
  - Umwandeln aktiver Elemente per Ziehen als TASK-117 ergänzt, nicht Pflicht für die Story (2026-11-05)
  - Umwandlung hängt das Formular echt um, alle Ids bleiben, Werte gehen nicht verloren; Backend soll es können, sonst nachbessern (2026-11-05)
  - Nur Formular-Felder mit `single_child_formvalue` lassen sich zum Hauptformular machen (2026-11-05)
  - Entfernte Felder lassen sich auch in die Feldliste der Mitte ziehen, an eine Stelle (2026-11-05)
  - Keine Abhängigkeit von `STORY-022` nötig, die Story ist abgeschlossen (2026-11-05)
  - Umwandlung beim Ziehen wird in dieser Story umgesetzt, mit wiederverwendeten Funktionen der Palette (2026-11-04)
  - Bereich „Entfernt“ rechts statt Einblenden am Platz; Umsetzung in dieser Story (2026-11-04)
  - Ein entferntes Formular-Feld ist ein Eintrag unter „Felder“; Subformulare stehen nie unter „Formulare“ (2026-11-04)
  - Felder eines entfernten Hauptformulars bleiben aktiv und stehen zusätzlich im Bereich; ausziehbar in ein anderes Formular (2026-11-04)
  - Ablage eines entfernten Felds in jedem aktiven Formular des Baums, auch Unterformular (2026-11-04)
  - „Wiederherstellen in …“ per Menü als Tastatur-Weg, wenn wenig Aufwand (2026-11-04)
  - Namenskollision nach dem Wiederherstellen als normaler Prüffehler (2026-11-04)
  - Nie gespeicherte Elemente werden beim Entfernen gelöscht, nur einmal gespeicherte werden inaktiv (2026-11-04)
  - Anzahl in der Überschrift, zugeklappt ohne Einträge; Klick auf Eintrag tut nichts (2026-11-04)
- References: `TASK-117`, `STORY-023`, `TASK-099` (Thema 5), `TASK-081` (Thema 8), Spec `STORY-017` 5.3

State confirmed after entry 2026-11-05 — Umwandeln (Hauptformular ↔ Formular-Feld) abgeschaltet (4ae07d7962f8)

## 2026-11-04 — Ort der Anzeige: Bereich „Entfernt“ statt Einblenden am Platz

### Discussed

- Bisher (TASK-081, Thema 8): Schalter „Entfernte anzeigen“ blendet entfernte Elemente ausgegraut an ihrem Platz ein, keine eigene Spalte.
- In TASK-099 (Layout der Bearbeitungsseite) wurde Variante B gewählt: rechts „Eigenschaften“ und darunter „Entfernt“, wie im alten Stand. Optionen: Bereich rechts, nur am Platz, beides. Empfehlung: Bereich rechts.

### Decided

- Bereich „Entfernt“ als Paper rechts unter „Eigenschaften“, gruppiert nach Formularen und Feldern; kein Schalter, kein Einblenden am Platz. Grund: Entscheidung des Owners; man sieht sofort, was entfernt ist, Baum und Liste bleiben ruhig. Ziel und Spec angepasst; Regeln zum Wiederherstellen unverändert.
- Umsetzung bleibt in dieser Story, nicht in den Layout-Tasks von TASK-099.

## 2026-11-04 — Randfälle des Bereichs „Entfernt“

### Discussed

- Entferntes Subformular-Feld: ein Eintrag oder zusätzlich unter „Formulare“?
- Felder eines entfernten Hauptformulars: aktiv oder selbst inaktiv; wo stehen sie?
- Entferntes Unterformular bei aktivem Feld; Umwandlung Formular ↔ Feld durch Ziehen.
- Ablageziele, Tastaturweg, Namenskollision, nie gespeicherte Elemente, Kleinigkeiten.

### Decided

- Ein Subformular-Feld ist ein Eintrag unter „Felder“. Feld und Unterformular hängen untrennbar zusammen: Man entfernt das Feld, das Unterformular ist dann mit weg. Ein Unterformular erscheint nie unter „Formulare“; ein Formular mit aktiven Feldern ist nur als Hauptformular entfernbar.
- Felder eines entfernten Hauptformulars bleiben aktiv, damit sie mit dem Formular zurückkommen. Damit sie nicht verloren sind, stehen sie auch im Bereich „Felder“ (mit ihrem Formular) und lassen sich in ein anderes Formular ziehen; dort sind sie aktiv und gehören dann dem neuen Formular. Grund: Owner.
- Ablage in jedem aktiven Formular im Baum, auch Unterformular; das Feld wird dort angehängt.
- Umwandlung beim Ziehen, wie die Palette es für neue Elemente vorsieht: ein entferntes Hauptformular in die Feldliste wird zum Formular-Feld; ein entferntes Formular-Feld auf die Hauptformulare im Baum wird zum Hauptformular. Eigener Mechanismus (Wechsel Hauptformular ↔ Unterformular), den der Owner gerade für neue Elemente ansetzt.
- Tastaturweg „Wiederherstellen in …“ nur, wenn der Aufwand klein ist und Optik und Mausbedienung nicht leiden; Hauptbedienung bleibt die Maus.
- Namenskollision nach dem Wiederherstellen: normaler Prüffehler.
- Ein nie gespeichertes Element wird beim Entfernen gelöscht (damit versehentlich Hinzugefügtes ohne Persistieren wieder weggeht); nur ein einmal gespeichertes wird inaktiv. Das ergänzt „gelöscht wird nie“ aus Spec `STORY-017` 5.3.
- Kleinigkeiten nach Ermessen, später anpassbar: Anzahl in der Überschrift, zugeklappt ohne Einträge, Klick auf Eintrag ohne Wirkung.

### Open

- Ob die Umwandlung in dieser Story umgesetzt wird oder mit dem Mechanismus der Palette.

## 2026-11-04 — Umwandlung beim Ziehen: Ort der Umsetzung

### Discussed

- Offen war, ob die Umwandlung (Hauptformular ↔ Formular-Feld) in dieser Story umgesetzt wird oder mit dem Mechanismus der Palette.

### Decided

- Die Umwandlung wird auf jeden Fall umgesetzt, und zwar in dieser Story. Der Owner baut gerade die UI um (Palette: Formular auf den Baum = Hauptformular, in die Feldliste = Formular-Feld). Danach prüfe ich den Stand neu und verwende die Funktionen soweit möglich wieder; die Spec wird so angepasst, dass sie auch hier gilt. Grund: Owner.

### Open

- Konkrete Funktionen und Ablageziele nach dem UI-Umbau.

## 2026-11-05 — Prüfung nach dem UI-Umbau

### Discussed

- Beschlüsse vom 2026-11-04 gegen den Stand `c38ae01` (Layout, Palette, Modell, Entwurf) geprüft.
- Bestätigt: Alle Beschlüsse gelten. Die rechte Spalte (`PropertiesPanel`) ist da, „Entfernt“ passt als zweites Paper darunter. Das Modell hat `removeForm`/`restoreForm`, `removeField`/`restoreField` und `moveField`; meine frühere Aussage, `restoreField` fehle, stimmte nicht.
- Palette: Baustein „Formular“ wird auf einer Zeile (`formGap`) zum Hauptformular und in der Feldliste zum Formular-Feld; das ist die Logik, die die Umwandlung wiederverwenden kann. Für vorhandene Elemente gibt es keine Umwandlungsfunktion.
- Neu zu beachten: (1) „nie gespeichert → löschen“ braucht den gespeicherten Stand; der Entwurf hat ihn (`saved`), das Modell nicht. (2) `canDrop` nimmt vorhandene Felder bisher nur auf Baumzeilen an. (3) Umwandlung eines bereits gespeicherten Elements ändert Ids und könnte gespeicherte Prozessdaten betreffen; da nie gespeicherte Elemente gelöscht werden, trifft die Umwandlung im Bereich immer gespeicherte.

### Decided

- Spec um Abschnitt 4 (Anknüpfung an den Bestand) ergänzt; Beschlüsse unverändert.

### Open

- Umwandlung gespeicherter Elemente: Ids, Prozessdaten, oder weglassen.
- Ablage entfernter Felder auch in der Feldliste.
- Abhängigkeit `STORY-022`.

## 2026-11-05 — Antworten zu den offenen Fragen

### Decided

- Ablage entfernter Felder auch in der Feldliste der Mitte, an einer Stelle (wie neue Felder der Palette). Grund: Owner.
- Keine Abhängigkeit von `STORY-022`: Die Story und `TASK-099`, `TASK-104` bis `TASK-108` sind abgeschlossen (Stand `18e726d`), das Layout ist da. Dependencies bleiben `TASK-096`, `TASK-098`.

### Open

- Umwandlung gespeicherter Elemente: Der Owner verstand die Frage nicht; sie wird einfacher neu gestellt (Optionen: dieselben Ids umhängen, Kopie mit neuen Ids, weglassen).

## 2026-11-05 — Umwandlung: Ids bleiben

### Discussed

- Optionen: A dieselben Ids umhängen, B Kopie mit neuen Ids, C weglassen. Empfehlung war B (kein Datenrisiko).

### Decided

- A: Das Formular wird echt umgehängt, die Ids bleiben. Grund: Vorhandene Werte dürfen nicht verloren gehen, ein ausgefülltes Hauptformular muss als ausgefülltes Unterformular wiederzufinden sein. Das Backend soll das können; wenn nicht, wird es nachgebessert.
- Wichtiger ist die Richtung Formular-Feld → Hauptformular. Nur Formular-Felder mit einem einzigen Wert (`single_value`) werden umgewandelt; ein Hauptformular zeigt nur einen Wert.
- Hauptformular → Feld: Das Formular bekommt einen Elternteil (neues Feld, neue `field_id`). Feld → Hauptformular: Das Formular verliert den Elternteil; das leere Feld bleibt inaktiv, wird aber nicht im Bereich „Entfernt“ gelistet.
- Rejected: B (Kopie mit neuen Ids), weil die Werte sonst am alten Formular hängen blieben.

### Open

- Herkunft von `single_value`; im Modell des Builders (`TemplateField`) gibt es das Merkmal nicht.

## 2026-11-05 — Herkunft von `single_value`

### Decided

- `single_value` ist die Feld-Option `single_child_formvalue` („Einzelnes Kindformular“) aus dem alten Stand. Sie ist im neuen Builder schon übernommen (Schalter „Einzelner Eintrag“ in `FieldSettings`, `fieldInfo`, Prozess-Manager nutzt sie in `provisionalEntries`). Die Umwandlung braucht nichts Neues. Alle sechs Optionen des alten Stands (`required_field`, `unique_fieldvalue`, `bool_preset_true`/`false`, `single_child_formvalue`, `child_formvalue_label`) sind im Builder vorhanden; die Regex-Muster kommen mit `STORY-016`.

## 2026-11-05 — TASK-117 ergänzt

### Discussed

- Owner will Formular ↔ Formular-Feld auch ohne Umweg über „Entfernt“ per Ziehen umwandeln; Einzelheiten in TASK-117.

### Decided

- Task TASK-117 unter dieser Story.

## 2026-11-05 — Umwandeln (Hauptformular ↔ Formular-Feld) abgeschaltet

### Discussed

- Beim Test von TASK-117 zeigte sich: Nach dem Umwandeln und Speichern liefert das Backend dieselbe `form_id` doppelt (als Hauptformular und verschachtelt im Feld), der Baum bricht ab. Das betrifft auch die Umwandlung aus „Entfernt“ (TASK-114, TASK-115), denn alle nutzen `formToField` und `fieldToForm`. Die frühere Annahme „Backend soll es können, sonst nachbessern“ ist damit eingetreten: das Backend kann es noch nicht.
- Optionen: komplett entfernen, abschalten und später wieder einschalten, oder beim Laden doppelte Hauptformulare verwerfen (versteckt den Fehler). Details in den Notizen von TASK-117.

### Decided

- Die Umwandlung ist über `conversionEnabled = false` in `dnd/dragData.ts` abgeschaltet, für beide Wege. Sortieren, Verschieben, Wiederherstellen und das Zurückholen eines entfernten Hauptformulars auf eine Linie bleiben (Owner, 2026-11-05).
- Die Backend-Änderung steht als STORY-023 unter EPIC-005 mit Spec; danach wird der Schalter eingeschaltet. Betroffene Kinder: TASK-114 (Ziehen aus „Entfernt“ mit Umwandlung), TASK-115 (Menü „Wiederherstellen in …“, ohne Liste für entfernte Hauptformulare und ohne „Als Hauptformular“), TASK-117.

### Open

- Wann STORY-023 umgesetzt wird
- Abnahme von TASK-114, TASK-115 und TASK-117 nur für den abgeschalteten Stand oder erst nach dem Einschalten
