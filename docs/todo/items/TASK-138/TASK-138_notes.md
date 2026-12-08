# TASK-138 — Schalter „Inaktive anzeigen“: Ort des Zustands für Prozessliste und Übersicht klären

## State

- Goal/Status: 2026-12-08 Umgesetzt (Status Awaiting confirmation): Schalter der Prozessliste ist lokaler `useState` der Seite „Prozesse“, per `ShowInactiveProvider` an die Liste gereicht (sonst ginge er beim Neuaufbau der Liste verloren); der Slice enthält nur noch die Sortierung.
- Next step: 2026-12-08 Owner bestätigt.
- Open:
  - keine
- Decided:
  - TASK-137 (Übersicht) beginnt erst nach dieser Entscheidung (Owner, 2026-12-08)
  - Der Zustand liegt als lokaler `useState` in der jeweiligen Komponente, kein Redux, kein `sessionStorage` (Owner, 2026-12-08)
  - Die beiden Schalter sind unabhängig voneinander; Vorgabe der Prozessliste „an“, der Übersicht „aus“ (Owner, 2026-12-08)
  - Wer die Ansicht verlässt und wiederkommt, bekommt wieder die Vorgabe; das ist gewollt (2026-12-08)
- References: TASK-137 (Übersicht, Ursprung der Frage, Eintrag 2026-12-08); STORY-032 (Prozessliste, Schalter umgesetzt); `src/plugins/process-manager/tree/processSort.ts` (`showInactive`, `useShowInactive`)

State confirmed after entry 2026-12-08 — Entscheidung: lokaler State je Ansicht (8d89cc2838bc)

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

## 2026-12-08 — Entscheidung: lokaler State je Ansicht

### Discussed

- Der Owner entscheidet nach dem Vergleich der drei Möglichkeiten (Redux, lokaler `useState`, `sessionStorage`) für den lokalen `useState`, auch in der Prozessliste. Ob etwas angezeigt wird, ist Sache der Ansicht; ob ein Prozess aktiv ist, steht in den Daten.
- Folge: `showInactive` fällt aus dem Slice `processSort` (`setShowInactive`, `selectShowInactive`, `useShowInactive`); `ProcessCardList` hält den Zustand selbst, vorgegeben „an“. Wer zwischen Ansichten wechselt, bekommt die Vorgabe zurück.

### Decided

- 2026-12-08: Lokaler `useState` je Ansicht, beide unabhängig; Vorgaben Prozessliste „an“, Übersicht „aus“ (Owner).

### Open

- keine

Open from 2026-12-08 (Ort des Zustands, aus TASK-137 übertragen) resolved: Redux, lokaler State oder `sessionStorage`; gemeinsame oder getrennte Wahl.
