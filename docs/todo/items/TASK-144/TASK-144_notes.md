# TASK-144 — Builder: Knopf und JSON-Ansicht der Vorlage

## State

- Goal/Status: 2026-12-09 In Umsetzung nach Plan (§1–§6); TASK-143 ist fertig.
- Next step: 2026-12-09 §1 bis §6 des Plans abarbeiten (Test zuerst).
- Open:
  - Keine (2026-12-09)
- Decided:
  - Angezeigt wird das Speicherformat (`templateToRequest`), also genau das, was ans Backend und in die DB geht, mit dem aktuellen, auch ungespeicherten Stand (2026-12-09)
  - Der Knopf ist immer sichtbar; die Ansicht zeigt nur an, sie bearbeitet und speichert nicht (2026-12-09)
  - Das JSON lässt sich kopieren (2026-12-09)
  - Der Dialog ist das Core-Modal mit eigenen Knöpfen und voller Höhe (TASK-143) (2026-12-09)
  - Darstellung: Kombination – Karten mit Details und Rohdaten je Bereich als Grundansicht, Umschalter auf Baum und gesamtes JSON nebeneinander mit gekoppeltem Scrollen (2026-12-09)
  - Nur UI im Plugin `process-builder`: eigene Komponente, Knopf in `EditorFooter`, Aufruf in der Bearbeitungsseite; die Speicherlogik wird nur gelesen (2026-12-09)
- References: Plan `docs/development/plans/TASK-144_plan.md`; Spec TASK-144_spec.md; Notizen von STORY-034 (Mockup und Abwägungen); `src/plugins/process-builder/model/wire.ts`

State confirmed after entry 2026-12-09 — Umsetzungsbeginn (e76485a500a1)

## 2026-12-09 — Übernahme aus STORY-034

### Discussed

- Format: interne Bearbeitungsform oder Speicherformat; der Owner will das Speicherformat, weil es um das geht, was in die DB geht.
- Darstellung: reines JSON, Baum neben JSON (Variante A) oder Karten mit Details (Variante B); ein Mockup zeigte A und B. Der Owner wählte die Kombination.
- Umfang: Der Owner fragte, ob nur UI betroffen ist; im Builder ja, die einzige Änderung außerhalb ist die Erweiterung des Core-Dialogs (eigener Task).

### Decided

- Entscheidungen wie im Head (Owner).

## 2026-12-09 — Umsetzungsplan

### Discussed

- Der Owner ließ den Plan schon schreiben, während TASK-143 noch lief; die Schnittstelle von TASK-143 (`actions`, `height`, `action` im Ergebnis) war zu dem Zeitpunkt gebaut und wurde im Plan zugrunde gelegt.
- Parallel oder nacheinander: Die Abschnitte 1–4 brauchen TASK-143 nicht, erst das Öffnen des Dialogs (§5). Parallel auf demselben Branch drohen aber Konflikte in Backlog, Notizen und Tagesbericht; TASK-143 war fast fertig. Empfehlung: nach TASK-143 starten.
- Im Plan festgelegt, wo die Spec Spielraum ließ: Zerlegung des JSON in Zeilen mit Ankern als reine Funktion; Rückmeldung „kopiert“ über einen kleinen Speicher je Dialog, weil der Knopf in der Knopfleiste den Inhalt nicht erreicht; ohne Zwischenablage fehlt „JSON kopieren“ (Spec angepasst, die Core-Knöpfe kennen kein „deaktiviert“); Symbol `DataObject`; Syntax-Farben aus dem Theme.

### Decided

- Plan geschrieben (Owner-Auftrag); Start nach TASK-143.

## 2026-12-09 — Umsetzungsbeginn

### Discussed

- TASK-143 steht auf `Awaiting confirmation` und ist auf `development`; `actions`, `height` und `action` im Ergebnis sind in `modals.md` beschrieben. Der Owner hat den Plan freigegeben; Umsetzung nach `TASK-144_plan.md`, Abschnitte 1–6.

### Decided

- Status `In progress`; Arbeit auf `development`, Cloud-Sitzung (Dateimodus).
