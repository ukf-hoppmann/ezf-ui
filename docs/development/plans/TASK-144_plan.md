# Umsetzungsplan TASK-144

Grundlage: `docs/todo/items/TASK-144/TASK-144_spec.md` (vom Owner
freigegeben), die Notizen von `TASK-144` und `STORY-034` (dort das Mockup und
die Abwägungen). Voraussetzung: `TASK-143` ist umgesetzt (eigene Knöpfe
`actions` und `height: "full"` an `modals.confirmWithBody`, siehe
`docs/development/interfaces/core/modals.md`). Bindende Regeln:
`docs/development/architecture.md` (Plugins nutzen Core nur über
`src/core`, Test-IDs als Konstanten im Plugin, Regel 7).

Neuer Code liegt in `src/plugins/process-builder/json-view/`; Änderungen in
`editor/EditorFooter.tsx`, `pages/EditorPage.tsx`, `testIds.ts`,
`locales/{de,en,fr}.json`. Unit-Tests unter
`tests/implementation/unit/plugins/process-builder/json-view/`, der
Integrationstest unter `tests/implementation/integration/app/plugins/`
(Helfer `tests/helpers/processBuilderHost.tsx`). Nach jedem Abschnitt laufen
die betroffenen Tests, am Ende `npm test`, `npm run lint` und
`npm run build`. Kein neues Paket.

## Festgelegte Schnittstellen

- **Modell der Ansicht** (neu `json-view/model.ts`, reine Funktionen, kein React):
  ```ts
  type JsonTokenKind = "key" | "string" | "number" | "boolean" | "null" | "punct";
  interface JsonToken { kind: JsonTokenKind; text: string }
  interface JsonLine {
  	indent: number;          // Ebene; dargestellt als 2 Leerzeichen je Ebene
  	tokens: JsonToken[];
  	anchor?: string;         // "form:<form_id>" oder "field:<field_id>" auf der Zeile, die das Objekt öffnet
  	end?: number;            // nur bei anchor: Index der Zeile, die das Objekt schließt
  }
  interface JsonCounts { forms: number; fields: number; removed: number }
  interface JsonView { text: string; lines: JsonLine[]; counts: JsonCounts }

  function buildJsonView(request: TemplateRequest): JsonView;
  function elementJson(element: RequestForm | RequestField): string; // JSON.stringify(element, null, 2)
  const anchorOf: { form(id: string): string; field(id: string): string };
  ```
  - `text` ist genau `JSON.stringify(request, null, 2)`; die Zeilen ergeben,
    mit Einrückung und Tokens zusammengesetzt und mit `\n` verbunden, genau
    `text`.
  - `counts` zählt alle Ebenen (Unterformulare in `child_forms`
    eingeschlossen); `removed` = Formulare und Felder mit `active: false`.
  - `TemplateRequest`, `RequestForm`, `RequestField` kommen aus
    `model/wire.ts` (dort schon exportiert).
- **Rückmeldung „kopiert“** (neu `json-view/copyFeedback.ts`): ein kleiner
  Speicher je geöffnetem Dialog, weil der Knopf in der Knopfleiste den Inhalt
  sonst nicht erreicht:
  ```ts
  interface CopyFeedback { subscribe(listener: () => void): () => void; getSnapshot(): boolean; show(): void }
  function createCopyFeedback(durationMs?: number): CopyFeedback; // Standard 2000 ms, danach wieder false
  ```
- **Öffnen** (neu `json-view/useTemplateJsonDialog.tsx`):
  `useTemplateJsonDialog(template: Template): () => Promise<void>`. Liest
  `nameSeparator` (`useProcessBuilderSettings`), `useModals()` und
  `useTranslation("process-builder")`; baut beim Aufruf
  `templateToRequest(template, nameSeparator)` und `buildJsonView`, ruft
  `modals.confirmWithBody` mit:
  - `title`: `t("jsonView.title", { name: template.process_name })`
  - `maxWidth: "xl"`, `height: "full"`, `initialData: undefined`
  - `body`: `<TemplateJsonView view={…} request={…} feedback={…} />`
  - `actions`: `{ id: "copy", label: t("jsonView.copy"), side: "end", closes: false, onClick: async () => { await navigator.clipboard.writeText(view.text); feedback.show(); } }`
    **nur wenn `navigator.clipboard` da ist** (der Core-Knopf kennt kein
    `disabled`; ohne Zwischenablage fehlt der Knopf), dann
    `{ id: "close", label: t("jsonView.close"), variant: "contained", side: "end" }`.
  - Das Ergebnis wird ignoriert.
- **Komponenten** (alle in `json-view/`, Props fest):
  - `TemplateJsonView({ view, request, feedback })`: Kopf (Zähler, Umschalter
    „Karten“ / „Baum + JSON“, Hinweis „Nur Anzeige …“, Rückmeldung
    „kopiert“ aus `feedback`), darunter die gewählte Ansicht; füllt die Höhe
    (Flex-Spalte, `minHeight: 0`). Ansicht nur im lokalen State, Standard
    „Karten“.
  - `JsonCardsView({ request })`
  - `JsonSplitView({ request, lines })`
  - `JsonLines({ lines, activeAnchor?, lineRef? })`: rendert die Zeilen in
    Festschrift, markierbar (`user-select: text`), Farben aus dem Theme:
    `key` → `primary.main`, `string` → `success.main`, `number` →
    `warning.main`, `boolean`/`null` → `secondary.main`, `punct` →
    `text.secondary`. Zeilen eines aktiven Ankers (von `anchor` bis `end`)
    hinterlegt (`action.selected`). Jede Ankerzeile trägt `data-anchor`.
- **Feldsymbole**: `fieldTypeIcons` aus `model/fieldTypes.ts` (wiederverwendet,
  nicht neu gebaut).
- **Test-IDs** (`testIds.ts`, Präfix `process-builder.`):
  `jsonButton` (`json-button`), `jsonView` (`json-view`), `jsonViewMode(mode)`
  (`json-view-mode.<cards|split>`), `jsonCounts` (`json-counts`),
  `jsonCopied` (`json-copied`), `jsonCard(anchor)` (`json-card.<anchor>`),
  `jsonDetailsToggle(anchor)`, `jsonDetails(anchor)`, `jsonRawToggle(anchor)`,
  `jsonRaw(anchor)`, `jsonRawCopy(anchor)`, `jsonShowRemoved`
  (`json-show-removed`), `jsonExpandAll`, `jsonCollapseAll`, `jsonTree`
  (`json-tree`), `jsonText` (`json-text`). Die Knöpfe im Dialog: Core-IDs
  `core.modal-action.copy` und `core.modal-action.close`.
- **Texte** (`locales/*.json`, neuer Block `jsonView`, plus `toolbar.json` und
  `hint.json`): `toolbar.json` „JSON“; `hint.json` „Die Vorlage so ansehen, wie
  sie gespeichert wird (nur Anzeige)“; `jsonView.title` „Vorlage als JSON –
  {{name}}“; `jsonView.copy` „JSON kopieren“; `jsonView.close` „Schließen“;
  `jsonView.copied` „In die Zwischenablage kopiert“; `jsonView.readOnly` „Nur
  Anzeige – zeigt den aktuellen Stand, auch ungespeicherte Änderungen.“;
  `jsonView.mode.cards` „Karten“; `jsonView.mode.split` „Baum + JSON“;
  `jsonView.counts` „{{forms}} Formulare · {{fields}} Felder · {{removed}}
  entfernt“; `jsonView.removed` „entfernt“; `jsonView.showRemoved` „Entfernte
  anzeigen“; `jsonView.expandAll` „Alle Details auf“; `jsonView.collapseAll`
  „Alle zu“; `jsonView.details` „Details“; `jsonView.raw` „Rohdaten“;
  `jsonView.copyRaw` „Kopieren“; `jsonView.fieldCount` „{{count}} Felder“;
  `jsonView.position` „Pos. {{position}}“. en und fr entsprechend übersetzen.

## Abschnitte (TF = Test zuerst)

| § | Ziel | In einfachen Worten | Berührt | Test |
|---|---|---|---|---|
| 1 | `buildJsonView`, `elementJson`, `anchorOf` | JSON in farbige Zeilen mit Sprungmarken zerlegen und zählen | neu `json-view/model.ts` | TF, neu `model.test.ts`: `text` gleich `JSON.stringify(…, null, 2)`; Zeilen zusammengesetzt gleich `text`; Anker auf den öffnenden Zeilen jedes Formulars und Felds (auch im Unterformular), `end` auf der schließenden; Token-Arten für Schlüssel, Text, Zahl, `true`/`false`, `null`, Klammern; Zähler mit entfernten Elementen und Unterformularen; Sonderzeichen (Anführungszeichen, Backslash in einer Regex) bleiben gültiges JSON. Daten: eigene kleine Vorlage im Test, über `templateToRequest` gebaut |
| 2 | `createCopyFeedback` | Kurzzeit-Merker „kopiert“ für den Dialog | neu `json-view/copyFeedback.ts` | TF, neu `copyFeedback.test.ts` mit Fake-Timern: `show` → `true`, nach der Dauer `false`, Listener werden benachrichtigt, erneutes `show` verlängert |
| 3 | `JsonLines` und `JsonCardsView` | Rohzeilen anzeigen; Karten mit Details und Rohdaten je Element | neu `json-view/JsonLines.tsx`, `json-view/JsonCardsView.tsx`, `testIds.ts`, Texte | TF, neu `JsonCardsView.test.tsx` (Rendern mit Theme und i18n des Plugins): eine Karte je Formular und Feld, Unterformular unter seinem Feld; entfernte markiert und per `jsonShowRemoved` ausblendbar; Details zeigen nur nicht leere Attribute; Rohdaten zeigen `elementJson`; „Kopieren“ ruft `navigator.clipboard.writeText` mit `elementJson`; „Alle Details auf/zu“ |
| 4 | `JsonSplitView` mit gekoppeltem Scrollen | Baum links, JSON rechts, Scrollen und Klick laufen synchron | neu `json-view/JsonSplitView.tsx`, neu `json-view/scrollSync.ts` | TF für die reine Funktion `topAnchor(anchors: { anchor: string; top: number }[], scrollTop: number): string \| undefined` (das innerste Element, dessen Oberkante am oder über `scrollTop + 8` liegt) in `scrollSync.test.ts`; Komponententest `JsonSplitView.test.tsx`: Baum- und JSON-Spalte vorhanden, Klick auf eine Karte markiert sie und die Ankerzeilen und ruft das Scrollen der rechten Spalte auf (`scrollTo` im Test gemockt). Das echte Scrollverhalten wird in §6 im Browser geprüft |
| 5 | Dialog öffnen: `TemplateJsonView`, `createCopyFeedback` angebunden, `useTemplateJsonDialog`; Knopf in `EditorFooter`, Aufruf in `EditorBody` | Der Knopf öffnet den Dialog mit der aktuellen Vorlage | neu `json-view/TemplateJsonView.tsx`, neu `json-view/useTemplateJsonDialog.tsx`, `editor/EditorFooter.tsx` (Prop `onShowJson(): void`, Knopf unter „Speichern“, `variant="outlined"`, `size="small"`, `fullWidth`, Symbol `DataObject` aus `@mui/icons-material`, mit `HintTooltip` und `hint.json`), `pages/EditorPage.tsx` (`const showJson = useTemplateJsonDialog(template)`; `onShowJson={() => void showJson()}`), Texte, Test-IDs | TF, neu `tests/implementation/integration/app/plugins/processBuilderJsonView.test.tsx` mit `processBuilderHost`: Vorlage `t1` öffnen, ein Label ändern (ungespeichert), `jsonButton` klicken → Dialog (`core.modal`) mit `jsonView`; Text in `jsonText` (nach Umschalten auf „Baum + JSON“) gleich `JSON.stringify(templateToRequest(<Entwurf>, "\|$\|"), null, 2)` – den Entwurf im Test aus den geladenen Antworten und der Änderung nachbauen oder den Text auf das geänderte Label und einen entfernten Eintrag prüfen; „JSON kopieren“ ruft `writeText` mit demselben Text, Dialog bleibt offen, `jsonCopied` erscheint; ohne `navigator.clipboard` fehlt „JSON kopieren“; „Schließen“ schließt, „Speichern“ ist weiter aktiv, Name und Label unverändert; der Knopf ist auch im Vorschau-Modus und bei einer neuen, leeren Vorlage da. Bestehende Tests von `EditorFooter` und dem Editor bleiben grün |
| 6 | Doku und Integration | Doku nachziehen, alles zusammen prüfen | `docs/techdocs/architecture.md` (Zeile `process-builder`: Knopf „JSON“ im Fuß und die Ansicht), `docs/development/interfaces/plugins/process-builder/editor.md` (Abschnitt JSON-Ansicht, neue Test-IDs), `docs/development/interfaces/plugins/process-builder.md` falls er Bausteine aufzählt | kein TF; `npm test`, `npm run lint`, `npm run build`; Abnahmepunkte 1–7 der Spec abhaken; im Browser (Dev-Server mit Replay-Backend `TASK-142`, falls es eine Vorlage liefert; sonst eine neue Vorlage im Builder anlegen) einmal beide Ansichten, das gekoppelte Scrollen und Kopieren ansehen und einen Screenshot für den Owner machen; Leistung: in einem einmaligen Messlauf (Komponententest oder Browser) eine erzeugte Vorlage mit 300 Feldern öffnen und Zeit bis zur Anzeige sowie das Scrollen beurteilen, Ergebnis in die Notizen |

### Einzelheiten zu §3 (Karten)

- Formular: `Paper` (`elevation={1}`), Kopf mit Symbol `fieldTypeIcons.form`,
  `form_label`, `form_name` (Festschrift, klein, `text.secondary`),
  `jsonView.fieldCount` (aktive Felder), `jsonView.position`, Knöpfe Details
  und Rohdaten (`IconButton`, `ExpandMore` und `DataObject`).
- Feld: Zeile in einem umrandeten `Box`: Symbol des Typs
  (`fieldTypeIcons[field_type]`), `field_label`, Typ als `Chip`
  (`size="small"`), `field_name` (Festschrift, abgeschnitten mit „…“), die
  zwei Knöpfe. Ein Feld mit `child_forms` zeigt darunter das Unterformular
  eingerückt (`ml: 3`) als Karte mit linkem Rand in `warning.main`.
- Entfernt (`active: false`): `opacity: 0.55`, gestrichelter Rand, `Chip`
  „entfernt“ (`color="error"`, `variant="outlined"`).
- Details: Liste `Schlüssel – Wert` aller Attribute außer `form_fields` und
  `child_forms`, ohne `null`, `undefined` und leere Listen; Objekte und
  Listen als einzeiliges JSON.
- Rohdaten: `JsonLines` aus `buildJsonView`-artiger Zerlegung des Elements
  (`buildJsonView` darf dafür eine zweite Einstiegsfunktion
  `buildLines(value: unknown): JsonLine[]` exportieren), mit Knopf „Kopieren“.
- Auf-/Zu-Zustand je Anker im State von `JsonCardsView` (`Set<string>` für
  Details und für Rohdaten getrennt).

### Einzelheiten zu §4 (Baum + JSON)

- Zwei gleich breite Spalten (`display: grid`, `gridTemplateColumns: "1fr 1fr"`,
  `gap: 2`), jede mit eigenem `overflow: auto`, Höhe `100%`.
- Links: Formulare als umrandete Bereiche (linker Rand `primary.main`,
  Unterformulare `warning.main`, eingerückt), Felder als kleine Karten
  (Label, `field_name`, Typ-`Chip`, `#field_order`); jedes Element trägt
  `data-anchor`.
- Kopplung: `onScroll` der einen Spalte → `topAnchor` aus den Oberkanten der
  `data-anchor`-Elemente dieser Spalte (relativ zum Spalteninhalt) → in der
  anderen Spalte das Element mit demselben Anker so scrollen, dass es gleich
  weit unter der Oberkante steht. Eine Sperre (Ref mit der auslösenden
  Spalte, nach 100 ms zurückgesetzt) verhindert das Hin-und-her. Der aktive
  Anker steht im State und markiert beide Seiten.
- Klick auf ein Element links: aktiver Anker setzen, rechte Spalte mit
  `scrollTo({ top, behavior: "smooth" })` dorthin.
- Oberkanten werden beim Scrollen gemessen (`getBoundingClientRect`), nicht
  zwischengespeichert; reicht das bei 300 Feldern nicht (§6), auf eine
  einmal beim Mount und bei `ResizeObserver` gemessene Liste umstellen.

Stopp und fragen, wenn:

- §1: `TemplateRequest`/`RequestForm`/`RequestField` nicht aus `model/wire.ts`
  importiert werden können, ohne die Datei zu ändern.
- §5: `actions`/`height` von `TASK-143` nicht wie in `modals.md` beschrieben
  vorhanden sind oder sich anders verhalten; oder ein bestehender Test von
  `EditorFooter`/Editor geändert werden müsste (außer dass ein neuer Knopf im
  Fuß steht).
- §5: das Öffnen des Dialogs den Entwurf, `dirty` oder den Schutz vor
  ungespeicherten Änderungen beeinflusst.
- §6: die Leistung bei 300 Feldern spürbar schlecht ist – nicht selbst
  Funktionen streichen, sondern Messwerte und Vorschlag dem Owner vorlegen.
- Irgendwo: Doku und Code decken sich nicht, oder das Mockup und die Spec
  widersprechen sich (die Spec gilt; nachfragen, wenn unklar).

Dimensions: Domänenlogik §1 (Zerlegung, Zähler), Zustand §2 (Rückmeldung)
und §3–§4 (Auf/Zu, aktiver Anker), Oberfläche §3–§5, Schnittstellen §5
(Aufruf des Core-Dialogs, neuer Prop an `EditorFooter`), Fehlerbehandlung §5
(ohne Zwischenablage kein Kopierknopf; Fehler beim Kopieren gehen über den
Core-Dialog an die zentrale Erfassung), Tests je Abschnitt, Doku §6,
Integration §6; nicht berührt: Persistenz, Laden, Konfiguration, Sicherheit,
Migration, Backend.

## Arbeitsweise

- Erst starten, wenn `TASK-143` mindestens `Awaiting confirmation` hat und
  auf `development` gepusht ist.
- Ablauf nach Skill `claude-harness:worktree` (Status `In progress` beim
  Start, am Ende `Awaiting confirmation`; Notizen von `TASK-144` führen).
- Die Spec und die Notizen entscheiden; ergibt sich beim Bauen etwas, das sie
  nicht regeln, wird nicht geraten: fragen und als offenen Punkt notieren.
- Die Speicherlogik (`model/wire.ts`, `templates/useTemplateSave.ts`) und
  `src/core` werden nicht geändert.
- Keine neuen Abhängigkeiten. Das Mockup aus den Notizen von `STORY-034`
  ist nur Anschauung; Farben und Abstände kommen aus dem MUI-Theme.
