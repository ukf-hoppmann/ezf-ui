# TASK-007 — Dialoge (Modals) als Hook im Core

## Zweck

Der Core stellt Dialoge als allgemeine Schnittstelle zum Nutzer bereit: Hinweise (mit oder ohne Fehler), Rückfragen mit Ja/Nein und Dialoge mit eigenem, auch komplexem Inhalt, der Daten zurückgibt (z. B. Auswahl- und Bearbeitungsdialoge im Builder). Die Dialoge wissen nichts vom Logging; `reportError` (TASK-013) nutzt sie für Fehler.

Vorlage: `src_old/Views/Basics/RootLayout/Modals/` (`ModalProvider.tsx`, `AlertModal.tsx`, `ConfirmationModal.tsx`). Entscheidungen und Altlasten: Notizen von TASK-007.

## Texte

```ts
type Text = string | { key: string; params?: Record<string, unknown> };
```

Ein `Text` ist entweder fertiger Text (z. B. vom Backend) oder ein i18n-Schlüssel mit Parametern; der Schlüssel darf einen Namespace tragen (`variant-filter:errors.x`), sonst gilt `core`. Übersetzt wird erst beim Anzeigen. `reportError` (TASK-013) verwendet denselben Typ.

## Aufruf

Zentrales Objekt `modals` im Core, ein gewöhnliches Objekt, nicht an React gebunden (von überall aufrufbar, z. B. beim Laden der Config oder in globalen Fehler-Listenern). In Komponenten liefert `useModals()` dasselbe Objekt.

```ts
await modals.alert({ severity: "warning", title, message, details });

const ok: boolean = await modals.confirm({ title, message, confirmText, cancelText });

const { confirmed, data } = await modals.confirmWithBody({
  title, message, confirmText, cancelText, maxWidth: "md",
  initialData: { selectedForm: "" },
  body: ({ data, setData, updateData }) => <FormSelect … />,
});
```

| Feld | Hinweis | Bestätigung | Mit Inhalt | Bedeutung |
|---|---|---|---|---|
| `severity` | ja | – | – | `error`, `warning`, `info`, `success`; Standard `info` |
| `title` | optional | optional | optional | Ohne Angabe: Standardtitel je Schweregrad bzw. „Bestätigung erforderlich“ |
| `message` | optional | optional | optional | Nutzermeldung, mehrzeilig (Zeilenumbrüche bleiben erhalten); auch Erklärungen für Nutzer |
| `details` | optional | – | – | Technische Details, zugeklappt (siehe unten) |
| `confirmText`, `cancelText` | – | optional | optional | Button-Texte; Standard „Bestätigen“ / „Abbrechen“ |
| `maxWidth` | optional | optional | optional | `xs`, `sm`, `md`, `lg`, `xl`; Standard `sm` |
| `initialData`, `body` | – | – | Pflicht | Anfangsdaten und Inhalt |

Rückgaben:

- `alert` → `Promise<void>`, erfüllt, wenn der Nutzer den Hinweis schließt.
- `confirm` → `Promise<boolean>`, `true` nur bei „Bestätigen“.
- `confirmWithBody` → `Promise<{ confirmed: boolean; data: T }>`; `data` ist der letzte Stand des Inhalts, auch bei Abbruch.

## Hinweis

- Titel und Schweregrad-Symbol aus `@mui/material` (`Alert`), Nutzermeldung, darunter bei vorhandenen `details` ein zugeklappter Bereich „Technische Details“.
- Ein Button „Schließen“; zusätzlich schließen Escape und ein Klick neben den Dialog. Nur Hinweise schließen so; Bestätigungen nicht (siehe unten).
- `details` ist eine Liste von Zeilen `{ label: Text; value: string }`, z. B. Zeitpunkt, Sitzungs-ID, Fehler-ID, Fehlermeldung. Werte werden als vorformatierter, auswählbarer Text gezeigt.
- Im Detailbereich ein Button „Kopieren“, der alle Zeilen als `label: value` untereinander in die Zwischenablage legt. Er erscheint nur, wenn `navigator.clipboard` verfügbar ist (nur in sicheren Kontexten, HTTPS oder localhost); sonst bleibt der Text auswählbar.
- Der Pfeil zum Aufklappen ist ein kleines eigenes SVG; kein `@mui/icons-material`.

## Bestätigung und Bestätigung mit Inhalt

- Titel, Nutzermeldung, darunter bei `confirmWithBody` der Inhalt, unten „Abbrechen“ links und „Bestätigen“ rechts.
- Der Inhalt bekommt `data`, `setData` (ersetzt) und `updateData` (führt ein Teilobjekt zusammen). Jede Anfrage beginnt mit ihren eigenen `initialData`; nichts wird aus einer früheren Anfrage übernommen.
- Bestätigungen (mit und ohne Inhalt) schließen nur über ihre Buttons. Escape und ein Klick neben den Dialog tun nichts: Wo eine Entscheidung gefragt ist, trifft der Nutzer sie ausdrücklich, und Eingaben in komplexen Inhalten gehen nicht durch einen Fehlklick verloren.
- „Abbrechen“ beantwortet mit `false` bzw. `confirmed: false`.

## Warteschlange

- Alle Anfragen (Hinweise und Bestätigungen) kommen in eine gemeinsame Warteschlange und werden in Eingangsreihenfolge einzeln angezeigt. Kein Vorrang einer Art.
- Jede Anfrage ist ein eigener Dialog; jedes Promise erfüllt sich genau einmal; keine Anfrage überschreibt eine andere.
- Gleiche Hinweise werden nicht zusammengefasst (Entscheidung in den Notizen von TASK-007). Häufen sie sich in der Praxis, lässt sich das nachrüsten, ohne die Schnittstelle zu ändern.
- Anfragen, die gestellt werden, bevor die Anzeige eingehängt ist, warten in der Warteschlange und erscheinen danach.
- Wirft der Inhalt eines Dialogs beim Rendern, fängt eine Error Boundary in `ModalHost` den Fehler ab: Die Anfrage wird mit `confirmed: false` und den letzten Daten beantwortet, die Warteschlange läuft weiter. Geloggt wird der Fehler zentral über `onCaughtError` (TASK-011), nicht von den Dialogen selbst.

## Anzeige

- Komponente `ModalHost` im Core, eingehängt in `src/app/main.tsx` ganz oben, unterhalb von i18n und Theme, oberhalb von Login-Seite und `RootLayout`. So sind Dialoge vor dem Login, vor dem Laden der Plugins und bei einem Config-Fehler (TASK-004) verfügbar.
- `ModalHost` liest die Warteschlange über `useSyncExternalStore` und zeigt den vordersten Eintrag.
- Für Tests: `createModals()` erzeugt ein unabhängiges `modals`-Objekt; `ModalHost` nimmt optional ein solches entgegen, sonst das Standardobjekt.

## Nicht übernommen aus dem alten Code

- `closeAlert` und `closeConfirmationDialog` (Schließen eines offenen Dialogs durch Code statt durch den Nutzer): kein Aufrufer im alten Code nutzt sie; der Fall „Sitzung abgelaufen“ endet ohnehin mit Neuladen (Spec TASK-004). Entfallen; bei Bedarf später ergänzbar, ohne die Schnittstelle zu ändern.
- `openAlert` erfüllte sein Promise sofort; jetzt erst beim Schließen.
- Nur ein Dialog je Art; ein zweiter überschrieb den ersten, dessen Promise sich nie erfüllte. Jetzt Warteschlange.
- Vorrang von Hinweisen vor wartenden Bestätigungen. Jetzt Eingangsreihenfolge.
- `modalHeader` wurde im Hinweis ignoriert. Jetzt zeigen alle Dialoge `title`.
- `detailedMessage` mischte Nutzererklärung und technische Details. Jetzt: Erklärungen in `message`, Technisches in `details`.
- `alertType` an Bestätigungen wurde nicht ausgewertet. Entfällt dort.
- `buttonSelection` heißt jetzt `confirmed`.
- Hinweise hatten keinen Button und schlossen nur per Klick daneben. Jetzt Button „Schließen“.
- Feste englische Texte („Alert“, „No message provided.“, „Click for more details“). Jetzt alles über i18n; ohne `message` entfällt die Zeile.
- `@mui/icons-material` für das Pfeil-Symbol. Entfällt.
- Keine Test-IDs. Jetzt nach Regel 7.
- Kein Button-Umbruch per `Grid`; einfache `DialogActions`.

## Texte (i18n)

Im Namespace `core` (de, en, fr) unter `modals`: Standardtitel je Schweregrad, „Bestätigung erforderlich“, „Bestätigen“, „Abbrechen“, „Schließen“, „Technische Details“, „Kopieren“, „Kopiert“. Die deutschen Texte werden aus `src_old/locales/languages/german.json` (`errors.general`) übernommen, soweit vorhanden.

## Test-IDs (Regel 7)

In `coreTestIds`: `core.modal`, `core.modal-title`, `core.modal-message`, `core.modal-body`, `core.modal-details-toggle`, `core.modal-details`, `core.modal-details-copy`, `core.modal-close`, `core.modal-confirm`, `core.modal-cancel`.

## Öffentliche API des Core (neu)

`Text`, `modals`, `createModals`, `useModals`, `ModalHost`, `AlertRequest`, `ConfirmRequest`, `ConfirmWithBodyRequest`, `ConfirmBodyProps`, `DetailRow`, Test-IDs in `coreTestIds`.

Code unter `src/core/modals/`. Keine neuen Abhängigkeiten.

## Nicht Teil dieses Tasks

Logging und `reportError` (TASK-009, TASK-013), Login-Seite (STORY-005), Validierung von Eingaben im Inhalt vor dem Bestätigen (Aufrufer prüft `data` nach der Antwort, wie bisher).

## Tests und Doku

- Unit (Vitest, `tests/implementation/unit/core/modals/`): Warteschlange (Reihenfolge, jedes Promise erfüllt sich genau einmal, gemischte Arten, mehrere gleiche Hinweise bleiben einzelne Dialoge); Anfragen vor dem Einhängen von `ModalHost`.
- Komponententests (Vitest mit Testing Library, über Test-IDs): Hinweis mit und ohne Details, Aufklappen, Kopieren (mit und ohne `navigator.clipboard`), Schließen per Button und Escape; Bestätigung Ja und Nein, Escape und Klick daneben schließen nicht; Inhalt mit `setData`/`updateData`, Rückgabe der Daten bei Bestätigen und Abbruch, neue Anfrage beginnt mit eigenen `initialData`; Text als Schlüssel und als fertiger Text; Standardtitel je Schweregrad.
- Doku: `docs/techdocs/interfaces.md` beschreibt die Dialog-Schnittstelle für Plugins.
