# STORY-020 — Builder: Entfernte Elemente anzeigen und wiederherstellen

## State

- Goal/Status: Offen; Spec am 2026-11-04 auf Bereich „Entfernt“ rechts umgestellt (2026-11-04)
- Next step: Umsetzung nach dem neuen Layout aus TASK-099
- Open:
- Decided:
  - Bereich „Entfernt“ rechts statt Einblenden am Platz; Umsetzung in dieser Story (2026-11-04)
- References: `TASK-099` (Thema 5), `TASK-081` (Thema 8)

State confirmed after entry 2026-11-04 — Ort der Anzeige: Bereich „Entfernt“ statt Einblenden am Platz (1871ff9420fc)

## 2026-11-04 — Ort der Anzeige: Bereich „Entfernt“ statt Einblenden am Platz

### Discussed

- Bisher (TASK-081, Thema 8): Schalter „Entfernte anzeigen“ blendet entfernte Elemente ausgegraut an ihrem Platz ein, keine eigene Spalte.
- In TASK-099 (Layout der Bearbeitungsseite) wurde Variante B gewählt: rechts „Eigenschaften“ und darunter „Entfernt“, wie im alten Stand. Optionen: Bereich rechts, nur am Platz, beides. Empfehlung: Bereich rechts.

### Decided

- Bereich „Entfernt“ als Paper rechts unter „Eigenschaften“, gruppiert nach Formularen und Feldern; kein Schalter, kein Einblenden am Platz. Grund: Entscheidung des Owners; man sieht sofort, was entfernt ist, Baum und Liste bleiben ruhig. Ziel und Spec angepasst; Regeln zum Wiederherstellen unverändert.
- Umsetzung bleibt in dieser Story, nicht in den Layout-Tasks von TASK-099.
