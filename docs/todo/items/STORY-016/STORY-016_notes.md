# STORY-016 — Builder: Eingabemuster für Felder ohne sichtbare Regex

## State

- Goal/Status: Offen, zurückgestellt: das Backend speichert keine Regex; Owner klärt im Team, ob die Story umgesetzt wird (2026-11-05)
- Next step: Entscheidung des Teams abwarten (Erinnerung `note:new-sprint-regex-klaeren`, 17.11.2026); bei Ja Speicherort festlegen, dann Themen 1, 3, 4 entscheiden, Spec anpassen, `TASK-087` planen (2026-11-05)
- Open:
  - Ob die Story umgesetzt wird; Owner klärt im Team (2026-11-05)
  - 5 Speicherort der Regex im Backend; Vorschlag a: zwei Text-Spalten in `fields` (2026-11-05)
  - 5 Höchstdatum aus `TASK-096` geht beim Speichern verloren (bestätigt); Spalte im Backend oder Einstellung im Builder entfernen, Klärung im Team (2026-11-05)
  - 1 Ein benanntes Muster trägt Sperre und Prüfung als Paar (wie die PIZ im Altcode); Ziel und Abschlusskriterien der Story („sperrt oder prüft“) wären dann anzupassen (2026-11-05)
  - 3 Musterliste in den Plugin-Einstellungen: `patterns` mit `{ id, label: { de, en, fr }, restriction?, validation? }`; ungültige Regex weglassen und loggen oder Plugin aus; Label übersetzt oder ein Text (2026-11-05)
  - 4 Abschnitt `PatternSetting`, eine Aktion `setFieldPattern` für alle Bausteine, Prüffunktion `meetsPattern` aus dem ProcessManager öffentlich (2026-11-05)
- Decided:
  - Story zurückgestellt, bis das Team über Backend-Unterstützung entschieden hat (2026-11-05)
  - Eingabemuster zunächst nur für Textfelder (`str`); die Komponente bleibt allgemein, damit sie an andere Feldtypen gehängt werden kann (2026-11-05)
- References: `TASK-081` (Thema 4.3), Spec `STORY-017` Abschnitt 8, `TASK-096`, `note:new-sprint-regex-klaeren`, `src/plugins/process-manager/replaceFieldValue.ts`, `validateForm.ts`, Altcode `PatientCoreToForm.ts`

State confirmed after entry 2026-11-05 — Höchstdatum geht verloren (060e98e6d447)

## 2026-11-05 — Themenplan und Befund im Code

### Discussed

- Themenplan: 1 Sperre und unvollständige Eingaben, 2 Feldtypen, 3 Form der Musterliste, 4 Schnittstelle der Bausteine.
- Befund: Die Sperre (`replaceFieldValue`) prüft jede Eingabe sofort gegen das ganze Muster. Ein Muster wie „genau 5 Ziffern“ (`^\d{5}$`) sperrt damit schon die erste Ziffer; das Feld lässt sich nie füllen. Als Sperre taugen nur Muster, die auch jede angefangene Eingabe erlauben (`^\d{0,5}$`).
- Befund: Zahlenfelder (`integer`, `float`) prüfen das Muster gegen die gelesene Zahl (`String(Number)`); führende Nullen und ein angefangenes „-“ gehen dabei verloren, das Muster sieht nicht, was getippt wurde.
- Befund: Builder liest und schreibt `field_regex_restriction` und `field_regex_validation` schon unverändert mit (`wire.ts`), die Vorschau übernimmt sie (`previewForm.ts`). Die Einstellungen des Plugins (`settings.ts`) haben bisher nur `nameSeparator`.
- 1 Optionen: a Muster haben eine Form; wer sperrt, ist selbst schuld (Betreiber pflegt passende Muster). b Jedes benannte Muster hat eine Prüfform (vollständig) und optional eine Sperrform (für angefangene Eingaben); „Sperren“ setzt beide Attribute, „Prüfen“ nur die Prüfung; Muster ohne Sperrform bieten nur „Prüfen“. c Die Engine leitet aus dem Muster ab, ob eine Eingabe noch passen kann (allgemein nicht machbar). Empfehlung: b.
- 2 Optionen: a nur `str`; b `str`, `integer`, `float`; c alle Typen mit Texteingabe. Empfehlung: a, Zahlenfelder haben schon ihre eigene Sperre.
- 3 Vorschlag: `patterns`: Liste von `{ id, label: { de, en, fr }, validation, restriction? }`; das Schema prüft die Form, eine ungültige Regex lässt der Builder weg und meldet sie über `useLogger`.
- 4 Vorschlag: eine Komponente `PatternSetting` als eigener Abschnitt in `FieldSettings`; die Bausteine (Auswahl, Baukasten, Expertenfeld) liefern je `{ restriction?, validation? }` über dieselbe Aktion `setFieldPattern`; das Testfeld bekommt nur die Muster. Die Prüffunktion (`meetsPattern`) wird aus dem ProcessManager exportiert, damit Testfeld und Erfassung gleich urteilen.

## 2026-11-05 — Zwei Arten von Regex, Feldtypen

### Discussed

- Owner fragt, ob es nicht zwei Arten gibt: eine Prüfung „on the fly“, die das Feld rot markiert, und eine harte. Im Altcode war bei der PIZ „genau 8 Zeichen“ die weiche Prüfung (rot, solange ungleich 8) und „keine Buchstaben“ die harte (Buchstaben lassen sich nicht tippen).
- Befund: So ist es übernommen. `field_regex_restriction` sperrt das Tippen (`replaceFieldValue`, wie `FlexibleTypeFields.tsx` im Altcode). `field_regex_validation` markiert das Feld rot, sobald es berührt wurde (`FormView`), und verweigert das Speichern (`useFormSave` gibt `invalid`; im Altcode ein Fehlerdialog in `ProductiveRecursiveFormApi.tsx`). Die PIZ nutzt beide Attribute mit verschiedenen Mustern; genau das ist Option b von Thema 1: ein benanntes Muster bringt beide Teile mit (z. B. Sperre `^\d*$`, Prüfung `^\d{8}$`).
- Die Frage aus dem ersten Eintrag „sperrt oder prüft je Feld“ ist damit zu eng: ein Feld kann beides haben.
- 2: Owner: nur Textfelder erst mal, für den Rest kann nachgezogen werden; daher eine nicht zu spezielle Komponente, die man an andere Felder hängen kann.
- 3 und 4: Owner bittet um Erklärung und fragt, ob 4 von dem abweicht, was die Feldstruktur kann.

### Decided

- Open from 2026-11-05 (2 Feldtypen) resolved: nur `str`; die Komponente wird allgemein gehalten (bekommt Feld-Id bzw. Muster, nicht den Feldtyp), damit sie an andere Feldtypen gehängt werden kann.

## 2026-11-05 — ERD: Regex gibt es in der Datenbank nicht

### Discussed

- Owner vermutet anhand des ERD (`erd.drawio`, hochgeladen), dass es die Regex in der Datenbank noch nicht gibt.
- Befund im ERD: `fields` hat `field_name`, `field_abbreviation`, `field_label`, `active`, `field_type`; `form_fields` hat `field_mandatory`, `field_position`, `active`. Keine Spalte für `field_regex_restriction`, `field_regex_validation` oder `restriction_dateField_min_date`. Optionen liegen in `field_options` (`option_name`, eindeutig, also global), verknüpft über `field_field_option` bzw. `form_field_options`; `field_option_attributes` hängt am Option-Eintrag, nicht an der Verknüpfung mit dem Feld, trägt also keinen Wert je Feld.
- Befund im Altcode: Regex und Höchstdatum werden nur in `PatientCoreToForm.ts` gesetzt, dem im Frontend gebauten Stammdaten-Formular (PIZ: Sperre `^\d*$`, Prüfung `^\d{8}$`; Name: Prüfung `^\S.*$`; Geburtsdatum: höchstens heute). Aus dem Backend kamen sie nie. Die Aussage aus `TASK-081` 4.3 („werden heute direkt in der Datenbank gesetzt“) stimmt danach nicht.
- Folge für `TASK-096` (abgeschlossen): Das Höchstdatum wird im Builder gesetzt und mitgesendet, hat laut ERD aber keinen Ort; es geht beim Speichern vermutlich verloren. Nicht gegen das echte Backend geprüft. Ebenso unklar, wo der Wert von `child_formvalue_label` (Feld-Ids) gespeichert wird; vielleicht ist das ERD nicht aktuell.
- Optionen für den Speicherort: a drei Text-Spalten in `fields` (eine Eigenschaft der Felddefinition; einfach, Frontend bleibt wie es ist). b eine Tabelle benannter Muster im Backend (`id`, Name, Sperre, Prüfung), das Feld verweist auf ein Muster; die Musterliste aus Thema 3 lebt dann in der Datenbank statt in den Plugin-Einstellungen, eigene Muster bräuchten aber trotzdem einen Ort. c als Feld-Optionen mit Wert je Feld (wie `child_formvalue_label`, falls das so gespeichert wird). Empfehlung: a, weil Engine und Builder genau diese Attribute schon lesen und schreiben; die Musterliste bleibt in den Einstellungen.

## 2026-11-05 — Zurückgestellt: Backend unterstützt Regex nicht

### Discussed

- 3 erklärt: Die Musterliste steht in `plugins.json` unter `plugins.process-builder.settings.patterns` (neben `nameSeparator`), der Betreiber pflegt sie; Beispiel PIZ `{ id: "piz", label: {…}, restriction: "^\d*$", validation: "^\d{8}$" }`. Das Schema prüft nur die Form, nicht die Regex selbst; ein Feld mit genau den Mustern eines Eintrags zeigt dessen Namen, sonst „eigenes Muster“.
- 4 erklärt: Es weicht nicht von der Feldstruktur des Frontends ab: geschrieben werden nur die zwei vorhandenen Text-Attribute, die Builder (`wire.ts`) und Vorschau schon durchreichen. Neu wären nur der Abschnitt in den Feldeinstellungen und die öffentliche Prüffunktion des ProcessManagers. Die Abweichung liegt im Backend (Eintrag davor).
- Owner: Das Backend unterstützt das noch nicht; ob die Story umgesetzt wird, klärt der Owner im Team. Erinnerung als Notiz im Thema Sprint zum 17.11.2026.

### Decided

- Story zurückgestellt, bis das Team entschieden hat. Die Themen 1, 3 und 4 bleiben mit Vorschlag offen; der Stand ist so festgehalten, dass die Arbeit ohne diese Sitzung wieder aufgenommen werden kann (Spec Abschnitt 0).

## 2026-11-05 — Höchstdatum geht verloren

### Discussed

- Owner bestätigt: Das Höchstdatum geht beim Speichern verloren. Frage, ob das Feld erweitert wurde oder wie es bisher gespeichert wird.
- Antwort: Die Datenbank wurde nicht erweitert. `restriction_dateField_min_date` ist ein Attribut im Feld-Typ des Frontends (aus dem Altcode übernommen); der Builder setzt es (`setMaxDate`) und `templateToRequest` sendet das ganze Feld im JSON von `persistProcessTemplate` mit. Das Backend verwirft es. Die Tests von `TASK-096` prüfen nur den gesendeten Request gegen ein simuliertes Backend (`processBuilderFields.test.tsx`), deshalb fiel es nicht auf. Für die Regex gilt dasselbe.

### Decided

- Wird zusammen mit der Regex im Team geklärt (Notiz `note:new-sprint-regex-klaeren`).
