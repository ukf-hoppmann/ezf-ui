# TASK-121 — Datenmodell Feld-Optionen mit Attributen

Stand 2026-12-14, Quelle: `EZF-Backend`, Branch `Development` (Plugin `ProcessTracker`).

## Tabellen

```mermaid
erDiagram
    fields ||--o{ field_field_options : "field_id"
    field_options ||--o{ field_field_options : "field_option_id"
    field_options ||--o{ field_option_attributes : "field_option_id"
    form_fields ||--o{ form_field_options : "form_field_id"
    field_options ||--o{ form_field_options : "field_option_id"
    forms ||--o{ form_fields : "form_id"
    fields ||--o{ form_fields : "field_id"

    field_options {
        uuid id PK
        varchar option_name "global eindeutig, klein"
        bit active
        uuid created_by
    }
    field_field_options {
        uuid field_option_id FK
        uuid field_id FK
        bit active "Wert true/false"
        datetime changed_at
    }
    form_field_options {
        uuid form_field_id FK
        uuid field_option_id FK
        bit active
    }
    field_option_attributes {
        uuid id PK
        uuid field_option_id FK
        varchar_256 option_attribute "JSON: attribute"
        bit active
        uuid created_by
    }
```

`field_option_attributes` hängt nur an `field_options`. Es gibt keinen Bezug
zu Feld oder Formularfeld: Ein Attribut gilt für jedes Feld mit dieser Option
(offen, siehe Notizen).

## JSON (Vorlage, `getTreeByProcessId` / `persistProcessTemplate`)

```mermaid
classDiagram
    class Template { process_id; process_name; forms[] }
    class Form { form_id; form_name; form_fields[] }
    class Field { field_id; field_name; field_type; active; enum_options[]; field_options[]; child_forms[] }
    class FieldOption { id; option; active; value; attributes[] }
    class OptionValues { active string[]; inactive string[] }
    class FieldOptionAttribute { id; active default true; attribute max 256 }
    Template --> Form
    Form --> Field
    Field --> FieldOption
    FieldOption --> OptionValues : nur child_formvalue_label
    FieldOption --> FieldOptionAttribute
```

```json
{
  "field_id": "…",
  "field_type": "date",
  "field_options": [
    {
      "id": "…",
      "option": "max_fieldvalue",
      "active": true,
      "attributes": [
        { "id": "…", "active": true, "attribute": "today" }
      ]
    }
  ]
}
```

Regeln beim Speichern: `attributes` fehlt/`null` = unverändert, `[]` =
löschen, gefüllt = Menge ersetzen. `attribute` ist ein String; `id` UUID oder
leer (wird erzeugt); `active` Boolean, Standard `true`. Nur Objekte.
