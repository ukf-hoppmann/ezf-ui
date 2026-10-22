# STORY-014 — Spec: Unterformulare anlegen und kopieren

Grundlage: Notizen von EPIC-002 (2026-10-22) und Spec von STORY-013, auf
deren Baum, Engine, URL und Speichern diese Story aufbaut. Vorbild im alten
Code: `src_old/Views/PatientManager/DetailView/ProcessManager/FieldComponents/RecursiveForms/`.
Der Unterformular-Stapel aus `src_old` (`BaseRecursiveFormApi`,
`ProductiveRecursiveFormApi`, Breadcrumbs) entfällt: Navigation und Position
übernimmt der Baum.

## Ziel

Unterformular-Einträge lassen sich anlegen und kopieren, wie in `src_old`, aber über den Baum aus STORY-013.

## Begriffe

- Unterformular-Feld: Feld vom Typ `form` in einem Formular, mit
  `child_form_id` (Vorlage der Einträge) und Feld-Optionen.
- Eintrag: ein gespeichertes oder vorläufiges Formular unter einem
  Unterformular-Feld, mit eigener `form_value_id` und
  `parent_form_value_id`.
- Option `single_child_formvalue`: höchstens ein Eintrag.
- Option `child_formvalue_label` mit `value.active` (Liste von Feld-IDs):
  Beschriftung des Eintrags aus diesen Feldwerten, siehe „Beschriftung“.

## Anlegen (TASK-070)

- Ein neuer Eintrag entsteht aus der Vorlage (`getFormById` mit
  `template=true`, `pid=<process_id>`, `fid=<child_form_id>`), bekommt im
  Frontend eine neue `form_value_id` und die `form_value_id` des
  Elternformulars als `parent_form_value_id`; Ja/Nein-Voreinstellung wie bei
  Hauptformularen.
- Ein Eintrag lässt sich nur unter einem gespeicherten Elternformular anlegen
  (wie in `src_old`); sonst erklärt ein Dialog des Cores (`modals`, wie
  `openAlert` in `src_old`), dass zuerst gespeichert werden muss.
- Bei `single_child_formvalue` ist Anlegen nur möglich, solange kein Eintrag
  existiert; sonst führt die Aktion zum vorhandenen Eintrag.
- Der neue Eintrag hängt als vorläufiger, ungespeichert markierter Knoten im
  Baum, wird gewählt (`form=<form_value_id>`) und verschwindet beim
  Verwerfen.
- Die reinen Baum-Funktionen dafür (vorläufigen Knoten unter einem
  Unterformular-Feld einhängen und wieder entfernen) entstehen hier; TASK-066
  baut nur den Baum und das Finden von Knoten.
- Speichern über `persistRecursiveProcessForm/` mit `is_new: false` und dem
  Eintrag als `child_form`; Validierung, Markierung, Banner und Fehlerdialoge wie in STORY-013.
  Erfolg nur bei leerer Antwort (in `src_old` meldete `saveChildForm`
  fälschlich Erfolg auch bei Fehlern). Danach wird das Gerippe neu geladen
  und der Eintrag über seine `form_value_id` wiedergefunden.
- Wie das Unterformular-Feld im Formular selbst aussieht (bisher Auswahlfeld
  mit allen Einträgen und „Neu“), wird in TASK-070 mit dem Owner geklärt und
  dann hier eingetragen. Fest steht: Es bietet mindestens „Neuer Eintrag“ und
  den Sprung zu den Einträgen im Baum.

## Kopieren (TASK-071)

- Ein Eintrag lässt sich kopieren, außer unter `single_child_formvalue`. Die
  Kopie bekommt eine neue `form_value_id`, behält das Elternformular und die
  Feldwerte; ihre eigenen Unterformular-Felder sind leer. Sie ist vorläufig
  und ungespeichert wie ein neuer Eintrag.

## Beschriftung

- Der Baum zeigt für jeden Eintrag das fertige Anzeige-Label aus dem Gerippe
  (STORY-013, TASK-066): ohne `child_formvalue_label` „Label : Datum“, mit
  der Option aus den gewählten Feldwerten. Diese Story bildet keine
  Beschriftung selbst.
- Ein neuer oder kopierter Eintrag hat bis zum Speichern noch kein Label aus
  dem Gerippe; der vorläufige Knoten zeigt das Label des Unterformular-Felds
  mit dem Zusatz „neu“. Nach dem Speichern kommt das Label mit dem neu
  geladenen Gerippe.
- Einträge eines Felds stehen nach `created_at` sortiert, die neuesten oben.

## Test-IDs und Tests

- Test-IDs nach Regel 7 im Namensraum `process-manager` (z. B. für „Neuer
  Eintrag“, „Kopieren“, Knoten über ihren Schlüssel).
- Reine Funktionen (vorläufigen Knoten einhängen und entfernen, Kopie
  erzeugen) mit Vitest, Test zuerst; Komponenten mit
  Vitest/Testing Library.

## Gesamtablauf der Story

1. In einem gespeicherten Formular einen Eintrag anlegen, ausfüllen,
   speichern: er steht im Baum und bleibt gewählt.
2. Neuen Eintrag anlegen und verwerfen: er verschwindet.
3. Eintrag kopieren und speichern: zwei Einträge mit gleichen Werten.
4. Feld mit „nur ein Eintrag“: kein zweiter möglich.
5. Mehrere Einträge eines Felds: der Baum zeigt je ihr Label aus dem
   Gerippe, die neuesten oben.

## Nachweis

Die Abschlusskriterien von STORY-014, TASK-070 und TASK-071.
