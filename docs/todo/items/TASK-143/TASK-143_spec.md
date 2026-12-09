# TASK-143 — Spec: konfigurierbare Knöpfe und Höhe im Core-Dialog

## Umfang

Nur `src/core/modals/` (Typen, `ConfirmModal`, `createModals`, Test-IDs) und
die zugehörige Doku. Betroffen sind die Bestätigungen `modals.confirm` und
`modals.confirmWithBody`. `modals.alert` bleibt unverändert. Kein neuer
Dialogtyp, keine neue Funktion an `modals`.

## Neue, optionale Angaben

An `ConfirmRequest` (und damit auch an `ConfirmWithBodyRequest`):

| Angabe | Bedeutung | Ohne Angabe |
|---|---|---|
| `actions` | Liste der Knöpfe in der Knopfleiste, ersetzt „Abbrechen“/„Bestätigen“ vollständig | „Abbrechen“ links, „Bestätigen“ rechts (gefüllt), Texte über `cancelText`/`confirmText` wie bisher |
| `height` | `"auto"` oder `"full"`; `full`: der Dialog nimmt die volle Fensterhöhe abzüglich des MUI-Rands, der Inhalt (`body`) füllt den Platz zwischen Titel und Knöpfen und scrollt selbst | `"auto"` (heutiges Verhalten) |

`maxWidth` (Breite) bleibt wie bisher.

Ein Knopf (`ModalAction`):

| Feld | Bedeutung | Standard |
|---|---|---|
| `id` | eindeutig in der Liste; erscheint im Ergebnis und in der Test-ID | Pflicht |
| `label` | Text (`Text`, also fertiger String oder Schlüssel) | Pflicht |
| `variant` | `"text"`, `"outlined"` oder `"contained"` | `"text"` |
| `side` | `"start"` (links) oder `"end"` (rechts); innerhalb einer Seite in Listenreihenfolge | `"end"` |
| `closes` | ob der Knopf den Dialog schließt | `true` |
| `confirmed` | Ergebnis beim Schließen (`confirmed` im Ergebnis bzw. Rückgabewert von `confirm`) | `false` |
| `onClick` | optionaler Handler, bekommt die aktuellen Daten des Inhalts (bei `confirm`: `undefined`); darf ein `Promise` liefern | keiner |

## Verhalten

- Klick: zuerst läuft `onClick` (falls vorhanden). Liefert er ein `Promise`,
  sind alle Knöpfe deaktiviert, bis es erfüllt ist. Danach schließt der
  Dialog, wenn `closes` nicht `false` ist, mit `confirmed` des Knopfes.
- Wirft `onClick` oder wird sein `Promise` abgelehnt, bleibt der Dialog offen
  und die Knöpfe werden wieder aktiv. Der Dialog loggt nichts; der Fehler
  geht an die zentrale Erfassung unbehandelter Fehler (wie bisher: Dialoge
  wissen nichts vom Logging).
- Mindestens ein Knopf muss schließen. Eine Liste ohne schließenden Knopf
  (auch eine leere) ist ein Programmierfehler: der Aufruf wird mit einem
  Fehler abgelehnt, es erscheint kein Dialog, und der Fehler wird geloggt.
  Geloggt wird über die zentrale Erfassung unbehandelter Fehler (derselbe
  Fehler zusätzlich als unbehandelte Ablehnung); sie meldet ein Fehlerobjekt
  nur einmal, auch wenn der Aufrufer die Ablehnung nicht abfängt.
- Doppelte `id` in einer Liste: ebenfalls Programmierfehler, wie oben.
- Escape und Klick neben den Dialog schließen Bestätigungen weiterhin nicht.
- Wirft der Inhalt beim Rendern, bleibt es wie bisher bei
  `confirmed: false` mit den letzten Daten; `action` ist dann nicht gesetzt.

## Ergebnisse

- `confirm` → weiterhin `Promise<boolean>`: `confirmed` des schließenden
  Knopfes (ohne `actions`: `true` nur für „Bestätigen“).
- `confirmWithBody` → `{ confirmed, data, action? }`; `action` ist die `id`
  des schließenden Knopfes. Ohne `actions` ist `action` `"confirm"` bzw.
  `"cancel"`, damit das Ergebnis immer gleich gebaut ist.

## Test-IDs

- Eigene Knöpfe: `coreTestIds.modalAction(id)` → `core.modal-action.<id>`.
- Ohne `actions` bleiben `core.modal-confirm` und `core.modal-cancel`.

## Doku

- `docs/development/interfaces/core/modals.md`: Felder `actions`, `height`,
  Tabelle `ModalAction`, Ergebnis `action`, Verhalten bei Fehlern im Handler,
  neue Test-ID, Beispiel (Ansicht mit „Kopieren“ und „Schließen“).
- `docs/techdocs/interfaces.md`, Abschnitt „Dialoge (Core-API)“: dasselbe
  in Kurzform.
- Der Katalog `docs/development/interfaces/core.md` nur, falls er die
  Felder aufzählt.
- Optional: ein Beispiel auf der Dialog-Demoseite (`src/app/dev/DialogDemo.tsx`).

## Abnahme

1. Ohne `actions` und `height` sehen und verhalten sich `confirm` und
   `confirmWithBody` wie bisher; die bestehenden Tests in
   `tests/implementation/unit/core/modals/` laufen unverändert, bis auf drei Assertions in `ConfirmModal.test.tsx`, die `action` (`"confirm"`/`"cancel"`) ergänzen (Entscheidung des Owners).
2. Mit `actions` zeigt der Dialog genau diese Knöpfe auf ihrer Seite und in
   ihrer Reihenfolge, im gewählten Aussehen.
3. Ein Knopf mit `closes: false` führt seinen Handler aus und lässt den
   Dialog offen; ein schließender liefert `confirmed` und `action` wie oben.
4. Ein Handler bekommt die aktuellen Daten des Inhalts; während eines
   asynchronen Handlers sind die Knöpfe deaktiviert; bei einem Fehler bleibt
   der Dialog offen.
5. Eine Liste ohne schließenden Knopf oder mit doppelter `id` wird abgelehnt
   und genau einmal geloggt.
6. `height: "full"` gibt dem Inhalt die volle Höhe, und der Inhalt kann
   innen scrollen.
7. Unit-Tests decken 2–6 ab; Typprüfung und Lint sind grün.
8. Die Doku (oben) ist nachgezogen.
