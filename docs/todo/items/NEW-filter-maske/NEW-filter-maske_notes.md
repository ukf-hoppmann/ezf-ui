# NEW-filter-maske — molecular-data: Filtermaske für SNV-Daten

## State

- Goal/Status: Aus `STORY-025` abgespalten: Filtermaske und `filterSnvData`; noch keine Spec, keine Tasks (2026-12-04)
- Next step: Thema 3 Filteransicht und Thema 4 Aufbau der Pages klären; dabei `NONE`, CNV- und gnomAD-Schalter entscheiden (2026-12-04)
- Open:
  - Typ `FilterSettings` festlegen: `SnvFilterState.settings` in `molecular-data/types.ts` ist seit `TASK-128` nur `Record<string, unknown>`; der Task, der `filterSnvData` anbindet, legt ihn fest (2026-12-04)
  - Thema 3: Filteransicht bauen (2026-12-04)
  - Thema 4: Aufbau der Pages, auch für die Ergebnistabelle aus `STORY-025` (2026-12-04)
  - Ob CNV- und gnomAD-Schalter anfangs ausgeblendet oder gesperrt sind (Backend antwortet mit 400) (2026-12-04)
  - Wie die Filtermaske ohne `NONE` im Backend (`STORY-010`, offen) arbeitet: warten oder vorerst einen Modus setzen (2026-12-04)
- Decided:
  - Index, Vater und Mutter werden in der Filtermaske aus den geladenen Patienten gesetzt (2026-11-24)
  - Filtereinstellungen und Rollen liegen im Backend (zuletzt angewendete `FilterSettings`); kein Browser-Speicher (2026-11-25)
  - Der Typ `FilterSettings` wird im Task festgelegt, der `filterSnvData` anbindet (2026-12-03)
  - Zurücksetzen mit `POST /filterSnvData` und Body `null` (Backend 0.13.1) (2026-11-30)
  - Eigene Story für die Filtermaske; die Tabelle bleibt in `STORY-025` (2026-12-04)
- References: Story `STORY-025`, `STORY-026`, `STORY-027`; Backend-Repo `EZF-VariantFilter` (`docs/techdocs/interfaces.md`, `docs/development/interfaces/`)

State confirmed after entry 2026-12-04 — Abspaltung aus STORY-025 (f327c987dd60)

## 2026-12-04 — Abspaltung aus STORY-025

### Discussed

- `STORY-025` umfasste Filtermaske und Ergebnistabelle. Der Owner teilt sie: `STORY-025` bleibt für die Tabelle, diese Story ist für den Filter.
- Der Sidebar-Eintrag „Filter“ und das Feature `filter` bestehen seit `TASK-127` (`STORY-026`); sie sind hier nicht mehr zu bauen.
- Aus den Notizen von `STORY-025` gehören hierher: die Rollen in der Filtermaske (2026-11-24), die Ablage der Filtereinstellungen im Backend (2026-11-25), der Reset mit Body `null` und das fehlende `NONE` (2026-11-30), die Festlegung des Typs `FilterSettings` (2026-12-03). Bei `STORY-025` bleiben Spalten, Spaltenschlüssel und der UTF-8-Base64-Filter der Tabelle.
- Backend: `POST /filterSnvData` wertet `FilterSettings` aus und gibt die verbleibenden Varianten zurück; `mode_of_inheritance` ist Pflicht, `NONE` fehlt (Backend `STORY-010`). Die Reihenfolge laden → filtern ist zwingend; `snv_cache_not_found` (404) zeigt, dass geladen werden muss.
- Der Name des Plugins ist `molecular-data` (Ordner `src/plugins/molecular-data/`); der Backend-Name `VariantFilter` steht in Kommentaren und Doku.

### Decided

- Diese Story: Filtermaske, `FilterSettings`, `filterSnvData`, Rollen, Reset, Aufbau der Pages. `STORY-025` (Tabelle) hängt von ihr ab, weil die Tabelle auf der Seite der Maske sitzt.

### Open

- Thema 3 (Filteransicht), Thema 4 (Aufbau der Pages), `NONE`, CNV- und gnomAD-Schalter, Zuschnitt der Tasks und Spec; der Owner entscheidet, wann.
