# NEW-builder-planung — ProcessBuilder: Aufteilung und Reihenfolge der Besprechung klären

## State

- Goal/Status: Themenliste und Reihenfolge der Besprechung sind vorgeschlagen, noch nicht bestätigt (2026-11-02).
- Next step: Owner bestätigt oder ändert die Reihenfolge; dann Thema 1 besprechen.
- Open:
  - Reihenfolge und Themenschnitt der Besprechung (2026-11-02)
  - Soll „Bestehende Vorlage bearbeiten“ zum Umfang gehören? Vorher prüfen, ob `src_old` das kann (2026-11-02)
- Decided:
  - Noch nicht ins Detail gehen; erst Themen und Reihenfolge klären (2026-11-02)
- References: `EPIC-003`, `EPIC-002`; Altcode `src_old/Views/ProcessBuilder`

State confirmed after entry 2026-11-02 — Themenplan (a1e0d7b509ef)

## 2026-11-02 — Themenplan

### Discussed

- `EPIC-003` hat noch keine Kinder. `src_old/Views/ProcessBuilder` ist etwa 4300 Zeilen groß. Die Formular-Engine des ProcessManagers (`FormView`, Feldtyp-Register, `ProcessTreeView`, `validateForm`) ist bereits öffentliche API und kann für die Vorschau genutzt werden.
- Der ProcessManager hat noch keinen Slot für Unterrouten; nach `migration` 3.2 entsteht er mit dem ersten echten Nutzer, also dem Builder.
- Für Drag & Drop wäre `@dnd-kit` nötig; eine neue Abhängigkeit braucht die Freigabe des Owners (Regel 9).

Vorgeschlagene Themen, in der Reihenfolge der Besprechung (jedes Thema baut auf den Entscheidungen davor auf):

1. **Anbindung ans System:** Plugin `process-builder`, Manifest, Features, Slot im ProcessManager, Name der Unterroute. Entscheidet, wie der Rest eingehängt wird.
2. **Vorlagenmodell und Backend-Vertrag:** Aufbau der Vorlage im Frontend, Speichern (Namensbildung, Fehlerantwort), Neuladen der Vorlagenliste des ProcessManagers. Entscheidet, was die Editor-Themen speichern müssen.
3. **Arbeitszustand und URL:** Wo der Entwurf lebt, was in der URL steht, Schutz vor Datenverlust. Gilt für alle Editor-Themen.
4. **Editor für Formulare und Felder:** Feldtypen, Optionen je Feldtyp, Bearbeitung eines Formulars.
5. **Auswahlpanel und Drag & Drop:** neue Felder und Formulare hinzufügen, Reihenfolge ändern; Entscheidung zu `@dnd-kit`.
6. **Unterformulare im Builder:** Unterformular-Felder anlegen, hineinwechseln, zurückkehren.
7. **Vorschau:** Vorlage mit der Engine des ProcessManagers prüfen; welche Teile er dafür zusätzlich öffentlich machen muss.
8. **Entfernte Elemente:** entfernte Formulare und Felder anzeigen und wiederherstellen.
9. **Bestehende Vorlage bearbeiten:** erst prüfen, ob `src_old` das konnte; dann entscheiden, ob es zum Umfang gehört.
10. **Altlasten:** gesammelte Funde aus `src_old` (`migration` 2.2) dem Owner zur Entscheidung vorlegen. Läuft mit den Themen 2 bis 5 mit und wird dort entschieden.

Aus den Themen werden voraussichtlich eine Story „Vorlage anlegen und speichern“ (Themen 1 bis 5 als Tasks) und je eine Story für 6, 7, 8 und gegebenenfalls 9.

### Decided

- Noch nicht ins Detail gehen; zuerst Themen und Reihenfolge klären.

### Open

- Ob Reihenfolge und Schnitt so passen.
- Ob Thema 9 zum Umfang gehört.
