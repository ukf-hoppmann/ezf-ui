# TASK-117 — Builder: Formular und Formular-Feld per Ziehen umwandeln, ohne Umweg über „Entfernt“

## State

- Goal/Status: Spezifiziert, offen (2026-11-05)
- Next step: Umsetzung in eigener Session
- Open:
  - keine
- Decided:
  - Hauptformular in Feldliste wird Formular-Feld; Unterformular/Formular-Feld auf Linie wird Hauptformular (2026-11-05)
  - Nur mit „Nur ein Eintrag“ zum Hauptformular, sonst gesperrt mit Hinweis (2026-11-05)
  - Erst nur Ziehen, kein Menü „Umwandeln“ (2026-11-05)
  - Task unter STORY-020 (2026-11-05)
- References: `TASK-117_spec.md`, STORY-020, `model/edit.ts` (`formToField`, `fieldToForm`), `dnd/dragData.ts`

State confirmed after entry 2026-11-05 — Umwandeln per Ziehen geklärt (ed13c5b32e64)

## 2026-11-05 — Umwandeln per Ziehen geklärt

### Discussed

- Owner fragt (2026-11-05), ob Formular ↔ Formular-Feld nur über „Entfernt“ geht und wie es per Ziehen direkt ginge.
- Befund: nur über „Entfernt“; Modell (`formToField`, `fieldToForm`) existiert, es fehlen nur Drop-Regeln für aktive Elemente.
- Vorschlag: dieselben Gesten wie bei „Entfernt“ – Hauptformular in die Feldliste, Unterformular oder Formular-Feld auf eine Linie der Hauptformulare. Haken: Ziel ist nur das in der Mitte angezeigte Formular.
- Formular-Feld ohne „Nur ein Eintrag“ zum Hauptformular: erlauben (Einträge in Prozessen unklar) oder sperren. Empfehlung: sperren.
- Zusätzliches Menü „Umwandeln“ (Tastatur): jetzt oder später. Empfehlung: erst nur Ziehen.

### Decided

- Gesten wie vorgeschlagen.
- Nur Formular-Felder mit „Nur ein Eintrag“ werden Hauptformular.
- Erst nur Ziehen, kein Menü.
- Ablage als Task unter STORY-020.
