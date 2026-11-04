# TASK-104 — Kopfzeile und Formulartitel

Stand: 2026-11-04. Auszug aus der Spec von `TASK-099` (Abschnitte 2, 3, 5);
Entscheidungen und Gründe dort und in den Notizen von `TASK-099`.
Erster Task von `STORY-022`; danach `TASK-105`, dann `TASK-106`.

## 1. Ziel

Die Bearbeitungsseite des Builders bekommt eine schlanke Kopfzeile über der
ganzen Seite, und der Formularname wird zum Titel des Formulars. Die breiten
Felder „Name der Vorlage“ und „Label des Formulars“ und der rote Knopf
„Formular entfernen“ entfallen.

## 2. Voraussetzung

- `TASK-101` und `TASK-102` (Vorschau, `STORY-019`) sind zusammengeführt. Sie
  ändern dieselbe Seite und bringen den Umschalter „Bearbeiten | Vorschau“
  mit. Vor dem Plan den aktuellen Stand von
  `src/plugins/process-builder/pages/EditorPage.tsx` lesen.

## 3. Kopfzeile

```
[Vorlagenname, direkt bearbeitbar]  [Neu] [Öffnen ▾]      [Bearbeiten | Vorschau]  ● ungespeichert  [Speichern]
```

- Eigene Komponente (z. B. `TemplateHeader`) statt der lokalen Funktion
  `Toolbar` in `EditorPage.tsx`; sie steht über allen Spalten und lässt sich
  später ohne neue Logik verschieben.
- Links der Name der Vorlage als Titel, direkt bearbeitbar (sieht aus wie ein
  Titel, wird beim Klick zum Eingabefeld). Ersetzt das Feld „Name der
  Vorlage“ (`LabelTextField` mit `processBuilderTestIds.nameField`). Prüffehler
  (leer, Trenner) erscheinen am Titel wie bisher am Feld.
- Daneben zwei schlanke Knöpfe: „Neu“ und „Öffnen ▾“ (`TemplatePicker` des
  ProcessManagers mit Pfeil als `endIcon`). Kein Menü „Vorlage ▾“, keine
  Änderung an der öffentlichen API von `process-manager`.
- Rechts der Umschalter „Bearbeiten | Vorschau“ (aus der bisherigen
  Knopfleiste umgezogen, Verhalten nach `STORY-019` unverändert), bei
  ungespeicherten Änderungen der Hinweis „ungespeichert“, dann „Speichern“
  (einziger hervorgehobener Knopf).
- Verhalten von Neu, Öffnen, Vorschau und Speichern bleibt gleich
  (Rückfragen, Fehleranzeige, Adresse).
- Die Kern-Seitenleiste bleibt (`layout: { sidebar: true }`).

## 4. Formulartitel in der Mitte

- Bei einem Hauptformular ist der Formularname der Titel über der Feldliste,
  direkt bearbeitbar wie der Vorlagenname. Ersetzt `FormLabelField` im
  `FormEditorPanel`. Prüffehler am Titel.
- Daneben ein Menü ⋯ mit „Formular entfernen“ (gleiche Aktion
  `actions.removeForm`); der rote Knopf entfällt.
- Ein Unterformular hat kein eigenes Label: Titel ist das Label seines
  Felds, nicht bearbeitbar, mit dem bisherigen Hinweis; kein Menü ⋯.
- Bearbeitbarer Titel von Vorlage und Formular nutzt dieselbe Komponente.

## 5. Nicht anfassen

- Spaltenaufbau, Feldliste, Einstellungen, Palette, Knöpfe „+ Formular
  hinzufügen“ und „+ Feld“: kommen in `TASK-105` und `TASK-106`.
- Logik von Speichern, Laden und Vorschau.

## 6. Abnahme

1. Kopfzeile wie in Abschnitt 3; Neu, Öffnen, Vorschau und Speichern
   verhalten sich wie vorher.
2. Vorlagen- und Formularname sind im Titel bearbeitbar; Prüffehler am Titel.
3. „Formular entfernen“ im Menü ⋯; Unterformulare ohne Menü.
4. Alte Felder und der rote Knopf sind weg; Tests angepasst und grün;
   Texte in de, en, fr; Test-IDs nach Regel 7.
5. Sichtprüfung in Hell und Dunkel.
