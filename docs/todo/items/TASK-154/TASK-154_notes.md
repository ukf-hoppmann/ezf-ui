# TASK-154 — Varianten als Paper, konfigurierbar, mit Seiten

## State

- Goal/Status: Abgeschlossen; vom Owner bestätigt (2026-12-15)
- Next step: keiner; Folgetasks `TASK-155` ff. (2026-12-15)
- Open:
  - Zusätze zur Spec (4. Parameter von `formatValue`, weitere Test-IDs und Texte, Standardwerte nicht in der URL) bestätigen lassen (2026-12-15)
- Decided:
  - Task vom Owner bestätigt, damit auch die Zusätze zur Spec (2026-12-15)
  - `public/plugins.json` schaltet das Feature `variants` ein (Owner, 2026-12-15)
  - Die Zustandstabelle im Scope `molecular-data` steht mit Freigabe vom 2026-12-15 (Kopfkommentar der Datei); danach umgesetzt (2026-12-15)
  - `formatValue` erhält einen vierten Parameter `yesNo` mit den Wörtern „ja“/„nein“, damit der Text aus den i18n-Texten kommt und nicht im Code steht (Regel 6.1 des Scopes `core`) (2026-12-15)
  - Test-IDs über die Spec hinaus: `variantsPaginationBottom`, `variantsPageSizeBottom`, `variantsPagePrevious`/`Next` (und `…Bottom`), `variantsNone`, `variantsToFilter`, `variantsLoading`, `variantsFailed`, `variantsRetry`; nötig, weil Tests nach Regel 7.3 keine Ersatz-Selektoren nutzen dürfen (2026-12-15)
  - Zusätzliche Texte: `variants.loading`, `variants.loadError`, `variants.pagination.*` (2026-12-15)
  - Seite und Größe stehen in der URL nur, wenn sie vom Standard (1, 25) abweichen (2026-12-15)
  - Der Base64-Wert von `filter` wird URL-kodiert, weil `+` sonst als Leerzeichen gelesen würde; der Adapter bleibt unverändert (2026-12-15)
  - Eindeutigkeit der Slot-`id` prüft das Schema nicht (JSON-Schema kann das nicht); sie ist dokumentiert (2026-12-15)
- References: Spec TASK-154_spec.md; Story STORY-025; Scope `plugins/molecular-data`; Katalog `interfaces/plugins/molecular-data.md`

State confirmed after entry 2026-12-15 — Bestätigung (fc1e922e87f1)

## 2026-12-15 — Umsetzung und Abweichungen

### Discussed

- Umsetzung in sechs Schritten nach Plan des Owners. Schritt 1 (Typen und Endpunkte) wurde mit der Implementierung vor den Tests geschrieben, nicht umgekehrt; die Tests folgten unmittelbar und decken die Spec ab. Die Schritte 2 bis 5 begannen mit den Tests.
- In der Notiz von `STORY-025` steht die Freigabe der Zustandstabelle noch als offen; die Scope-Datei nennt sie als am 2026-12-15 freigegeben. Es wurde der Scope-Datei gefolgt.
- Beim Seitenwechsel bleibt die vorige Seite sichtbar, bis die nächste da ist; ist die Seite größer als die letzte, springt die Seite per `replace` auf die letzte.

### Decided

- Siehe Kopf: Zusätze zur Spec, jeweils klein und ohne Änderung des Verhaltens aus der Spec (Entscheidung durch mich als Umsetzer, Bestätigung des Owners offen).

### Open

- Die Zusätze zur Spec (siehe Kopf).

## 2026-12-15 — `variants` in `public/plugins.json`

### Discussed

- Die Spec nennt nur `plugin.json` und `configs/plugins.example.json`; ohne Eintrag in `public/plugins.json` wäre die Seite in der Entwicklung aus.

### Decided

- Das Feature `variants` wird in `public/plugins.json` eingeschaltet (Owner).

## 2026-12-15 — Bestätigung

### Decided

- Der Owner bestätigt TASK-154 als `Completed`; die Zusätze zur Spec bleiben wie umgesetzt.
