# TASK-061 — Warnungen zu Features: Banner und Log ans Backend

## State

Spec steht (TASK-061_spec.md), keine offenen Fragen. Entschieden: ein gemeinsamer Banner mit je einer Zeile pro Plugin (Wortlaut de, en, fr in der Spec), Backend-Log je Plugin; Regel 10.3 neu gefasst. Umsetzung nicht begonnen.

State confirmed after entry 2026-10-22 — Wortlaut des Banners (dc106703d64f)

## 2026-10-22 — Prüfung vor der Umsetzung

### Discussed

- Prüfung des Ist-Stands vor der Umsetzung (2026-10-22): Code durchgesehen, Spec angelegt. banners ist global nutzbar und wird beim Abmelden geleert; Backend-Log nimmt standardmäßig ab warn, daher gehen auch die Hinweise zu nicht eingetragenen Features als warn.

### Open

- Ein gemeinsamer Banner oder je Plugin einer? Vorschlag: ein gemeinsamer.
- Wortlaut der Texte (de, en, fr).

## 2026-10-22 — Ein gemeinsamer Banner oder einer je Plugin

### Discussed

- Beispiel: Tippfehler bei process-manager (overview-tabel) und process-reports (summry).
- A: ein gemeinsamer Banner mit je einer Zeile pro Plugin (Empfehlung). B: ein Banner je Plugin, bei mehreren Fehlern unruhig.
- Der Owner will Regel 10.3 überdenken: sie sei falsch angekommen. Herkunft: TASK-055, Thema 4 (2026-10-21), dort ging es um bleibende Zustands-Banner, die sehr selten sein sollen; 10.3 wurde aber als "Banner sind selten" allgemein formuliert. Gemeint ist: Banner geben nicht wichtige, aber für den Nutzer gute Infos (etwa Speichern erfolgreich), sollen aber nicht jeden Schritt protokollieren, damit nicht ständig ein Banner oben steht; bleibende Banner sind extrem selten.

### Decided

- A (Owner): ein gemeinsamer Banner; das Backend-Log bekommt je Plugin einen eigenen Eintrag.

### Open

- Wortlaut von Titel und Text (de, en, fr).
- Regel 10.3 neu fassen (Vorschlag liegt dem Owner vor, Freigabe steht aus).

## 2026-10-22 — Regel 10.3 neu gefasst

### Discussed

- Vorschlag: Banner geben nützliche, aber nicht wichtige Informationen und protokollieren nicht jeden Schritt; nur bleibende Zustands-Banner sind extrem selten.

### Decided

- Regel 10.3 in architecture.md und der Satz in interfaces.md (Abschnitt Banner) sind im Sinne des Owners neu gefasst (Owner: "ja so").

### Open

- Wortlaut von Titel und Text (de, en, fr).

## 2026-10-22 — Wortlaut des Banners

### Discussed

- Vorschlag in de, en und fr mit Titel "Unbekannte Funktionen in der Konfiguration" und Text mit der Liste der unbekannten Einträge je Plugin; Schwere warning, schließbar, ohne Selbstschließen (die Config wird nur beim Start gelesen, der Zustand endet erst mit dem Neuladen).

### Decided

- Wortlaut wie vorgeschlagen (Owner: "passt"); steht in der Spec.
