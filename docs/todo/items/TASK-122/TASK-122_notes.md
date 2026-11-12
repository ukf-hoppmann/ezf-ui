# TASK-122 — Core: UUIDs in Backend-Antworten beim Einlesen klein schreiben

## State

- Goal/Status: Offen, Spec geschrieben; noch nicht umgesetzt.
- Next step: Plan zur Umsetzung vorlegen (Funktion normalizeUuids, Einhängen in createConnection, Tests).
- Open: Backend akzeptiert kleine UUIDs beim Senden? Architekturregel zustimmen lassen. Objektschlüssel mit UUIDs prüfen.
- Decided: UUIDs klein beim Einlesen, zentral im Core, Erkennung am UUID-Muster (2026-11-12).
- References: TASK-120, src/core/api/createConnection.ts, src/plugins/process-manager/SubformField.tsx

State confirmed after entry 2026-11-12 — Ursache und Lösungsweg: Groß-/Kleinschreibung der UUIDs (2100784cc3f4)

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
