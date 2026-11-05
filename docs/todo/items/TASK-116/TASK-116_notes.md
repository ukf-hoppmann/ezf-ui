# TASK-116 — Builder: Feinschliff – Start mit neuem Prozess, Akkordeons rechts, Hover-Texte, Papierkorb an Feldern

## State

- Goal/Status: Umgesetzt und in modularRefactor eingespielt; wartet auf Bestätigung des Owners (2026-11-05)
- Next step: Abnahme durch den Owner
- Open:
  - Abnahme der fünf Punkte
- Decided:
  - Builder startet ohne Vorlage in der Adresse mit neuer Vorlage (2026-11-05)
  - Eigenschaften und Entfernt als Akkordeons; Eigenschaften klappt bei Feldauswahl auf (2026-11-05)
  - Beide offen je halbe Höhe, einer offen volle Höhe (2026-11-05)
  - Hover-Texte für Pflichtfeld, Eindeutiger Wert, Nur ein Eintrag, Voreinstellung wie in der Spec (2026-11-05)
  - Papierkorb in der Feldzeile bei Hover/Auswahl, ohne Rückfrage, Platz reserviert; opacity statt visibility für Tastaturfokus (2026-11-05)
- References: `TASK-116_spec.md`, STORY-020, TASK-108, `FieldList.tsx`, `PropertiesPanel.tsx`, `RemovedPanel.tsx`

State confirmed after entry 2026-11-05 — Umsetzung abgeschlossen (a31b1eb53830)

## 2026-11-05 — Fünf Wünsche zum Feinschliff geklärt

### Discussed

- Owner wünscht (2026-11-05): Start mit neuem Prozess statt leerer Seite; Eigenschaften nur bei Auswahl einblenden (mit X) oder Eigenschaften und Entfernt beide als Akkordeons; beide offen je halbe Höhe; Hover-Texte an Pflichtfeld usw.; Papierkorb in der Feldzeile bei Hover/Auswahl.
- Einblenden mit X schiebt „Entfernt“ beim Wählen eines Felds nach unten (Springen, das der Owner vermeiden will); Akkordeons halten die Köpfe fest. Empfehlung: Akkordeons.
- Hover-Texte aus dem Verhalten im ProcessManager abgeleitet: required_field verhindert Speichern bei leerem Feld, unique_fieldvalue prüft gegen vergebene Werte, single_child_formvalue erlaubt einen Eintrag.

### Decided

- Beide Akkordeons; Eigenschaften klappt bei Feldauswahl auf, Zuklappen behält die Auswahl.
- Hover-Texte wie vorgeschlagen.
- Papierkorb ohne Rückfrage, Platz reserviert.
- Ablage: STORY-022 wieder geöffnet, diese Task darunter; Umsetzung nach STORY-020.

## 2026-11-05 — Umsetzung abgeschlossen

### Discussed

- Alle fünf Punkte der Spec umgesetzt: Start mit neuer Vorlage, Akkordeons mit gemeinsamem Kopf in EditorPanel, Höhenverteilung per Flex, Hover-Texte, Papierkorb pro Feldzeile (neben der Zeile, damit kein Button im Button entsteht)

### Decided

- Papierkorb nutzt opacity statt visibility, damit er per Tastatur fokussierbar bleibt
- Tests und Techdocs angepasst, Texte in de, en, fr

### Open

- Abnahme durch den Owner
