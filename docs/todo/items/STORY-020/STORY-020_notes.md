# STORY-020 — Builder: Entfernte Elemente anzeigen und wiederherstellen

## State

- Goal/Status: Offen; Spec am 2026-11-04 nach Klärung der Randfälle angepasst (2026-11-04)
- Next step: Nach dem UI-Umbau Umwandlung gegen den neuen Stand prüfen, dann Umsetzung nach dem Layout aus TASK-099
- Open:
  - Umwandlung Hauptformular ↔ Formular-Feld: Umsetzung nach dem UI-Umbau des Owners neu prüfen, Funktionen der Palette wiederverwenden (2026-11-04)
- Decided:
  - Umwandlung beim Ziehen wird in dieser Story umgesetzt, mit wiederverwendeten Funktionen der Palette (2026-11-04)
  - Bereich „Entfernt“ rechts statt Einblenden am Platz; Umsetzung in dieser Story (2026-11-04)
  - Ein entferntes Formular-Feld ist ein Eintrag unter „Felder“; Subformulare stehen nie unter „Formulare“ (2026-11-04)
  - Felder eines entfernten Hauptformulars bleiben aktiv und stehen zusätzlich im Bereich; ausziehbar in ein anderes Formular (2026-11-04)
  - Ablage eines entfernten Felds in jedem aktiven Formular des Baums, auch Unterformular (2026-11-04)
  - „Wiederherstellen in …“ per Menü als Tastatur-Weg, wenn wenig Aufwand (2026-11-04)
  - Namenskollision nach dem Wiederherstellen als normaler Prüffehler (2026-11-04)
  - Nie gespeicherte Elemente werden beim Entfernen gelöscht, nur einmal gespeicherte werden inaktiv (2026-11-04)
  - Anzahl in der Überschrift, zugeklappt ohne Einträge; Klick auf Eintrag tut nichts (2026-11-04)
- References: `TASK-099` (Thema 5), `TASK-081` (Thema 8), Spec `STORY-017` 5.3

State confirmed after entry 2026-11-04 — Umwandlung beim Ziehen: Ort der Umsetzung (c5e59cd8494b)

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
