# TASK-105 — Drei Spalten mit Papers, Eigenschaften rechts

Stand: 2026-11-04. Auszug aus der Spec von `TASK-099` (Abschnitte 2, 5, 6);
Entscheidungen und Gründe dort und in den Notizen von `TASK-099`.
Zweiter Task von `STORY-022`; nach `TASK-104`, vor `TASK-106`.

## 1. Ziel

Unter der Kopfzeile wird die Seite dreispaltig; jede Komponente steht in
einem eigenen Paper, damit sie sich abhebt und gruppiert wie im alten Stand.

## 2. Aufbau

```
┌ links ─────────────┐ ┌ Mitte ────────────────────┐ ┌ rechts ───────────┐
│ Aufbau (Baum)      │ │ Formulartitel  ⋯          │ │ Eigenschaften     │
│                    │ │ Feldliste                 │ │                   │
└────────────────────┘ └───────────────────────────┘ └───────────────────┘
```

- Links: Paper „Aufbau“ mit dem Baum (`FormTree`), Verhalten unverändert.
  Platz darunter für „Hinzufügen“ (`TASK-106`).
- Mitte: Paper mit Formulartitel (aus `TASK-104`) und Feldliste
  (`FieldList`), Umsortieren und Ablageziele unverändert.
- Rechts: Paper „Eigenschaften“ mit den Einstellungen des gewählten Felds
  (`FieldSettings`, mit „Feld entfernen“). Ohne gewähltes Feld der bisherige
  Hinweis (`noFieldSelectedNotice`). Später kommt darunter ein Paper
  „Entfernt“ (`STORY-020`); hier nur so bauen, dass es sich anfügen lässt.
- Papers schlicht: Rahmen oder leicht abgehobene Fläche, kein Paper im Paper;
  in Hell und Dunkel prüfen.
- Die Kern-Seitenleiste bleibt.

## 3. Feldauswahl für die ganze Seite

- Heute ist das gewählte Feld lokaler Zustand `chosen` in `FieldsEditor`
  (auch gesetzt nach „+ Feld“ und nach einem Drop über `useDropListener`).
  Liste und Eigenschaften stehen künftig in verschiedenen Spalten, daher
  wird die Wahl seitenweit (Kontext wie `useFormSelection`, oder Adresse;
  Entscheidung im Plan begründen). Wechsel des Formulars hebt die Wahl auf
  wie bisher; die Wahl löst keine Rückfrage zu ungespeicherten Änderungen
  aus.
- `FieldsEditor` wird dabei aufgeteilt: Liste in die Mitte, Einstellungen
  nach rechts. „+ Feld“ und `FieldPalette` bleiben vorerst in der Mitte über
  der Liste; sie entfallen erst in `TASK-106`.

## 4. Vorschau

- Im Modus „Vorschau“ (`STORY-019`) bleiben links nur „Aufbau“; die rechte
  Spalte ist ausgeblendet; die Mitte zeigt die Vorschau.

## 5. Nicht anfassen

- Kopfzeile und Titel (`TASK-104`), Bausteinliste (`TASK-106`),
  Vorlagenmodell, Drop-Logik.

## 6. Abnahme

1. Drei Spalten mit Papers wie in Abschnitt 2; Vorschau wie in Abschnitt 4.
2. Feld in der Liste wählen zeigt rechts seine Einstellungen; neues Feld
   (Knopf oder Drop) ist gewählt; Entfernen hebt die Wahl auf.
3. Tests angepasst und grün; Test-IDs nach Regel 7.
4. Sichtprüfung in Hell und Dunkel.
