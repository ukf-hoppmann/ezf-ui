# TASK-096 — Builder: Feldliste und Eigenschaftsbereich

## State

- Goal/Status: Umgesetzt und geprüft (Unit- und Integrationstests, `tsc`, `eslint`, Doku); wartet auf Bestätigung durch den Owner (2026-11-04).
- Next step: Owner bestätigt; danach Abnahme von `STORY-017` (Spec Abschnitt 10) durchgehen.
- Open:
  - Optik in einem echten Browser nicht geprüft; alle Tests laufen in jsdom (2026-11-04)
  - Backend-Formen weiter nicht gegen ein echtes Backend geprüft (2026-11-04)
- Decided:
  - Aufbau wie in der Spec: `FieldsEditor` (Liste links, Eigenschaften rechts), `FieldList` (reine Darstellung), `FieldSettings` (Box mit nur `fieldId` als Prop, kennt ihren Ort nicht) (2026-11-04)
  - Das gewählte Feld ist lokaler Zustand der Ansicht, kein Adress-Parameter; ein anderes Formular beginnt ohne gewähltes Feld (2026-11-04)
  - „+ Feld“ fügt hinter dem gewählten Feld ein, sonst ans Ende, und wählt das neue Feld; derselbe `insertField` wie später die Palette (2026-11-04)
  - Höchstdatum: Keines, Heute oder ein Datum; „Datum“ setzt zuerst das heutige Datum als Wert (2026-11-04)
  - Auswahlmöglichkeiten: inaktive bleiben gedimmt in der Liste, der Knopf schaltet zwischen aktiv und inaktiv; ein leeres Neu-Feld wird ignoriert (2026-11-04)
  - „Label des Eintrags“: Häkchen an den aktiven Feldern des Unterformulars; gespeichert in der Reihenfolge der Felder, Vorschau mit ` - ` verbunden; abgewählte Felder wandern in `value.inactive` wie in `src_old` (2026-11-04)
  - Gesendet werden aktive Elemente vor inaktiven; die Reihenfolge steht in den Positionen, nicht in der Liste (2026-11-04)
- References: Spec STORY-017 (Abschnitt 8); `src/plugins/process-builder/FieldsEditor.tsx`, `FieldList.tsx`, `FieldSettings.tsx`, `BoolPresetSetting.tsx`, `EnumOptionsSetting.tsx`, `MaxDateSetting.tsx`, `ChildLabelSetting.tsx`, `model/fieldInfo.ts`; Tests `tests/implementation/integration/app/plugins/processBuilderFields.test.tsx`, `tests/implementation/unit/plugins/process-builder/model/fieldInfo.test.ts`

State confirmed after entry 2026-11-04 — Umsetzung und Entscheidungen (cadfc4b34e37)

## 2026-11-04 — Umsetzung und Entscheidungen

### Discussed

- Wo das gewählte Feld lebt: Adresse oder lokaler Zustand. Die Spec nennt nur `template` und `form` als Parameter; ein weiterer Parameter wäre eine neue Entscheidung. Gewählt: lokal.
- Wie ein Wechsel zu Variante B (Aufklappen unter der Zeile) möglich bleibt: `FieldSettings` bekommt nur `fieldId` und liest den Entwurf selbst.
- Wie „Datum“ beim Höchstdatum ohne Wert startet: mit dem heutigen Datum, damit das Feld nie leer gespeichert wird.

### Decided

- Siehe Kopf.
- Tests: Die reinen Funktionen für das Lesen der Einstellungen wurden vor dem Code geschrieben; die Integrationstests der Oberfläche vor den Komponenten (nicht einzeln rot gelaufen). Ein Rundlauf-Test baut eine Vorlage mit allen acht Typen und Einstellungen, übersetzt sie ins Backend-Format und liest sie zurück: das Ergebnis ist gleich.

### Open

- Siehe Kopf.
