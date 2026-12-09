# TASK-144 — Spec: Knopf und JSON-Ansicht der Vorlage

## Umfang

Nur das Plugin `process-builder`. Voraussetzung: TASK-143
(eigene Knöpfe und volle Höhe im Core-Dialog). Die Speicherlogik
(`templateToRequest`, `useTemplateSave`) wird nur gelesen, nicht geändert.
Nicht im Umfang: Bearbeiten im Dialog, Speichern, Einfügen von JSON,
Selenium-Abläufe (dafür ist STORY-012 zuständig).

## Was angezeigt wird

- Das Speicherformat, also der Body von `persistProcessTemplate`:
  `templateToRequest(template, nameSeparator)` mit dem aktuellen Entwurf aus
  `useTemplateDraft` und dem Trenner aus `useProcessBuilderSettings`. Das ist
  genau das, was beim Speichern ans Backend und in die DB geht, auch mit
  ungespeicherten Änderungen und mit entfernten Elementen (`active: false`).
- Der Stand beim Öffnen; während der Dialog offen ist, kann der Entwurf
  nicht geändert werden.
- Hat der Entwurf Probleme (leere oder doppelte Namen), wird trotzdem
  angezeigt, was `templateToRequest` liefert.

## Knopf

- Im Fuß der linken Spalte (`EditorFooter`), unter „Speichern“, als
  unauffälliger Knopf (z. B. Symbol `DataObject` mit Text „JSON“) mit
  Hinweis-Tooltip wie die anderen Knöpfe dort (`HintTooltip`).
- Immer sichtbar und aktiv, solange der Editor eine Vorlage zeigt, im
  Bearbeiten- wie im Vorschau-Modus und auch während des Speicherns.
- `EditorFooter` bekommt nur einen weiteren Callback; das Öffnen des Dialogs
  liegt in der Bearbeitungsseite bzw. einem eigenen Hook der neuen Komponente.

## Dialog

- `modals.confirmWithBody` mit `maxWidth: "xl"`, `height: "full"`.
- Titel: „Vorlage als JSON – <Name der Vorlage>“.
- Knöpfe (`actions`): rechts „JSON kopieren“ (`closes: false`, kopiert den
  gesamten Text in die Zwischenablage) und „Schließen“ (`contained`).
  Keine weiteren Knöpfe.
- Nach dem Kopieren eine kurze, sichtbare Rückmeldung im Dialog („In die
  Zwischenablage kopiert“); ohne `navigator.clipboard` fehlt „JSON kopieren“
  (die Knöpfe des Core-Dialogs kennen kein „deaktiviert“).
- Kopf des Inhalts: Zähler „n Formulare · n Felder · n entfernt“ (alle
  Ebenen, Unterformulare eingeschlossen) und der Umschalter der Ansicht.
- Hinweis in der Fußzeile des Inhalts oder unter dem Kopf: „Nur Anzeige –
  zeigt den aktuellen Stand, auch ungespeicherte Änderungen.“

## Ansicht „Karten“ (Standard)

- Jedes Hauptformular ist eine abgesetzte Karte (`Paper`): Beschriftung,
  technischer Name, Anzahl aktiver Felder, Position.
- Darin je Feld eine kompakte Zeile: Symbol des Typs (wie in der Feldliste
  des Builders, `fieldTypeIcons`), Beschriftung, Typ, technischer Name.
- Ein Formular-Feld (`form`) trägt sein Unterformular eingerückt und farblich
  abgesetzt darunter, beliebig tief.
- Entfernte Formulare und Felder sind blass, gestrichelt und mit „entfernt“
  markiert; ein Schalter „Entfernte anzeigen“ (Standard: an) blendet sie aus.
- Je Formular und Feld zwei Knöpfe: „Details“ klappt alle Attribute als
  Liste auf (leere Werte – `null`, leere Listen – ausgelassen); „Rohdaten“
  zeigt das JSON genau dieses Elements (ein Feld mit seinem Unterformular,
  ein Formular mit seinen Feldern) mit eigenem „Kopieren“.
- Oben „Alle Details auf“ / „Alle zu“.
- Links neben den Karten ein Navigationsbaum der Formulare (Hauptformulare mit verschachtelten Unterformularen, Optik wie der Baum des Builders, ohne Felder); ein Klick scrollt die Karten zum Formular. „Entfernte anzeigen“ gilt auch für den Baum.

## Ansicht „Baum + JSON“

- Zwei Spalten mit eigenem Scrollen: links der Aufbau (Formulare als
  umrandete Bereiche, Felder als Karten mit Beschriftung, Name, Typ,
  Reihenfolge; Unterformulare eingerückt; entfernte wie oben), rechts das
  gesamte JSON formatiert (2 Leerzeichen) mit Syntax-Farben aus dem Theme
  (hell und dunkel lesbar).
- Gekoppeltes Scrollen: Scrollen in einer Spalte bringt in der anderen
  dasselbe Element an dieselbe Stelle; das oberste sichtbare Element ist in
  beiden Spalten markiert. Klick auf eine Karte links springt rechts zum
  Element. Zuordnung über `form_id` bzw. `field_id`.
- Das JSON rechts ist markierbar (Text auswählen und kopieren).
- Der Umschalter behält die Ansicht nur für die Dauer des Dialogs.

## Aufbau im Code

- Neuer Ordner `src/plugins/process-builder/json-view/` mit der Ansicht
  (Dialog-Inhalt, Karten, Baum, JSON-Zeilen mit Ankern) und einer reinen
  Funktion, die das JSON in Zeilen mit Ankern zerlegt und die Zähler bildet
  (ohne React, einzeln testbar).
- Texte in `locales/de.json`, `en.json`, `fr.json`; Test-IDs in `testIds.ts`
  (Knopf, Ansichtsumschalter, Karten, Kopierknöpfe).
- Architekturregeln des Plugins gelten (Zugriff auf Core nur über
  `src/core`).

## Leistung

Bei großen Vorlagen (Richtwert: 300 Felder) öffnet der Dialog ohne spürbare
Wartezeit, und das gekoppelte Scrollen ruckelt nicht. Wird das nicht
erreicht, wird das im Task vermerkt und mit dem Owner besprochen, bevor
Funktionen gestrichen werden.

## Doku

- Die Plugin-Beschreibung in den Techdocs bzw. in `README.md`, wo der
  Builder beschrieben ist: ein Satz zum Knopf und zur Ansicht.

## Abnahme

1. Der Knopf steht im Fuß der linken Spalte, ist immer sichtbar und öffnet
   den Dialog.
2. Der Dialog zeigt Karten als Standard und kann auf Baum + JSON umschalten.
3. Das angezeigte und das kopierte JSON sind gleich
   `JSON.stringify(templateToRequest(template, nameSeparator), null, 2)`,
   auch mit ungespeicherten Änderungen und entfernten Elementen.
4. Details und Rohdaten je Element lassen sich auf- und zuklappen; Rohdaten
   je Element lassen sich kopieren.
5. Gekoppeltes Scrollen und Sprung per Klick funktionieren in beide
   Richtungen.
6. Schließen verändert weder den Entwurf noch den Zustand „ungespeichert“.
7. Texte in de, en und fr; Unit-Tests für die Zerlegung und die Zähler,
   Komponententests für Öffnen, Umschalten, Kopieren und Schließen;
   Typprüfung und Lint sind grün.
