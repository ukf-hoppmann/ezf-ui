# STORY-013 — Vorgemerkt: Unvollständige Datums- und Zahleneingaben

Stand: 2026-11-04. Entwurf für eine spätere Task unter `STORY-013` (Erfassung);
noch nicht angelegt, weil `STORY-013` abgeschlossen ist und der Owner das Thema
„wann anders“ aufgreifen will. Gefunden bei der Sichtprüfung der Vorschau
(`STORY-019`). Dieses Dokument ist die Grundlage für die Task; es enthält keine
Schritt-für-Schritt-Planung.

## 0. So greift man es wieder auf

1. Owner entscheidet, wohin die Task kommt (siehe „Offen“); ist `STORY-013`
   der Parent, zuerst wieder öffnen (Begründung in den Notizen von
   `STORY-013`).
2. Task mit dem Entwurf unten anlegen, dieses Dokument dorthin übernehmen.
3. Plan nach Abschnitt „Vorschlag“ erstellen und freigeben lassen.

## Beobachtung

Im Builder, Modus „Vorschau“, Feld „Teilnahmeerklärung MV§64e“ (Datum, nicht Pflicht): Es war nur das Jahr getippt (`TT.MM.0004`). Der Browser zeigt dazu selbst den Hinweis „Bitte geben Sie ein gültiges Datum ein.“. „Prüfen“ meldete trotzdem „Alles in Ordnung“.

Erwartet: Die unvollständige Eingabe wird als Fehler gemeldet.

## Ursache (aus dem Code abgeleitet, im Browser nicht nachgestellt)

- Datumsfelder sind natives `<input type="date">` (`src/plugins/process-manager/InputField.tsx`, Typ aus `inputTypes`: `date`, `datetime-local`, für Zahlen `number`).
- Ist die Eingabe unvollständig, meldet der Browser im `change`-Ereignis den Wert `""` (`validity.badInput` ist `true`).
- `parseInput` (`fieldInput.ts`) macht aus `""` den Wert `null`. `validateForm` (`validateForm.ts`) sieht dann ein leeres Feld: bei Pflicht „required“, sonst gültig.
- Der Zustand „unvollständig“ steht nirgends im `Form`, die Engine erfährt ihn nie.

## Auswirkung

- Gilt für die Erfassung und für die Vorschau gleichermaßen (dieselbe `InputField`, dieselbe `validateForm`). Es ist kein Fehler der Vorschau.
- In der Erfassung geht das Speichern durch, die halb getippte Eingabe geht stillschweigend verloren. Bei Pflichtfeldern kommt nur „Pflichtfeld“, ohne den eigentlichen Grund.
- Betrifft auch Zahlenfelder (z. B. ein einzelnes Minus oder „1e“) und Datum mit Zeit.

## Vorschlag für die Umsetzung (noch nicht entschieden)

1. Der Zustand wird als flüchtiges Merkmal am Feld im `Form` geführt (Arbeitsname `field_incomplete`), damit Prüfen, Speichern und der Vergleich „ungespeichert“ ihn automatisch sehen.
   - `FieldComponentProps.onChange(value, input?)` bekommt einen optionalen zweiten Parameter (`{ incomplete: boolean }`), `InputField` füllt ihn aus `event.target.validity.badInput`.
   - `FormView` reicht ihn als weiteres Argument an `applyChange` weiter; `replaceFieldValue` setzt oder löscht das Merkmal (nicht bei einer Eingabe, die die Regex-Sperre verletzt; sie bleibt wie bisher unverändert).
   - `validateForm` meldet für ein unvollständiges Feld einen neuen Grund (Arbeitsname `incomplete`), mit Vorrang vor „required“. Für `FieldError` in `types.ts` und `useFieldFrame.ts` (`form.errors.<grund>`) ergänzen.
2. Das Merkmal darf nie ins Backend: `buildSaveRequest` (`saveRequest.ts`) schickt das ganze `Form` (`process_form` / `child_form`); dort entfernen oder vorher bereinigen, und mit einem Test absichern.
3. Texte in de, en, fr unter `process-manager:form.errors`. Vorschlag: „Die Eingabe ist unvollständig.“ / „The input is incomplete.“ / „La saisie est incomplète.“ Alternative: getrennte Texte für Datum und Zahl.
4. Tests zuerst: `replaceFieldValue`, `validateForm`, `FormView`/`InputField` (Browser-Verhalten mit `badInput` in jsdom stubben), Speichern (Fehler blockiert, nichts im Körper), Vorschau („Prüfen“ zählt den Fehler mit).
5. Doku: `docs/techdocs/interfaces.md`, Abschnitt „Formular-Engine“ (`FieldComponentProps`, `validateForm`, Fehlergründe).

Verworfene Alternative: Den Zustand nur in `FormView` halten und über neue Props an `FormEditor` und die Vorschau reichen. Mehr Verdrahtung an drei Stellen, leichter vergessene Fälle.

Nicht gewählt: eine Sonderlösung nur für die Vorschau; Vorschau und Erfassung sollen gleich bleiben.

## Offen

- Wohin mit der Task: `STORY-013` ist abgeschlossen (2026-11-02 freigegeben). Entweder wieder öffnen (Begründung in ihren Notizen: Lücke in der Erfassung) und die Task darunter anlegen (Empfehlung), oder direkt unter `EPIC-002` anlegen. Beides braucht die Entscheidung des Owners.
- Wortlaut des Fehlertextes (allgemein oder getrennt) und Reichweite (Datum, Datum mit Zeit und Zahlen, Empfehlung: alle drei).
- Entwurf der Task (zum Übernehmen): Titel „Unvollständige Datums- und Zahleneingaben als Fehler melden“, Area ProcessManager, Required for parent: Yes, Dependencies: None. Abnahme: 1. Eine unvollständige Eingabe wird als Fehler am Feld gezeigt (nach dem Verlassen, mit „Prüfen“ in der Vorschau sofort) und verhindert das Speichern. 2. Eine vollständige oder ganz geleerte Eingabe nimmt den Fehler weg; ein leeres, nicht verlangtes Feld bleibt gültig. 3. Der Zustand „unvollständig“ gelangt nie ins Backend. 4. Tests; Doku in `interfaces.md`; Texte de, en, fr.
