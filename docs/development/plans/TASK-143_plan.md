# Umsetzungsplan TASK-143

Grundlage: `docs/todo/items/TASK-143/TASK-143_spec.md` (vom Owner
freigegeben) und die Notizen von `TASK-143` und `STORY-034`. Bindende Regeln:
`docs/development/architecture.md` und `architecture/core.md` (Dialoge: „if
that does not fit, `modals` is extended“).

Code liegt in `src/core/modals/` (plus `src/core/testIds.ts`,
`src/core/index.ts`). Tests liegen unter
`tests/implementation/unit/core/modals/` (Vitest), Helfer `renderHost` aus
`tests/helpers/renderHost.tsx`. Nach jedem Abschnitt laufen die betroffenen
Tests, am Ende `npm test`, `npm run lint` und `npm run build`. Es kommt kein
neues Paket dazu.

## Festgelegte Schnittstellen

In `src/core/modals/types.ts`, die neuen Typen über `src/core/index.ts`
exportiert:

```ts
export type ModalHeight = "auto" | "full";
export type ModalActionVariant = "text" | "outlined" | "contained";
export type ModalActionSide = "start" | "end";

/** One button of a confirmation. `T`: the data of the content (`undefined` for `confirm`). */
export interface ModalAction<T = unknown> {
	id: string;                 // unique in the list; result `action` and test id
	label: Text;
	variant?: ModalActionVariant; // default "text"
	side?: ModalActionSide;       // default "end"
	closes?: boolean;             // default true
	confirmed?: boolean;          // result when it closes; default false
	onClick?: (data: T) => void | Promise<void>;
}

export interface ConfirmRequest extends ModalRequest {
	confirmText?: Text;
	cancelText?: Text;
	actions?: ModalAction<undefined>[];
	height?: ModalHeight;         // default "auto"
}

export interface ConfirmWithBodyRequest<T> extends Omit<ConfirmRequest, "actions"> {
	actions?: ModalAction<T>[];
	initialData: T;
	body: (props: ConfirmBodyProps<T>) => ReactNode;
}

export interface ConfirmWithBodyResult<T> {
	confirmed: boolean;
	data: T;
	/** Id of the button that closed; without `actions` "confirm" or "cancel"; missing when the body threw. */
	action?: string;
}
```

- `PendingModal`, Art `confirmWithBody`: `answer(confirmed: boolean, data: unknown, action?: string): void`.
  Art `confirm` bleibt `answer(confirmed: boolean)`.
- Neue reine Funktionen in neu `src/core/modals/actions.ts` (nicht über
  `index.ts` exportiert):
  - `checkActions(actions: readonly ModalAction<never>[] | undefined): void`:
    wirft `Error` bei leerer Liste, bei keinem schließenden Knopf
    (`closes !== false`) oder bei doppelter `id`. `undefined` ist gültig.
  - `resolveActions<T>(request: { actions?: ModalAction<T>[]; confirmText?: Text; cancelText?: Text }): ResolvedAction<T>[]`
    mit `ResolvedAction<T> = Required<Pick<ModalAction<T>, "id" | "label" | "variant" | "side" | "closes" | "confirmed">> & Pick<ModalAction<T>, "onClick"> & { testId: string }`.
    Mit `actions`: Standardwerte ergänzt, `testId = coreTestIds.modalAction(id)`.
    Ohne `actions`: genau `[{ id: "cancel", label: cancelText ?? { key: "modals.cancel" }, variant: "text", side: "start", closes: true, confirmed: false, testId: coreTestIds.modalCancel }, { id: "confirm", label: confirmText ?? { key: "modals.confirm" }, variant: "contained", side: "end", closes: true, confirmed: true, testId: coreTestIds.modalConfirm }]`.
    (`translateText` löst `{ key: "modals.cancel" }` im Namensraum `core` auf,
    also derselbe Text wie heute `t("modals.cancel")`.)
- `coreTestIds.modalAction(id)` → `` `core.modal-action.${id}` ``.

- Ungültige Knopfliste (§2): `createModals` ruft `checkActions` vor dem
  Einreihen. Wirft es, gibt `createModals` `Promise.reject(error)` an den
  Aufrufer zurück **und** reicht denselben Fehler mit
  `void Promise.reject(error)` an die globale Erfassung
  (`installGlobalErrorHandlers` → `unhandledErrors.report`, Aktion
  `unhandled-rejection`), die loggt und einen Hinweis zeigt. `report` merkt
  sich Fehlerobjekte (`WeakSet`) und meldet jedes nur einmal, auch wenn der
  Aufrufer die Ablehnung nicht abfängt. Kein Import von `errors` oder
  `logging` in `src/core/modals/` (Dialoge wissen nichts vom Logging; sonst
  entstünde ein Importzyklus `errors` → `modals`).

## Abschnitte (TF = Test zuerst)

| § | Ziel | In einfachen Worten | Berührt | Test |
|---|---|---|---|---|
| 1 | Typen und die reinen Funktionen `checkActions`, `resolveActions`; Test-ID `modalAction`. | Die neuen Angaben beschreiben und Standardwerte/Prüfung an einer Stelle bündeln. | `modals/types.ts`, neu `modals/actions.ts`, `core/testIds.ts`, `core/index.ts` (Typ-Exporte) | TF, neu `actions.test.ts`: Standardwerte je Feld; ohne `actions` die zwei Standardknöpfe (Reihenfolge, Seiten, `confirmed`, Test-IDs, Texte aus `confirmText`/`cancelText`); Fehler bei leerer Liste, ohne schließenden Knopf, bei doppelter `id` |
| 2 | `createModals` prüft `actions` beim Einreihen (Fehler: ablehnen und loggen lassen) und reicht `action` ins Ergebnis von `confirmWithBody`. | Ungültige Knopflisten werden gar nicht erst angezeigt, aber geloggt; der Aufrufer erfährt, welcher Knopf geschlossen hat. | `modals/createModals.ts`, `modals/types.ts` (`PendingModal`) | TF, `createModals.test.ts` erweitert: `confirm`/`confirmWithBody` mit ungültiger Liste → `Promise` abgelehnt, nichts in der Warteschlange, derselbe Fehler zusätzlich als unbehandelte Ablehnung weitergegeben (im Test mit `unhandledrejection`-Listener prüfen); `answer(true, data, "x")` → `{ confirmed: true, data, action: "x" }`; bestehende Tests unverändert grün |
| 3 | `ConfirmModal` baut die Knopfleiste aus `resolveActions`, führt `onClick` aus, kennt `height`; `ModalHost` reicht `action` weiter. | Der Dialog zeigt die konfigurierten Knöpfe und kann volle Höhe. | `modals/ConfirmModal.tsx`, `modals/ModalHost.tsx` | TF, `ConfirmModal.test.tsx` neuer Block `describe("actions")`; die bestehenden Tests bleiben unverändert und grün (Einzelheiten unten) |
| 4 | Doku und Demo. | Schnittstellendoku nachziehen, Beispiel auf der Demoseite. | `docs/development/interfaces/core/modals.md`, `docs/techdocs/interfaces.md` („Dialoge (Core-API)“), `docs/development/interfaces/core.md` nur falls nötig, `src/app/dev/DialogDemo.tsx` | kein TF; Doklink-Prüfung des Harness ohne Meldung; ein bestehender Test der Demoseite (falls vorhanden) bleibt grün |
| 5 | Integration. | Alles zusammen gegen die Abnahme der Spec prüfen. | – | `npm test`, `npm run lint`, `npm run build`; Abnahmepunkte 1–8 der Spec einzeln abhaken |

### Einzelheiten zu §3

- Knopfleiste: `DialogActions` mit `justifyContent: "space-between"`, darin
  links eine Gruppe der `side: "start"`-Knöpfe, rechts eine Gruppe der
  `side: "end"`-Knöpfe (je `Box` mit `display: flex`, `gap: 1`), jeweils in
  Listenreihenfolge. Ohne `actions` ergibt das genau das heutige Bild
  („Abbrechen“ links, „Bestätigen“ rechts, gefüllt).
- Klick auf einen Knopf: `busy` setzen (alle Knöpfe `disabled`), dann
  `await action.onClick?.(latest.current)` (bei `confirm`: `undefined`).
  - Erfolg: `busy` zurücksetzen; wenn `closes`: `onAnswer(confirmed, latest.current, id)`.
  - Fehler (geworfen oder abgelehnt): `busy` zurücksetzen, Dialog bleibt
    offen, der Fehler wird als unbehandelte Ablehnung weitergegeben
    (`void Promise.reject(error)`), damit die globale Erfassung
    (`installGlobalErrorHandlers`, `unhandledrejection`) ihn loggt. Kein
    eigenes Logging im Dialog.
  - Ohne `onClick` wird direkt geschlossen, ohne `busy`-Flackern (synchron).
- `onAnswer` bekommt die Signatur `(confirmed: boolean, data: unknown, action?: string) => void`;
  `ModalHost` reicht für `confirmWithBody` alle drei weiter, für `confirm` nur `confirmed`.
- Inhalt wirft beim Rendern: unverändert `onAnswer(false, latest.current)` ohne `action`.
- `height: "full"`: `Dialog` mit `slotProps={{ paper: { sx: { height: "calc(100% - 64px)" } } }}`;
  `DialogContent` als Flex-Spalte; die Box des Inhalts (`modalBody`) mit
  `flex: 1`, `minHeight: 0`, `display: flex`, `flexDirection: column`, damit
  der Inhalt die Höhe füllt und selbst scrollen kann. `"auto"`: wie bisher.
- Escape und Klick daneben: unverändert ohne Wirkung.
- Tests im neuen Block: eigene Knöpfe erscheinen mit Text, Seite (Gruppe) und
  Reihenfolge, Standardknöpfe fehlen; `closes: false` ruft `onClick` mit den
  aktuellen Daten auf und lässt den Dialog offen; schließender Knopf liefert
  `confirmed` und `action`; `confirm` mit `actions` liefert `confirmed` des
  Knopfes; während eines offenen `Promise` sind die Knöpfe deaktiviert; bei
  Ablehnung bleibt der Dialog offen und die Knöpfe sind wieder aktiv (die
  unbehandelte Ablehnung im Test abfangen, z. B. mit einem
  `unhandledrejection`-Listener oder einem Spy, damit Vitest nicht fehlschlägt);
  `height: "full"` setzt die Höhe am Paper (Stil prüfen), ohne `height` nicht.

Stopp und fragen, wenn:

- §1: die Typen `ModalAction<undefined>` (für `confirm`) und
  `ModalAction<T>` (für `confirmWithBody`) sich nicht ohne Casts an der
  öffentlichen Schnittstelle vereinen lassen.
- §2: die Ablehnung beim Einreihen einen bestehenden Test von `createModals`
  ändern würde.
- §3: ein bestehender Test in `ConfirmModal.test.tsx`, `AlertModal.test.tsx`,
  `useModals.test.tsx` oder ein Aufrufer außerhalb von `src/core/modals/`
  geändert werden müsste; oder die Weitergabe des Fehlers an
  `unhandledrejection` im Test nicht sauber abzufangen ist.
- §4: Doku und Code sich nicht decken.

Dimensions: Schnittstellen §1–§2 (Typen, Ergebnis), Oberfläche §3,
Fehlerbehandlung §3 (Handler-Fehler), Tests je Abschnitt, Doku §4,
Integration §5; nicht berührt: Persistenz, Laden/State außerhalb der
Warteschlange, Konfiguration, Sicherheit, Migration.

## Arbeitsweise

- Ablauf nach Skill `claude-harness:worktree` (Status `In progress` beim
  Start, am Ende `Awaiting confirmation`; Notizen von `TASK-143` führen).
- Die Spec und die Notizen entscheiden; ergibt sich beim Bauen etwas, das sie
  nicht regeln, wird nicht geraten: fragen und als offenen Punkt notieren.
- Keine neuen Abhängigkeiten; `alert` bleibt unverändert; bestehende Aufrufer
  (`src/app/dev/DialogDemo.tsx` und die Plugins) werden nicht angefasst, außer
  dem Beispiel in §4.
- Sichtbar ändert sich ohne die neuen Angaben nichts.
- `TASK-144` (Builder-Ansicht) ist nicht Teil dieses Plans.
