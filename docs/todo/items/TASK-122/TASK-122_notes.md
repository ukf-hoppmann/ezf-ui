# TASK-122 — Core: UUIDs in Backend-Antworten beim Einlesen klein schreiben

## State

- Goal/Status: Umgesetzt und gemergt, Awaiting confirmation; Prüfung im Browser steht aus.
- Next step: Owner prüft im Browser (Prozess Organoids) und bestätigt; roter Builder-Hover-Test klären.
- Open: Backend akzeptiert kleine UUIDs beim Senden? Objektschlüssel mit UUIDs. Ursache des roten Hover-Tests.
- Decided: UUIDs klein beim Einlesen, zentral im Core, Erkennung am UUID-Muster (2026-11-12). Merge trotz einem vorher roten Test (2026-11-12).
- References: TASK-120, 0aded717, 90d70c27, src/core/api/normalizeUuids.ts, docs/development/architecture/core.md

State confirmed after entry 2026-11-12 — Umsetzung und Merge (cde45bda7701)

## 2026-11-12 — Ursache und Lösungsweg: Groß-/Kleinschreibung der UUIDs

### Discussed

- Fehler: Unterformularfelder fehlen im Formular. SubformField sucht sein Feld per field_id im Baumknoten und gibt null zurück, wenn es keins findet. Baum (getTreeByProcessValueId) liefert UUIDs groß, Formular (getFormById) klein; === schlägt fehl. Seit TASK-120 (66c94c03) kommen Baum und Formular aus getrennten Endpunkten, vorher stammten beide IDs aus derselben Antwort.
- Weitere Stellen mit Vergleich über Quellen: useProvisionalEntries/provisionalEntries (field_id), Cache-Tags in api.ts (persistForm invalidiert `${processValueId}/${form.form_id}`, getForm liefert `${pid}/${formId}` aus dem Baum), im Builder option.value.active (klein) gegen field_id (groß) in fieldInfo.ts und ChildLabelSetting.tsx.
- Optionen: (1) jeden Endpunkt absichern, (2) IDs beim Einlesen klein machen, (3) Vergleichshelper. Ein Helper wird bei Set.has, Map.get, Objektschlüsseln und Tags nicht von selbst benutzt; Normalisieren beim Einlesen macht jeden Vergleich richtig.
- Ort: createPluginApi (Plugin-APIs) oder createConnection.baseQuery (alle Antworten). Der Core deckt alles ab, auch künftige direkte Aufrufer.

### Decided

- Variante 2: UUIDs beim Einlesen klein schreiben, zentral im Core (createConnection.baseQuery), nicht pro Endpunkt (Owner).
- Erkennung an der Form des Wertes (UUID-Muster), nicht an Schlüsselnamen; so sind option.value.active und andere Listen automatisch dabei und Nicht-UUID-IDs bleiben unberührt (Owner: Variante 1 der Erkennung).

### Open

- Akzeptiert das Backend kleingeschriebene UUIDs in gesendeten Anfragen? Mit dem Backend-Team klären; langfristig einheitliche Schreibweise im Backend (EPIC-005).
- Architekturregel für das zentrale Einlesen: braucht die Zustimmung des Owners.
- Objektschlüssel, die UUIDs sind (z. B. unique_field_values): mitnormalisieren? Erst am echten Antwortbeispiel prüfen.

## 2026-11-12 — Umsetzung und Merge

### Discussed

- Umgesetzt und nach devAns gemergt (90d70c27): normalizeUuids im Core, in createConnection eingehängt, Architekturregel core.md 7, Doku, UI-Test mit Baum groß / Formular klein (schlägt ohne Fix fehl).
- Vier seit 0aded717 rote Tests (Vorlagenmenü lädt erst beim Öffnen) angepasst. Ein Test bleibt rot: Builder, Öffnen-Hover-Text (processBuilderLayout). Er war auch ohne diese Änderung rot; der Merge erfolgte auf Anweisung des Owners trotzdem. Ursache vermutlich: nach dem Öffnen des Menüs, das jetzt erst lädt, erscheint der Tooltip wieder; nicht geklärt.
- Der Test zur Vorlagenliste nach dem Speichern (processBuilderEditor) bleibt auch ohne die Auffrischung grün, prüft sie also nur schwach.

### Decided

- Merge trotz einem vorher roten Test (Owner).

### Open

- Im Browser mit echtem Backend prüfen (Organoids: Aliquots, Another Form).
- Akzeptiert das Backend kleine UUIDs beim Senden?
- Objektschlüssel mit UUIDs prüfen.
- Ursache des roten Hover-Tests klären.
