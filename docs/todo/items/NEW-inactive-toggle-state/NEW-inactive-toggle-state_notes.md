# NEW-inactive-toggle-state — Schalter „Inaktive anzeigen“: Ort des Zustands für Prozessliste und Übersicht klären

## State

- Goal/Status: 2026-12-08 Frage aus TASK-137 ausgelagert; der Owner überlegt noch, Entscheidung steht aus.
- Next step: 2026-12-08 Owner entscheidet (blockiert TASK-137) über den Ort des Zustands; danach Spec und Plan, falls etwas umzubauen ist.
- Open:
  - Ort des Zustands: Redux (global), lokaler `useState`, oder lokal mit `sessionStorage` (2026-12-08)
  - Gilt eine Wahl für beide Ansichten gemeinsam, oder hat jede ihren eigenen Zustand mit eigener Vorgabe (2026-12-08)
- Decided:
  - TASK-137 (Übersicht) hängt von diesem Task ab und beginnt erst nach der Entscheidung (Owner, 2026-12-08)
  - Vorläufig gedacht, ohne Entscheidung: lokaler `useState` in der Übersicht, vorgegeben „aus“; die Prozessliste bleibt im Slice, vorgegeben „an“ (2026-12-08)
- References: TASK-137 (Übersicht, Ursprung der Frage, Eintrag 2026-12-08); STORY-032 (Prozessliste, Schalter umgesetzt); `src/plugins/process-manager/tree/processSort.ts` (`showInactive`, `useShowInactive`)

State confirmed after entry 2026-12-08 — TASK-137 hängt von diesem Task ab (73bcd00b7571)


## 2026-12-08 — Ort des Zustands (aus TASK-137 übertragen)

### Discussed

- Ist-Zustand Prozessliste: `showInactive` liegt im Redux-Slice des Plugins `process-manager` (`processSort.ts`, mit `setShowInactive`, `selectShowInactive`, Hook `useShowInactive`), vorgegeben „an“. Er lebt so lange wie `processSort`, also solange die App geladen ist; ein Neuladen der Seite setzt ihn zurück. Der Schalter `ShowInactiveToggle` sitzt neben dem Sortieren in `ProcessCardList`; `visibleProcesses` lässt den gewählten Prozess auch bei „aus“ stehen.
- Übersicht (TASK-137): vorgesehen ist ein Schalter in der Kopfzeile, vorgegeben „aus“. Der Owner wollte dafür zuerst einen lokalen `useState`.
- Frage des Owners 2026-12-07: Wäre ein lokaler State nicht auch in der Prozessliste sinnvoll? Ob etwas angezeigt wird, sei in der Ansicht definiert; ob ein Prozess aktiv ist, sei Teil der Daten und gelte global.
- Frage des Owners 2026-12-08: Redux sei global gültig, man könne darüber allgemein sagen, ob inaktive an oder aus sind. Alternativ ein lokaler State, der nur für die Seite gilt; den könne man in einem Sitzungs-Cookie ablegen und so speichern. Antwort: Das sieht der Owner richtig.
- Die Optionen im Vergleich:
  - Redux (global): eine Wahl gilt für Prozessliste und Übersicht gemeinsam und über Seitenwechsel hinweg; nur bis zum Neuladen. Nachteil: Die Vorgaben der beiden Ansichten widersprechen sich („an“ in der Liste, „aus“ in der Übersicht), ein gemeinsamer Zustand würde sie vermischen oder bräuchte zwei Felder.
  - Lokaler `useState`: gilt nur, solange die Ansicht eingehängt ist; beim Verlassen und Wiederkommen gilt wieder die Vorgabe. Einfach, jede Ansicht hat ihre eigene Vorgabe. Nachteil: Die Wahl geht beim Seitenwechsel verloren.
  - Lokaler State mit `sessionStorage`: bleibt auch nach Neuladen im selben Tab erhalten, je Ansicht getrennt möglich. Kein Cookie: nichts geht ans Backend, und es ist je Tab. Nachteil: etwas mehr Code, ein Schlüssel je Ansicht.
- Eine Empfehlung steht noch aus; Gedanke: lokaler `useState` je Ansicht mit eigener Vorgabe, `sessionStorage` nur, wenn Nutzer das Zurücksetzen stört.

### Decided

- Nichts. Der Owner will noch überlegen. Bis dahin gilt vorläufig der lokale `useState` in der Übersicht, die Prozessliste bleibt unverändert.

### Open

- Ort des Zustands (siehe Kopf).

## 2026-12-08 — TASK-137 hängt von diesem Task ab

### Decided

- 2026-12-08: `TASK-137` bekommt diesen Task als Abhängigkeit (Owner). Die Entscheidung über den Ort des Zustands kommt damit vor der Umsetzung des Schalters in der Übersicht.
