# TASK-155 — molecular-data: Kopfzeile der Varianten mit Spaltenfiltern und Sortierung

## State

- Goal/Status: Entwurf geklärt: Kopfzelle je Slot mit Feldmenü, Chips für Filter, eine Sortierung; Spec noch zu schreiben (2026-12-18)
- Next step: Zustandstabelle im Scope `molecular-data` auf Store-Slice umstellen lassen (Owner), dann Spec `TASK-155_spec.md` schreiben (2026-12-18)
- Open:
  - Zeile „Sortierung und Filter der Ergebnistabelle“ der Zustandstabelle von „URL oder nicht gehalten“ auf Store-Slice ändern; Freigabe offen (2026-12-18)
  - Verhalten der Filter bei neuer Ladegeneration (zurücksetzen oder behalten) (2026-12-18)
  - Wie das Backend Filter auf `general`-Spalten (Listen) auswertet (2026-12-18)
- Decided:
  - Filter und Sortierung liegen in einem Store-Slice von `molecular-data` (Speicher, nach Neuladen weg); nicht in der URL, kein Link-Teilen (Owner, 2026-12-18)
  - Eine Kopfzelle je Slot; ein Klick öffnet ein Feldmenü, jedes Feld ist eine Spalte (Owner, 2026-12-18)
  - Patienten-Slots: je geladenem Patienten eine Kopfzelle, Filter und Sortierung auf `["specific", <Patient>, <Feld>]` (2026-12-18)
  - Chips-Leiste „Filter“ über der Kopfzeile, jeder Chip mit ×; Änderung setzt die Seite auf 1 (Owner, 2026-12-18)
  - Genau eine Sortierung, wie bei AG-Grid und im Standard-Adapter (Owner, 2026-12-18)
  - Typen: `number` Zahl, `text` Text, `enum` Auswahl aus `values`, `boolean` Auswahl ja/nein; was nicht bekannt ist, wird als Text behandelt (Owner, 2026-12-18)
  - Umlaute im Filter: die Lücke im Backend (`TASK-043`) bleibt vorerst (Owner, 2026-12-18)
- References: Story STORY-025; TASK-154, TASK-156, TASK-157; Scope `plugins/molecular-data` (Abschnitt 4); `src/shared/table` (`TableRequest`, Adapter); Mockup https://claude.ai/artifact/F7GEio8WvEg2RVwkkeeMUp

State confirmed after entry 2026-12-18 — Entwurf der Kopfzeile (61610c403675)

## 2026-12-18 — Entwurf der Kopfzeile

### Discussed

- Ablage von Filter und Sortierung: Der Scope verbietet Browser-Speicher (Regel 4.3), die Zustandstabelle lässt „URL oder nicht gehalten“ zu. Zur Wahl standen die URL (View-Parameter wie `page`, `size`; übersteht Neuladen und Link, geht beim Seitenwechsel verloren) und ein Store-Slice im Speicher (übersteht den Seitenwechsel nach „Filter“ und zurück, nicht das Neuladen). Empfohlen war die URL.
- Kopfzeile: Eine Zelle steht für einen Slot mit mehreren Feldern, jedes Feld ist eine Spalte. Ein AG-Grid-Kopf mit einer Spalte je Zelle passt deshalb nicht; wiederverwendet wird der Mechanismus (`TableRequest`, `SortSpec`, `filterExpression`, Adapter), nicht der Kopf.
- Sortierung: Der Standard-Adapter nutzt nur die erste Sortierung (`request.sort[0]`), AG-Grid sortiert ohne Umschalttaste auch nach einer Spalte. Erst als Liste von Sortierungen gedacht, vom Owner auf eine reduziert.
- Der Standard-Adapter adressiert Spalten über Name und Tabelle; für `getSnvTable` braucht es einen Adapter, der den Pfad (JSON-Liste) schickt.
- Typen aus `getSnvColumns` (`number`, `text`, `boolean`, `enum`) gegen die der geteilten Tabelle (`text`, `number`, `date`, `choice`): `enum` und `boolean` werden `choice`.

### Decided

- Store-Slice statt URL (Owner): Man wechselt eher zur Seite „Filter“ und zurück, als dass man neu lädt; Teilen per Link ist nicht nötig.
- Eine Sortierung, ein Mechanismus wie bei AG-Grid (Owner).
- Kopfzelle je Slot mit Feldmenü, Chips-Leiste, Seite auf 1 bei jeder Änderung (Mockup vom Owner bestätigt).
- Typen wie oben; Text als Rückfall (Owner).
- Umlaut-Lücke im Backend bleibt (Owner).

### Open

- Zustandstabelle im Scope anpassen (Freigabe).
- Filter bei neuer Ladegeneration.
- Auswertung von Filtern auf `general`-Spalten (Listen) im Backend.
