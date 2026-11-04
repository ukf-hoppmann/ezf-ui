# STORY-017 — Vorlagen anlegen, öffnen, bearbeiten und speichern

Stand: 2026-11-03. Entscheidungen und ihre Begründung: Notizen von `TASK-081`
(Themen 1 bis 4, 6, 10). Diese Spec ist der aktuelle Stand; die Tasks
`TASK-091`, `TASK-092`, `TASK-093`,
`TASK-094`, `TASK-095` und `TASK-096`
setzen je einen Abschnitt um.

## 1. Ziel und Abgrenzung

Das Plugin `process-builder` ersetzt den Vorlagen-Editor aus
`src_old/Views/ProcessBuilder`. Man legt eine Vorlage neu an oder öffnet eine
bestehende, bearbeitet Name, Hauptformulare, Unterformulare und Felder samt
Einstellungen und speichert sie.

Nicht in dieser Story: Ziehen und Palette (`STORY-018`), Vorschau
(`STORY-019`), Anzeigen und Wiederherstellen entfernter Elemente
(`STORY-020`), Eingabemuster/Regex (`STORY-016`).

## 2. Grundsätze

- `src_old` legt nur fest, *was* möglich sein muss. Aufbau und Umsetzung sind
  neu; die Altlasten in `docs/development/architecture/migration.md`
  (Abschnitt „Legacy findings“, Zeilen „ProcessBuilder: …“) werden nicht
  übernommen.
- Regel 11: Datenverlust-Schutz (`useUnsavedChanges`, `useNavigateUnguarded`),
  Dialoge und Banner, `useReportError`, `useLogger`, `createPluginApi`,
  `useViewLink` und i18n kommen aus dem Core. Kein `console.log`.
- Test-IDs nach Regel 7 (`process-builder.<element>`, Konstanten in
  `testIds.ts`, über `index.ts` exportiert). Texte in de, en, fr.
- Formular-Engine, Typen und Vorlagenliste nur über die öffentliche API von
  `process-manager`.

## 3. Core: Plugin-Einstellungen (`TASK-091`)

- Regel 6.2 wird umgesetzt: `plugins.<id>.settings` in `plugins.json`
  (Schema `src/core/config/pluginSelection.schema.json`, Typ in
  `src/core/config/types.ts`), ein beliebiges Objekt.
- Die Plugin-Definition (`PluginDefinition` in `src/core/plugins/types.ts`)
  bekommt ein optionales Feld für das JSON-Schema der Einstellungen des
  Plugins, mit Vorgaben (`default`).
- Der Core prüft die Einstellungen beim Laden des Plugins gegen dieses Schema.
  Ungültige Einstellungen machen das Plugin `failed` mit klarer Meldung (wie
  eine ungültige Definition); die App läuft weiter (Regel 3.4; vom Owner
  bestätigt am 2026-11-04). Fehlen sie, gelten die Vorgaben des Schemas.
- Ein Hook des Core liefert einer Komponente die geprüften Einstellungen ihres
  eigenen Plugins (über die Plugin-ID des Kontexts, wie `useFeature`).
- Erweiterungen des Plugin-Vertrags entstehen mit dem ersten echten Nutzer
  (`migration` 3.2); das ist der Builder.
- Doku: `docs/techdocs/configuration.md` (Abschnitt `plugins.json`),
  `docs/techdocs/interfaces.md` (Plugin-Vertrag).

## 4. Plugin und Navigation (`TASK-092`)

- Plugin-ID `process-builder`, Manifest `{"requires": ["process-manager"]}`,
  keine Features. Ist `process-manager` (und damit `patient`) aus, ist der
  Builder aus.
- Eigener Haupt-Tab (`core.main`) mit Sidebar `process-builder.<Tab-Name>`;
  vorerst ein Sidebar-Eintrag mit der Seite des Editors. Kein Slot im
  ProcessManager.
- Wer den Builder nutzen darf, steuert allein die Config: wo er eingeschaltet
  ist, darf er genutzt werden; sonst ist er nicht sichtbar. Keine Rollen.
- Einstellung `nameSeparator` (Text, nicht leer, Vorgabe `|$|`): der Trenner
  der Namen (Abschnitt 5.4).
- `configs/plugins.example.json` bekommt den Builder (abgeschaltet).
- Namen vorerst nach Vorschlag: Tab `templates` („Vorlagen“), Sidebar-Eintrag
  `editor` („Editor“). Der Aufbau der Routen und Einhängepunkte wird in der
  Story `NEW-routen-neu-denken` mit dem Owner neu gedacht; was dort
  entschieden wird, kann Tab und Eintrag des Builders später ändern.
- Welche Zeichenkette als Trenner am besten passt, wird später überlegt. Ein
  Wechsel ändert beim nächsten Speichern die Namen aller Elemente einer
  Vorlage.

## 5. Vorlagenmodell (`TASK-093`)

Reine Funktionen ohne React, jede einzeln getestet (Test zuerst). Sie nehmen
eine Vorlage und geben eine neue zurück.

### 5.1 Typ

- Die Vorlage ist ein Prozess mit seinen Hauptformularen und allen Feldern,
  inaktive eingeschlossen, aufgebaut aus den exportierten Typen von
  `process-manager` (`Process`, `Form`, `FormField`, `FieldOption`,
  `EnumOption`, `FieldType`).
- Ein Subformular-Feld (`field_type: "form"`) hat genau ein Unterformular
  (`child_forms` mit einem Eintrag). Verschachtelung ohne Grenze.

### 5.2 Erzeugen

- Eigenes Modul ohne React für neue Vorlage, Formular, Feld, Option; IDs per
  `uuid` im Frontend.
- Neue Vorlage: leerer Name, ein leeres Hauptformular.
- Neues Subformular-Feld: sofort mit leerem Unterformular.
- `created_at` und `changed_at` werden nicht gesetzt und nicht gesendet; das
  Backend setzt sie.

### 5.3 Änderungen

Mindestens: Formular hinzufügen, umbenennen, entfernen; Feld eines Typs an
einer Stelle eines Formulars einfügen (eine Funktion für „+ Feld“ und
Palette); Feld-Label und Einstellungen ändern; Option hinzufügen, umbenennen,
deaktivieren, aktivieren; Feld entfernen und wiederherstellen; Feld in ein
anderes Formular verschieben (auch reaktivierend); Felder, Hauptformulare und
Optionen umsortieren.

- Entfernen setzt `active: false`, gelöscht wird nie. Am Hauptformular hängen
  seine Felder, am Subformular-Feld sein Unterformular; beim Wiederherstellen
  kommen sie mit.
- Der Feldtyp ist nach dem Anlegen fest.
- Alle Änderungen sind auch an Vorlagen erlaubt, die schon in Prozessen
  benutzt werden (umbenennen, umsortieren, entfernen = deaktivieren, Neues
  hinzufügen, verschieben); das Deaktivieren schützt die Daten.
- Verschieben: ein Subformular-Feld nimmt sein Unterformular mit; kein Feld in
  sein eigenes Unterformular oder darunter; Ziel ist ein aktives Formular; das
  Feld landet am Ende.
- Reihenfolge ohne `-1`: alle Elemente behalten ihre Reihenfolge
  (`form_position`, `field_order`, `position` der Optionen), auch inaktive.
  Listen filtern nach `active` und sortieren. Vor dem Senden werden die
  aktiven fortlaufend nummeriert, inaktive behalten ihre Position; ein
  wiederhergestelltes Element kommt so an seinen alten Platz.

### 5.4 Namen

- `form_name` und `field_name` sind Pfade, eindeutig im Projekt, und werden
  vor jedem Speichern aus den aktuellen Labels neu gebildet:
  `Prozessname<T>Formular-Label<T>…<T>Feld-Label`, `<T>` = Einstellung
  `nameSeparator`.
- Unterformular: Namensteil `<Feld-Label>_child_form`; sein `form_label` ist
  das Label des Subformular-Felds.
- Das Backend ordnet über IDs zu; Umbenennen ist gewollt.

### 5.5 Prüfung vor dem Speichern

Liefert je betroffenem Element (ID) den Grund; bei Fehlern wird nicht
gespeichert:
- Name der Vorlage oder ein Label leer;
- Trenner in Name oder Label;
- zwei Geschwister (Formulare einer Ebene, Felder eines Formulars) mit
  gleichem Label, also gleichem Namen.

Das Backend prüft zusätzlich.

Zusätzlich sperren die Eingabefelder für den Namen der Vorlage und alle Labels
den Trenner schon bei der Eingabe, mit kurzem Hinweis am Feld (Abschnitte 7
und 8). Die Prüfung beim Speichern fängt Vorlagen ab, die ihn schon enthalten.

## 6. Laden und Speichern (`TASK-094`)

- Eigene API `process-builder.api` mit `createPluginApi`.
- Laden: eine Abfrage setzt die ganze Vorlage samt inaktiver Elemente aus den
  bestehenden Endpunkten zusammen (`getProcessById` mit
  `template=true&includeInactives=true`, Formulare und Unterformulare wie im
  alten `ProcessTemplateLoader` mit `fullTemplate`). Später liefert der
  erweiterte `getProcessTree` den ganzen Prozess bzw. die Vorlage; dann wird
  nur das Innere der Abfrage ersetzt.
- Auswahl einer bestehenden Vorlage über `TemplatePicker` von
  `process-manager`; „Neu“ beginnt eine leere Vorlage.
- Speichern: `POST persistProcessTemplate`, Körper eine Liste mit der einen
  Vorlage, Namen nach 5.4 gebildet, Reihenfolge nach 5.3 nummeriert. Leere
  Antwort = gespeichert; Antwort mit Inhalt (`userMessage`,
  `detailedMessage`) = abgelehnt. Ergebnis typisiert („saved“ / „rejected“).
- Nach dem Speichern lädt `process-manager` seine Vorlagenliste neu
  (Tag `TemplateList`), über eine kleine Erweiterung seiner öffentlichen API.
- Arbeitszustand: ein Hook `useTemplateDraft()` mit einem Kontext hält den
  Entwurf, bietet die Funktionen aus 5 als Aktionen an und weiß, ob er vom
  geladenen Stand abweicht. Der Entwurf lebt nur in der Seite (nicht im Store,
  nicht im Browser-Speicher). Keine Arbeitskopie, kein Navigationsstapel.
- URL (Ansichts-Parameter): `template=<process_id>` oder `template=new`, nach
  dem ersten Speichern ersetzt durch die ID (`useNavigateUnguarded`, ohne
  Rückfrage); `form=<form_id>` für das offene Formular, auch für
  Unterformulare. Neuladen öffnet Vorlage und Formular im gespeicherten Stand.

### 6.1 Meldungen und Fehler (alles über den Core)

| Fall | Weg |
|---|---|
| Prüfung vor dem Speichern schlägt fehl (5.5) | nichts senden; betroffene Elemente im Baum und in der Feldliste markiert; kurzer Warn-Banner (Ereignis), wie beim ProcessManager |
| Gespeichert | kurzer Erfolgs-Banner (Ereignis) |
| Backend lehnt ab (fachlich) | Dialog `modals.alert` mit `userMessage` und `detailedMessage`; kein Log (Art A in `interfaces.md`, „reportError“) |
| Kommunikation fehlgeschlagen (nicht erreichbar, 500, Timeout) | `useReportError` (Art B); 401/407 und Verbindungsverlust behandelt die Verbindung des Core |
| Ungespeicherte Änderungen | `useUnsavedChanges(dirty, { message, scope: "query" })`: der Core fragt vor Wechsel von Tab, Sidebar-Eintrag, Adresse, Vorlage („Neu“, „Öffnen“) und beim Neuladen. Formularwechsel innerhalb der Vorlage mit `useNavigateUnguarded()` ohne Rückfrage. Kein eigener Schutz im Builder. |

## 7. Baum und Formulare (`TASK-095`)

- Aufbau wie der ProcessManager: links der Baum, rechts der Editor des
  gewählten Formulars. Kein Stepper.
- Eigener Baum des Builders auf `SimpleTreeView` (`@mui/x-tree-view`, frei);
  nicht `ProcessTreeView` des ProcessManagers, weil der Builder Ablageziele
  braucht (`STORY-018`).
- Knoten: aktive Hauptformulare nach Position; darunter je Subformular-Feld
  sein Unterformular, benannt wie das Feld, rekursiv. Ein Klick setzt `form`.
- Name der Vorlage, Label des gewählten Hauptformulars bearbeiten (Trenner bei
  der Eingabe gesperrt, Abschnitt 5.5); Formular
  hinzufügen (am Ende), entfernen (deaktivieren). Unterformulare haben kein
  eigenes Label-Feld.

## 8. Feldliste und Eigenschaftsbereich (`TASK-096`)

- Variante C (Mockup: https://claude.ai/artifact/RCkwEkb5GAYbt3485qBHTJ):
  rechts im Editor die Feldliste (Zeile mit Typ, Label, Kurzinfos wie
  „Pflicht“, „Eindeutig“), daneben der Eigenschaftsbereich des gewählten
  Felds.
- Die Einstellungen eines Felds sind eine eigenständige Komponente (Box), die
  nicht weiß, wo sie hängt; ein späterer Wechsel zu Variante B (aufklappen
  unter der Zeile) ist nur ein Umhängen.
- „+ Feld“ mit Menü der Feldtypen (`str`, `integer`, `float`, `date`,
  `datetime`, `enum`, `bool`, `form`) ruft dieselbe Funktion wie später die
  Palette; das Feld kommt hinter das gewählte oder ans Ende.
- Einstellungen:

| Feldtyp | Einstellungen |
|---|---|
| alle | Label (Trenner bei der Eingabe gesperrt, Abschnitt 5.5), Pflichtfeld (`required_field`), entfernen |
| alle außer `form` | eindeutiger Wert (`unique_fieldvalue`) |
| `bool` | Voreinstellung Ja, Nein oder keine (`bool_preset_true`/`bool_preset_false`) |
| `enum` | Optionen hinzufügen, umbenennen, deaktivieren, aktivieren; nie löschen |
| `date`, `datetime` | Höchstdatum: ein Datum oder „heute“ (`restriction_dateField_min_date`) |
| `form` | „nur ein Eintrag“ (`single_child_formvalue`); „Label des Eintrags“ (`child_formvalue_label`): Liste der Felder des Unterformulars mit Häkchen und Vorschau des Labels; Reihenfolge = Feldreihenfolge, verbunden mit „ - “ |

- Regex-Sperre und -Prüfung sind nicht Teil dieser Story (`STORY-016`).

## 9. Betroffene Stellen

- `src/core/config/`, `src/core/plugins/` (Abschnitt 3)
- `src/plugins/process-builder/` (neu)
- `src/plugins/process-manager/index.ts`, `api.ts` (Neuladen der Vorlagenliste)
- `src/app` (Katalog), `configs/plugins.example.json`
- `docs/techdocs/architecture.md`, `interfaces.md`, `configuration.md`

## 10. Abnahme

1. Mit eingeschaltetem Builder erscheint sein Tab, ohne ihn nicht; mit
   abgeschaltetem ProcessManager ist der Builder aus und die App läuft.
2. Eine neue Vorlage mit Hauptformularen, einem Unterformular (auch
   verschachtelt) und Feldern aller Typen samt Einstellungen lässt sich anlegen
   und speichern; danach erscheint sie im ProcessManager unter „Neuer Prozess“.
3. Eine bestehende Vorlage lässt sich öffnen, ändern und speichern; Neuladen
   zeigt den gespeicherten Stand am selben Formular.
4. Leere oder doppelte Labels und der Trenner in einem Label verhindern das
   Speichern mit Markierung und Warn-Banner.
5. Ungespeicherte Änderungen lösen beim Verlassen, bei „Neu“, „Öffnen“ und beim
   Neuladen die Rückfrage des Core aus, nicht beim Formularwechsel.
6. Alle Tests laufen; `tsc` und `eslint` ohne Fehler.
