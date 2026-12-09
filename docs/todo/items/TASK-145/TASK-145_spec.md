# TASK-145 — Spec: JSON-Ansicht nachbessern

## Umfang

Nur das Plugin `process-builder`, Ordner `json-view/` (plus eine kleine
Erweiterung von `model/fieldInfo.ts`, siehe Kennzeichen). Grundlage ist die
Spec von `TASK-144`; sie gilt weiter, soweit hier nichts anderes steht.
Unverändert bleiben: das Speicherformat als Inhalt, „Nur Anzeige“, die Details
(leere Werte – `null`, leere Listen – werden weiterhin ausgelassen; vollständig
stehen sie in den Rohdaten), der Zähler und „Entfernte anzeigen“.
Die Ansicht „Baum + JSON“ mit gekoppeltem Scrollen entfällt ganz (Entscheidung des Owners); `TASK-144` hatte sie noch.

## Ansichten

- Der Umschalter hat zwei Reiter: „Karten“ (Standard) und „JSON“. Der Reiter
  „JSON“ zeigt nur das gesamte JSON über die volle Breite, formatiert und farbig,
  markierbar. Die Ansicht gilt nur für
  die Dauer des Dialogs.
- „Im JSON zeigen“: je Formular und Feld ein weiterer Knopf im Kartenkopf (neben
  „Details“ und „Rohdaten“, mit Tooltip). Er wechselt in den Reiter „JSON“, scrollt
  die Zeilen des Elements nach oben und hebt sie hervor (von der öffnenden bis zur
  schließenden Zeile). Die Hervorhebung bleibt, bis ein anderes Element gezeigt
  wird oder der Dialog schließt.

## Karten

- Aufbau: Die Felder stehen eingerückt unter ihrem Formular, mit einer
  Führungslinie wie im Baum des Builders; ein Unterformular bleibt wie bisher
  eingerückt mit Rand in `warning.main`. Hauptformulare (Wurzeln) heben sich
  deutlicher ab als Unterformulare: stärkerer Kopf (größere Schrift,
  getönter Hintergrund, Rand in `primary.main`). Farben und Abstände aus dem
  Theme, hell und dunkel lesbar.
- Einklappen: Jede Formularkarte lässt sich auf ihren Kopf einklappen
  (Pfeil vor dem Titel, `aria-expanded`); die Felder und damit auch alle
  Unterformulare verschwinden. „Details“ und „Rohdaten“ des Formulars selbst
  bleiben davon getrennt.
- Rohdaten: zeigen nur das Element selbst; an der Stelle von `form_fields`
  bzw. `child_forms` steht eine gedämpfte Zeile (`[ … 14 Felder ]`, `[ … 1
  Unterformular ]`), nicht tiefer. „Kopieren“ (in den Rohdaten und im Kartenkopf)
  kopiert das Element mit allem darunter; die Anzeige ist dann kein gültiges
  JSON, das Kopierte schon. Standard: alles offen.
- Zwei Umschalter oben (Symbol und Tooltip, Beschriftung zeigt die nächste
  Aktion), ersetzen „Alle Details auf“ und „Alle zu“:
  - Details: sind nicht alle Details offen, öffnet der Klick alle; sind alle
    offen, schließt er alle.
  - Formulare: sind nicht alle Formulare offen, öffnet der Klick alle; sind alle
    offen, klappt er alle ein.
- Navigationsbaum: klappt unabhängig von den Karten ein und aus (er ist
  Navigation); ein Klick auf ein Formular, das in einer eingeklappten Karte
  liegt, klappt die Karten darüber auf und scrollt dann hin. Der Baum führt beim
  Scrollen das oberste sichtbare Formular mit (Markierung), ohne die Karten neu zu
  rendern (nur die Köpfe der Formulare werden gemessen, Auswertung je Bild).
- Suche: ein Suchfeld über den Karten filtert nach Beschriftung, technischem
  Namen und ID (ohne Beachtung der Groß-/Kleinschreibung). Eine Karte bleibt
  sichtbar, wenn sie selbst oder ein Element darunter trifft oder wenn sie unter
  einer Karte liegt, die selbst trifft (ein getroffenes Formular zeigt also seine
  Felder); eingeklappte
  Formulare mit Treffern öffnen sich für die Dauer der Suche. Trefferzahl
  anzeigen, Knopf zum Leeren, Hinweis ohne Treffer. Der Navigationsbaum zeigt
  nur noch Formulare, die sichtbar sind.
- Kennzeichen: im Kopf der Feldkarte „Pflicht“, „eindeutig“ und „nur ein Eintrag“
  als kleine Marken, aus `fieldBadges` (Parameter auf
  `Pick<TemplateField, "field_type" | "field_options">` weiten, damit auch das
  Request-Feld passt).
- Formularkopf bleibt beim Scrollen oben stehen (`position: sticky`); bei
  Unterformularen stapeln sich die Köpfe (feste Kopfhöhe, Versatz je Ebene).
- Kopieren im Kartenkopf: ein Symbol kopiert das JSON des Elements
  (`elementJson`) direkt, ohne die Rohdaten zu öffnen, mit kurzer Rückmeldung
  am Knopf. Fehlt `navigator.clipboard`, fehlt das Symbol.

## Aufbau im Code

- Neue Texte in `locales/{de,en,fr}.json`, neue Test-IDs in `testIds.ts`
  (`jsonViewMode("json")`, `jsonJump(anchor)`, `jsonFormToggle(anchor)`,
  `jsonDetailsAll`, `jsonFormsAll`, `jsonSearch`, `jsonSearchCount`,
  `jsonBadge`, `jsonCardCopy(anchor)`); die IDs `jsonExpandAll` und
  `jsonCollapseAll` entfallen.
- Reine Funktionen ohne React (einzeln testbar): Suche über Anfrage und Text
  (welche Anker sichtbar sind und welche aufzuklappen sind), Zustand der
  Umschalter („alle offen?“).
- Reiter und „Im JSON zeigen“: der gewählte Reiter und der zu zeigende Anker
  liegen in `TemplateJsonView`; `JsonCardsView` bekommt dafür einen Callback.
- Leistung: 300 Felder (Richtwert); Einklappen und Suchen dürfen nicht
  spürbar warten, eingeklappte Formulare rendern ihre Felder nicht; eine Karte rendert nur neu,
  wenn sich ihr eigener Zustand ändert (`CardsStore`).

## Doku

`editor.md` (neue Bausteine und Test-IDs), Techdocs-Zeile des Builders: ein Satz
zu den Reitern, dem Einklappen und der Suche.

## Abnahme

1. Der Umschalter hat „Karten“ und „JSON“; „JSON“ zeigt nur das gesamte JSON,
   markierbar. „Baum + JSON“ gibt es nicht mehr.
2. „Im JSON zeigen“ wechselt in den Reiter „JSON“, scrollt zum Element und hebt
   es hervor; auch für Elemente in eingeklappten Formularen.
3. Felder stehen eingerückt unter ihrem Formular, Hauptformulare heben sich von
   Unterformularen ab.
4. Formulare lassen sich einzeln und alle zusammen ein- und ausklappen; Details
   getrennt davon einzeln und alle zusammen; beide Umschalter wie beschrieben.
5. Der Navigationsbaum klappt unabhängig, öffnet beim Klick eingeklappte Karten
   und markiert das sichtbare Formular.
6. Suche filtert nach Beschriftung, Name und ID, zeigt Trefferzahl, öffnet
   Treffer in eingeklappten Formularen.
7. Kennzeichen, stehenbleibender Formularkopf und Kopieren im Kartenkopf
   funktionieren.
8. Mit 300 Feldern ohne spürbare Wartezeit (Messung im Browser, Ergebnis in die
   Notizen).
9. Texte in de, en und fr; Unit- und Komponententests; `npm test`, `npm run
   lint` und `npm run build` grün.
