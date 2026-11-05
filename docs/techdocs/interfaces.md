# Schnittstellen

<!-- Nur öffentliche Schnittstellen: API, CLI, Dateiformate, Hooks, Ereignisse. -->

## Logging (Core-API)

- Zweck: Core und Plugins schreiben Meldungen über dieselbe Schnittstelle. Jeder Eintrag trägt Level und Herkunft (`core` oder Plugin-ID). Wohin die Einträge gehen, bestimmen austauschbare Ausgaben.
- Aufruf: alles aus `src/core` (`index.ts`).
  - `logging.forOrigin(origin)` liefert einen `Logger` mit fester Herkunft (`core` oder Plugin-ID in kebab-case; eine ungültige Herkunft wirft einen Fehler). Derselbe `origin` liefert denselben `Logger`.
  - In Komponenten: `useLogger()` liefert den `Logger` der nächsten `LoggerOriginProvider origin="…"`, sonst den für `core`.
  - `logger.debug | info | warn | error(input)` mit `string` (nur `message`) oder `LogInput`; der Rückgabewert ist der `LogEntry`.
  - Ausgaben: `logging.addSink(sink, { level, origins? })`, `logging.removeSink(name)`. Mitgeliefert: `ConsoleSink` (Name `console`, beim Start registriert), `BackendSink` (Name `backend`, beim Start registriert, siehe „Log-Ausgabe ans Backend“) und `MemorySink` (Einträge in `entries`, für Tests von Core und Plugins). Eine eigene Ausgabe implementiert `LogSink` (`name`, `write(entry, context)`).
  - `logging.configure(config)` setzt die Level und Grenzen aus der App-Config (siehe `configuration`); `logging.effectiveLevel(sinkName, origin)` liefert das wirksame Level einer Ausgabe.
  - `createLogging()` erzeugt ein unabhängiges Logging-Objekt ohne Ausgaben (für Tests); `toLoggable(value, limits?)` wandelt beliebige Werte in eine JSON-taugliche, begrenzte Kopie.
- Eingabe (`LogInput`, alle Felder optional):

  | Feld | Inhalt |
  |---|---|
  | `element` | Test-ID des Elements (`<owner-id>.<element>`) |
  | `action` | Was passiert ist, z. B. `click`, `submit`, `load-config` |
  | `message` | technischer Text, sprachunabhängig |
  | `userMessage` | Schlüssel oder Text der Nutzermeldung; setzt nur `reportError` |
  | `data` | beliebiger Wert |
  | `error` | Fehlerobjekt oder beliebiger geworfener Wert |

- Ausgabe (`LogEntry`): die Felder aus `LogInput` unverändert, dazu `id` (8 Hex-Zeichen, je Eintrag), `time` (ISO), `level`, `origin`, `sessionId` (32 Hex-Zeichen, je Seitenaufruf gleich) und `route` (`window.location.pathname`).
- Level: `debug`, `info`, `warn`, `error`. Jede Ausgabe hat ein Mindest-Level, das sich je Herkunft überschreiben lässt (in beide Richtungen). Die Ausgabe erhält einen Eintrag, wenn sein Level das wirksame Level für seine Herkunft erreicht.
- Konsolen-Ausgabe: erste Zeile `HH:MM:SS.mmm LEVEL origin | element | action | message` (leere Teile entfallen), danach `id=<Eintrags-ID>`, `error` immer, `data` nur als umgewandelte Kopie und nur, wenn das wirksame Level der Konsole für die Herkunft `debug` ist.
- Standard und Puffer: Bis zum ersten `configure` zeigt die Konsole ab `debug` (Entwicklungsmodus), sonst ab `warn`. Einträge, die eine Ausgabe dabei wegen ihres Levels nicht erhalten hat, werden gemerkt (höchstens 500, die ältesten fallen heraus) und beim ersten `configure` den Ausgaben zugestellt, deren neues Level sie erreichen. Danach wird nichts mehr gemerkt.
- Fehler: Eine Ausgabe, die beim Schreiben wirft, stört weder den Aufruf noch andere Ausgaben; der Fehler geht einmal je Ausgabe per `console.error` hinaus.
- Nicht ins Log gehören Geheimnisse (Tokens, Passwörter, Cookies, Authorization-Header). Der Logger schwärzt nichts: wer `data` füllt, ist dafür verantwortlich, dass keine Geheimnisse darin stecken. Patientendaten sind in `data` erlaubt, weil das Backend intern ist; die Konsole zeigt `data` im Normalbetrieb nie.

## Log-Ausgabe ans Backend

- Zweck: Log-Einträge erreichen das Backend-Log, damit der Support über Fehler-ID und Sitzungs-ID aus einem Fehlerdialog den Eintrag und die Sitzung davor findet.
- Endpunkt: `POST persistLogFromUi`, ein Eintrag je Anfrage, angemeldet über das Cookie (`credentials: "include"`). Format: Spec von `STORY-009` (`docs/todo/items/STORY-009/STORY-009_spec.md`). Übernommen werden `id`, `time`, `level`, `origin`, `sessionId`, `route`, `element`, `action`, `message`, `userMessage`; `error` und `data` werden mit den Grenzen aus `logging.limits` umgewandelt; leere Felder entfallen. `error` geht als `{ name, message, stack?, cause? }`, `cause` gleich aufgebaut; ein Wert, der kein Fehlerobjekt ist, als `{ "name": "NonError", "message": "<Wert als Text>" }`.
- Aufruf (Core-API, `src/core/index.ts`):

  ```ts
  logging.addSink(
    new BackendSink({ url, canSend: () => loggedIn, onFailure: (kind) => { … }, fetch? }),
    { level: "warn" },
  );
  ```

  | Option | Bedeutung |
  |---|---|
  | `url` | Adresse des Endpunkts |
  | `canSend` | `false` vor dem Login: Einträge werden fürs Backend verworfen (in der Konsole stehen sie weiter) |
  | `onFailure` | wird mit `"unauthorized"` (401, 407) oder `"unreachable"` (nach allen Versuchen) aufgerufen |
  | `fetch` | Ersatz für das globale `fetch`, z. B. der Mock oder in Tests ein Fake |

- Verhalten: `write` gibt sofort zurück und wirft nie; gesendet wird im Hintergrund. `keepalive` gilt bis 60 000 Byte Inhalt (Browser lehnen es über 64 kB ab), größere Einträge gehen ohne. Antworten:

  | Ergebnis | Verhalten |
  |---|---|
  | 2xx | fertig |
  | Netzwerkfehler, 5xx | zwei weitere Versuche nach 1 s und 3 s, dann `onFailure("unreachable")` |
  | 401, 407 | kein weiterer Versuch, `onFailure("unauthorized")` |
  | anderer 4xx (z. B. 400, 413) | kein weiterer Versuch, Eintrag verworfen |

  Jeder endgültige Fehlschlag geht per `console.warn` hinaus (`Log entry <id> not sent to the backend (…)`, bei 400 mit dem Antworttext), nie über den Logger. Außer den laufenden Versuchen hält die Ausgabe nichts.
- Einbindung (`src/app/logging/`): `installBackendLogging()` registriert die Ausgabe als Erstes in `main.tsx` mit Mindest-Level `warn` (überschreibbar über `logging.outputs.backend`); sie wird nie ausgehängt. Gesendet wird erst, wenn `startApp` nach dem Laden der App-Config `connect({ url, canSend, onFailure })` aufgerufen hat: Die Adresse ist `<api.url>/persistLogFromUi`, `canSend` ist wahr nur bei angemeldetem Nutzer, und `onFailure(kind)` bekommt jeden endgültigen Fehlschlag (`unauthorized` oder `unreachable`); `startApp` verdrahtet es mit `ConnectionMonitor.report` (siehe „Verbindungsverlust“).
- Mock: Bis das Backend das Format annimmt (`STORY-009`), geht jede Anfrage an `mockLogBackend` statt ans Netz. Er prüft den Inhalt gegen `src/app/logging/backendLogEntry.schema.json` (das Format aus `STORY-009`, Zusatzfelder erlaubt) und antwortet 204 oder 400 mit den Abweichungen; eine Abweichung erscheint so als Warnung in der Konsole. Für die echte Anbindung entfällt der Mock.

## Dialoge (Core-API)

- Zweck: Der Core stellt Hinweise, Rückfragen und Dialoge mit eigenem Inhalt als allgemeine Schnittstelle zum Nutzer bereit. Die Dialoge sind die Fehleranzeige, wissen aber nichts vom Logging. Wann ein Dialog und wann ein Banner, steht bei „Banner“ (Architekturregel core 1): Ein Dialog, wenn der Nutzer handeln muss oder etwas verloren gehen kann.
- Aufruf: alles aus `src/core` (`index.ts`). `modals` ist ein gewöhnliches Objekt und von überall aufrufbar, auch außerhalb von React (z. B. beim Laden der Config). `useModals()` liefert in Komponenten dasselbe Objekt. `ModalHost` zeigt den vordersten Dialog und ist in `src/app/main.tsx` ganz oben eingehängt, sodass Dialoge auch vor dem Login und vor dem Laden der Plugins erscheinen. `createModals()` erzeugt ein unabhängiges Objekt (für Tests; `ModalHost` nimmt es über `modals` entgegen).

  ```ts
  await modals.alert({ severity: "warning", title, message, details });
  const ok: boolean = await modals.confirm({ title, message, confirmText, cancelText });
  const { confirmed, data } = await modals.confirmWithBody({
    title, message, maxWidth: "md",
    initialData: { selectedForm: "" },
    body: ({ data, setData, updateData }) => <FormSelect … />,
  });
  ```

- Eingabe:

  | Feld | Gilt für | Bedeutung |
  |---|---|---|
  | `severity` | Hinweis | `error`, `warning`, `info`, `success`; Standard `info` |
  | `title` | alle | Ohne Angabe: Standardtitel des Schweregrads, bei Bestätigungen „Bestätigung erforderlich“ |
  | `message` | alle | Nutzermeldung, Zeilenumbrüche bleiben erhalten; ohne Angabe entfällt die Zeile |
  | `details` | Hinweis | Liste `{ label, value }` für Technisches (z. B. Zeitpunkt, Sitzungs-ID, Fehlermeldung), zugeklappt; „Kopieren“ erscheint nur, wenn `navigator.clipboard` verfügbar ist (HTTPS oder localhost) |
  | `confirmText`, `cancelText` | Bestätigungen | Button-Texte; Standard „Bestätigen“ / „Abbrechen“ |
  | `maxWidth` | alle | `xs` bis `xl`, Standard `sm` |
  | `initialData`, `body` | mit Inhalt | Anfangsdaten und Inhalt; `body` bekommt `data`, `setData` (ersetzt) und `updateData` (führt ein Teilobjekt zusammen) |

  Texte (`title`, `message`, Button-Texte, `label`) sind ein `Text`: ein fertiger Text (z. B. vom Backend) oder `{ key, params? }` als i18n-Schlüssel, optional mit Namespace (`variant-filter:errors.x`), sonst gilt `core`. Übersetzt wird erst beim Anzeigen.
- Ausgabe: `alert` liefert ein `Promise<void>`, das sich erfüllt, wenn der Nutzer den Hinweis schließt. `confirm` liefert `true` nur bei „Bestätigen“, sonst `false`. `confirmWithBody` liefert `{ confirmed, data }`; `data` ist der letzte Stand des Inhalts, auch bei Abbruch. Jede Anfrage beginnt mit ihren eigenen `initialData`.
- Verhalten: Alle Anfragen kommen in eine gemeinsame Warteschlange und erscheinen einzeln in Eingangsreihenfolge, ohne Vorrang einer Art; gleiche Hinweise werden nicht zusammengefasst. Anfragen vor dem Einhängen von `ModalHost` warten und erscheinen danach. Hinweise schließen per „Schließen“, Escape und Klick daneben; Bestätigungen nur über ihre Buttons. Es gibt kein Schließen durch Code; Hinweise, die von selbst verschwinden oder per Code geschlossen werden, sind die Banner (siehe „Banner“).
- Fehler: Wirft der Inhalt einer Bestätigung beim Rendern, wird die Anfrage mit `confirmed: false` und den letzten Daten beantwortet und die Warteschlange läuft weiter. Geloggt wird der Fehler nicht von den Dialogen, sondern zentral (`onCaughtError`, siehe „Unbehandelte Fehler“).
- Test-IDs: `coreTestIds.modal*` (`core.modal`, `-title`, `-message`, `-body`, `-details-toggle`, `-details`, `-details-copy`, `-close`, `-confirm`, `-cancel`).

## Banner (Core-API)

- Zweck: Der Core stellt neben den Dialogen eine zweite Schnittstelle für Hinweise bereit: Banner direkt unter der App-Leiste. Sie blockieren nichts, der Nutzer kann sie wegklicken, sie können von selbst verschwinden, und Code kann ihren Text ändern oder sie schließen (z. B. für die Warnung bei Verbindungsverlust, siehe „Verbindungsverlust“).
- Regeln für die Nutzung (Architekturregel core 1, `TASK-055`): Banner geben nützliche, aber nicht wichtige Informationen (z. B. „Gespeichert“) und protokollieren nicht jeden Schritt, damit nicht ständig ein Banner oben steht. **Bleibende Zustands-Banner sind extrem selten**; Maßstab ist der Verbindungsverlust.
  - Banner oder Dialog: Es entscheiden die Folgen. Ein Dialog (`modals`), wenn der Nutzer handeln muss oder etwas verloren gehen kann, falls er die Meldung übersieht (z. B. „Speichern fehlgeschlagen, PIZ schon vergeben“: die Eingaben sind nicht gespeichert). Sonst darf es ein Banner sein (z. B. „Bitte prüfen Sie die markierten Felder“: die Felder sind ohnehin markiert). Die Schwere entscheidet nicht.
  - Dauer nach Art der Meldung: Ein **Ereignis** (gerade passiert) ist kurz und schließt von selbst, etwa 4 Sekunden (`autoHideMs: 4000`). Ein **Zustand** (gilt weiter) bleibt, solange er gilt, ist nicht wegklickbar (`dismissible: false`) und wird von seinem Besitzer geschlossen, sobald er endet. Eine Meldung, die man nicht übersehen darf und die kein Zustand ist (Abmeldung), bleibt, bis sie geschlossen wird. Die Schwere (`success`, `info`, `warning`, `error`) ist nur Farbe und Symbol.
  - Zustands-Banner darf zeigen, wem der Zustand gehört: der Core (Verbindung, Anmeldung) oder ein Plugin (z. B. fehlt eine zweite Datenbank des Plugins). Der Besitzer MUSS ihn über das Handle schließen. Eine Sicherung gegen hängende Banner (etwa Bindung an die Lebensdauer des Plugins) gibt es noch nicht; sie wird gebaut, sobald das erste Plugin einen Zustands-Banner braucht.
  - Erfolgsmeldung nach dem Speichern: fürs Erste nach jedem erfolgreichen Speichern ein kurzer Erfolgs-Banner. Er entsteht an einer einzigen Stelle, `usePatientSave()` (Bearbeiten und Neuanlage); dort ist auch der Umschaltpunkt, falls es zu viele Banner werden: Dann zeigt man ihn nur noch, wenn das Ergebnis sonst nicht sichtbar ist (das Formular bleibt offen). Eine Einstellung dafür gibt es bewusst nicht.
  - Heutige Nutzung: Verbindungsverlust (Zustand, `warning`, nicht wegklickbar), Abmeldung nach Verbindungsverlust (`info`, bis geschlossen), „Gespeichert“ (Ereignis, `success`, 4 s), Formularhinweis „Bitte prüfen Sie die markierten Felder“ (Ereignis, `warning`, 4 s), unbekannte Einträge unter `plugins.<id>.features` (Zustand, `warning`, ein gemeinsamer Banner mit je Plugin einer Zeile, wegklickbar, bis zum Neuladen oder Abmelden; siehe „Plugins“, `reportFeatureFindings`). Alle erfüllen die Regeln; schwere Fehler sind Dialoge.
- Aufruf: alles aus `src/core` (`index.ts`). `banners` ist ein gewöhnliches Objekt und von überall aufrufbar, auch außerhalb von React. `useBanners()` liefert in Komponenten dasselbe Objekt. `createBanners()` erzeugt ein unabhängiges Objekt (für Tests; `BannerHost` nimmt es über `banners` entgegen). `BannerHost` zeigt die Banner und steht einmal im `RootLayout`, direkt unter der App-Leiste, also in jedem Zustand des Starts (angemeldet, Login-Seite, gestoppter Start); ohne Banner nimmt er keinen Platz ein.

  ```ts
  const banner = banners.show({
    severity: "warning",
    message: { key: "connection.lost", params: { count: 1 } },
    dismissible: false,
  });
  banner.update({ message: { key: "connection.lost", params: { count: 2 } } });
  banner.close();
  ```

- Eingabe von `banners.show(request)`:

  | Feld | Bedeutung |
  |---|---|
  | `severity` | `error`, `warning`, `info`, `success`; Standard `info` |
  | `title` | Titel; ohne Angabe gibt es keinen |
  | `message` | Pflicht; Nutzermeldung, Zeilenumbrüche bleiben erhalten |
  | `actions` | Buttons: Liste von `{ label, onClick, keepOpen? }` (siehe unten) |
  | `dismissible` | Standard `true`: ein X oben rechts schließt das Banner; `false` zeigt keins |
  | `autoHideMs` | Zeit in Millisekunden, nach der das Banner verschwindet; ohne Angabe bleibt es stehen |

  Texte (`title`, `message`, `label`) sind ein `Text` wie bei den Dialogen (fertiger Text oder `{ key, params? }`, übersetzt beim Anzeigen).
- Ausgabe: `show` liefert ein Handle. `update(patch)` ändert nur die genannten Felder (der Timer von `autoHideMs` startet nur neu, wenn `autoHideMs` im Patch steht). `close()` darf mehrfach aufgerufen werden; `update` nach dem Schließen bewirkt nichts. Ein Handle wirkt nur auf sein eigenes Banner.
- Weitere Funktionen: `clear()` schließt alle Banner, sichtbare und wartende; ihre Handles verhalten sich danach wie geschlossen. `configure({ maxVisible })` wendet die Einstellung der App-Config an (siehe `configuration`, Abschnitt `banners`); `startApp` ruft sie einmal beim Start.
- Verhalten:
  - Banner stehen untereinander in Eingangsreihenfolge, das älteste oben, und schieben den Inhalt nach unten.
  - Höchstens `banners.maxVisible` sind sichtbar (Standard 20); weitere warten und rücken nach, wenn eines schließt. Ein bereits sichtbares Banner bleibt, auch wenn die Grenze nachträglich niedriger wird. `close` und `update` wirken auch bei einem wartenden Banner.
  - Der Timer von `autoHideMs` startet, wenn das Banner sichtbar wird; ein wartendes Banner läuft nicht ab.
  - Wechselt die Anmeldestelle zu `unauthenticated` (Abmeldung während der Arbeit nach 401/407), ruft `startApp` `banners.clear()`, und zwar sofort beim Wechsel; ein danach angefordertes Banner (z. B. ein Hinweis zur Abmeldung) bleibt.
- Buttons: Jeder Button hat `label` und `onClick(banner)`, auch asynchron; die Funktion bekommt das Handle ihres Banners. Der Button ist gesperrt, solange die Funktion läuft. Danach schließt das Banner, außer der Button hat `keepOpen: true`. Wirft die Funktion oder wird ihre Promise abgelehnt, bleibt das Banner stehen und der Fehler geht an die zentrale Meldestelle für unbehandelte Fehler (`unhandledErrors.report`, Aktion `banner-action`, siehe „Unbehandelte Fehler“).
- Test-IDs: `coreTestIds.bannerHost`, `banner` (das Banner trägt zusätzlich `data-severity`), `bannerTitle`, `bannerMessage`, `bannerClose` und `bannerAction(index)` (`core.banner-host`, `core.banner`, `-title`, `-message`, `-close`, `core.banner-action.<index>`). Text: `core:banners.close` (de, en, fr).
- Entscheidungen und Gründe: Notizen von `TASK-042`.

## Ungespeicherte Änderungen (Core-API)

- Zweck: Ein Wechsel der Seite soll keine ungespeicherten Eingaben unbemerkt verwerfen. Eine Seite oder ein Plugin meldet dem Core, dass sie ungespeicherte Änderungen hat; der Core hält dann einen Wechsel des Pfads (Tab, Sidebar-Eintrag, eingegebene Adresse) an, bis der Nutzer „Änderungen verwerfen?“ beantwortet hat, und warnt beim Neuladen oder Schließen des Browser-Tabs. Der Mechanismus kennt keine Fachdaten; er gilt für Patienten wie für später bearbeitete Prozesse oder anderes.
- Aufgabenteilung: Der Core hält standardmäßig nur einen Wechsel des **Pfads** an, denn der Pfad wählt die Ansicht (Architekturregel plugins 2.3). Was innerhalb der Seite geschieht (z. B. eine andere Tabellenzeile oder der Ansichts-Parameter `?edit=`), regelt die Seite selbst, solange sie nichts anderes wünscht. Wer auch Wechsel anhalten lassen will, bei denen sich nur die Query ändert (anderer Patient über das Patientenfeld, Ansichts-Parameter, Zurück-Knopf innerhalb der Seite), meldet mit `scope: "query"`. Plugins wissen nichts voneinander; was mehrere betrifft, löst der Core.
- Aufruf: alles aus `src/core` (`index.ts`). Eine Seite ruft in einer Komponente auf:

  ```ts
  useUnsavedChanges(isDirty, { message: { key: "mein-plugin:form.discard.message" } });
  ```

  Mit der Option `scope: "query"` hält der Core auch Wechsel an, die nur die Query ändern:

  ```ts
  useUnsavedChanges(isDirty, { message: { key: "mein-plugin:form.discard.message" }, scope: "query" });
  ```

  `scope` ist `"path"` (Standard, wie ohne Option) oder `"query"`; ändert sich der Wert, wird er übernommen.

  Solange `isDirty` wahr ist, gilt die Meldung. Sie fällt weg, wenn `isDirty` falsch wird (z. B. nach dem Speichern oder Verwerfen) und wenn die Seite verschwindet; ein Abmelden von Hand ist nicht nötig. `message` ist optional und ein `Text` wie bei den Dialogen (fertiger Text oder `{ key, params? }`; ein Schlüssel mit Namensraum wie `patient:…` wird beim Anzeigen übersetzt, also in der dann gültigen Sprache). Ändert sich der Inhalt von `message`, wird er übernommen. `unsavedChanges` ist das zentrale Register (`report`, `hasChanges`, `holdsQuery`, `bypassOnce`, `isBypassed`, `subscribe`, `getSnapshot`) und von überall aufrufbar; `createUnsavedChanges()` erzeugt ein unabhängiges (für Tests; `UnsavedChangesGuard` nimmt es über `registry` entgegen).
- Verhalten:
  - `UnsavedChangesGuard` steht einmal im `AppFrame` (`useBlocker` des Routers) und hält einen Wechsel des Pfads an, solange mindestens eine Meldung aktiv ist. Eine Änderung nur der Query bei gleichem Pfad (auch der Zurück-Knopf) hält er nur an, solange mindestens eine aktive Meldung `scope: "query"` hat; eine Änderung nur des Hashs hält er nie an.
  - Bei mehreren Meldungen fragt er einmal. Der Dialog führt die Texte aller Meldungen untereinander auf (gleiche Texte einmal); Meldungen ohne eigenen Text und eine Rückfrage ganz ohne Texte zeigen den allgemeinen Text `core:unsavedChanges.message`. Titel und Knöpfe („Verwerfen“, „Weiter bearbeiten“) kommen ebenfalls aus `core:unsavedChanges.*` (de, en, fr).
  - „Verwerfen“ lässt den Wechsel weiter; die Seite geht weg, ihre Meldung fällt damit weg. „Weiter bearbeiten“ lässt Adresse und Eingaben unverändert; ein späterer Versuch fragt erneut.
  - Neuladen und Schließen des Tabs: Der Guard setzt `preventDefault` auf `beforeunload`, solange eine Meldung aktiv ist; der Browser fragt dann mit seinem eigenen Dialog (Text nicht änderbar).
- Selbst weiternavigieren: Verlässt eine Seite die Adresse bewusst, etwa nach dem Speichern oder nach einer eigenen Rückfrage, soll nicht ein zweites Mal gefragt werden. Dafür gibt es `useNavigateUnguarded()` (aus `src/core`): Es liefert eine Funktion `(to, options?)` wie `useNavigate`, die den Schutz für genau diese eine Navigation überspringt (`unsavedChanges.bypassOnce`). Die Meldung der Seite bleibt bestehen und gilt für den nächsten Wechsel wieder, auch wenn die Navigation nicht stattfand. Die Funktion bleibt über Renderings gleich. Ein Zurücknehmen der Meldung über `isDirty` wirkt erst nach dem nächsten Render und reicht dafür nicht.
- Test-IDs: keine eigenen; der Dialog trägt `coreTestIds.modal*`.
- Entscheidungen und Gründe: Notizen und Spec von `TASK-054` (Pfad) und `TASK-074` (Query, Überspringen).

## reportError (Core-API)

- Zweck: Ein Fehler, von dem das Backend nichts weiß, wird in einem Aufruf geloggt und dem Nutzer als Hinweis gezeigt. `reportError` ist die einzige Stelle, die Logging und Dialoge verbindet; nur loggen (`logger.error`) und nur einen Dialog zeigen (`modals.alert`) bleiben unverändert möglich.
- Wann:

  | Art | Beispiele | Weg |
  |---|---|---|
  | A. Fachliche Fehler vom Backend | Speichern fehlgeschlagen, PIZ schon vorhanden, Validierung | `modals.alert` mit der Meldung des Backends als `message` und seinem `detailedMessage` als Detail-Zeile; kein Log-Eintrag, das Backend loggt selbst |
  | B. Fehler in der Kommunikation mit dem Backend | nicht erreichbar, 404, Timeout, 500 ohne verwertbare Antwort | `reportError` |
  | C. Fehler im Frontend | Config ungültig, Plugin lädt nicht, Absturz einer Seite | `reportError` |

  Welche Antwort des Backends zu A und welche zu B wird, entscheidet die API-Schicht zentral (`STORY-005`).
- Aufruf: alles aus `src/core` (`index.ts`). `errors.forOrigin(origin)` liefert die Funktion `reportError` mit fester Herkunft (`core` oder Plugin-ID in kebab-case, sonst Fehler; dieselbe Herkunft liefert dieselbe Funktion). In Komponenten liefert `useReportError()` die Funktion für die Herkunft der nächsten `LoggerOriginProvider`, sonst für `core`. `createErrors({ logging, modals })` verbindet eigene Instanzen (für Tests).

  ```ts
  await errors.forOrigin("process-manager")({
    element: "process-manager.save-button",
    action: "click",
    userMessage: { key: "process-manager:errors.save-unreachable" },
    message: "POST childForm failed",
    error,
    data: form,
  });
  ```

- Eingabe (`ReportErrorInput`):

  | Feld | Pflicht | Bedeutung |
  |---|---|---|
  | `userMessage` | ja | Was der Nutzer liest: ein `Text` (i18n-Schlüssel oder fertiger Text, siehe Dialoge) |
  | `title` | nein | `Text`; ohne Angabe der Standardtitel des Schweregrads |
  | `severity` | nein | `error` (Standard) oder `warning` |
  | `element`, `action`, `message`, `error`, `data` | nein | wie in `LogInput` (siehe Logging) |

- Ablauf: Jeder Aufruf erzeugt genau einen Log-Eintrag (Level `error` bzw. `warn`; `userMessage` enthält den i18n-Schlüssel, bei fertigem Text den Text; `message` ist ohne Angabe der Schlüssel bzw. Text der Nutzermeldung) und genau einen Hinweis-Dialog mit `userMessage` als Meldung. Gleiche Fehler werden nicht zusammengefasst.
- Details im Dialog (zugeklappt, Zeilen ohne Wert entfallen): Zeitpunkt (lokale Zeit, fest im Format `YYYY-MM-DD HH:mm:ss`, unabhängig von der Sprache), Fehler-ID, Sitzungs-ID, Fehler (`name: message` bei einem `Error`, sonst der Wert als Text) und Stacktrace. Zeitpunkt, Fehler-ID und Sitzungs-ID sind genau die des Log-Eintrags, sodass der Support über die kopierten Details den Eintrag im Backend-Log findet. Der Stacktrace erscheint nur, wenn das wirksame Level der Konsolen-Ausgabe für die Herkunft `debug` ist; im Log steht er immer.
- Ausgabe: `Promise<void>`, erfüllt, wenn der Nutzer den Hinweis schließt.

## Unbehandelte Fehler (Core-API)

- Zweck: Fehler, die niemand abfängt, werden trotzdem geloggt und dem Nutzer gemeldet, und ein abstürzender Bereich reißt nicht die ganze Oberfläche mit. Das ist Art C von `reportError` für Fälle, in denen kein Aufrufer `reportError` selbst aufruft.
- Wege: Alle Wege melden über dieselbe Stelle, die wie `reportError` einen Log-Eintrag und einen Hinweis („Ein unerwarteter Fehler ist aufgetreten.“, mit Fehler-ID und Sitzungs-ID in den Details) erzeugt:

  | Weg | Wann | Herkunft | `action` |
  |---|---|---|---|
  | `onCaughtError` von `createRoot` | Render-Fehler, den eine Boundary fängt | `origin` der `ErrorBoundary` des Core, sonst `core` | `render` |
  | `window`-Ereignis `error` | Fehler in Event-Handlern und Timern | `core` | `unhandled-error` |
  | `window`-Ereignis `unhandledrejection` | abgelehnte Promise ohne `catch` | `core` | `unhandled-rejection` |
  | `onUncaughtError` von `createRoot` | Render-Fehler, den keine Boundary fängt | `core` | `render-uncaught` |
  | `onRecoverableError` von `createRoot` | React hat sich selbst erholt | `core` | `render-recovered` |

  Bei den `window`-Ereignissen lässt sich das Plugin nicht feststellen; der Stacktrace im Log zeigt den Ort. Render-Fehler tragen `componentStack` in `data`, ein `error`-Ereignis ohne Fehlerobjekt `message`, `filename`, `lineno` und `colno`.
- Verhalten:
  - Jeder Fehler wird genau einmal gemeldet: Fehlerobjekte, die schon gemeldet wurden, überspringen die anderen Wege (Texte als abgelehnter Wert lassen sich nicht wiedererkennen und werden jedes Mal gemeldet).
  - Solange ein Hinweis „Unerwarteter Fehler“ aus diesen Wegen offen oder eingereiht ist, werden weitere unbehandelte Fehler nur geloggt; nach dem Schließen erscheint wieder ein Hinweis. Wer `reportError` selbst aufruft, ist davon nicht betroffen.
  - `render-recovered` loggt nur auf `warn`, ohne Hinweis.
  - `render-uncaught` loggt auf `error` und öffnet keinen Dialog, weil React die Oberfläche samt `ModalHost` entfernt hat. Stattdessen schreibt der Core eine statische Meldung ohne React in das Element, in das React rendert: „Die Anwendung ist abgestürzt. Bitte laden Sie die Seite neu.“ mit Fehler-ID und Sitzungs-ID (Texte aus `core`, Rückfall Deutsch).
  - Die Standardausgabe des Browsers in der Konsole wird nicht unterdrückt.
- Einbindung (nur `src/app`): `installGlobalErrorHandlers()` vor dem ersten Rendern (gibt eine Funktion zum Entfernen der Listener zurück) und `createRoot(container, createRootErrorHandlers({ i18n, container }))`. Eigene Instanzen für Tests: `createUnhandledErrors({ errors, logging })`, übergeben als `unhandled`.
- `ErrorBoundary` (für `src/app` und Plugin-Seiten):

  ```tsx
  <ErrorBoundary origin="variant-filter">…</ErrorBoundary>
  <ErrorBoundary origin="core" variant="app">…</ErrorBoundary>
  ```

  - `origin`: `core` oder Plugin-ID. Die Boundary stellt für den umschlossenen Bereich einen `LoggerOriginProvider` mit dieser Herkunft bereit, sodass `useLogger` und `useReportError` darin die Herkunft liefern. Sie loggt selbst nicht und öffnet keinen Dialog; die Meldung kommt von `onCaughtError`.
  - Ersatzanzeige an Stelle des Bereichs: „Dieser Bereich konnte nicht angezeigt werden.“ mit dem Button „Erneut versuchen“ (rendert den Bereich neu). Mit `variant="app"`: „Die Anwendung konnte nicht angezeigt werden.“ mit „Neu laden“ (`location.reload()`).
  - Die oberste Boundary steht in `src/app/main.tsx` um die Seite, außerhalb davon `ModalHost`, sodass der Hinweis auch nach einem Absturz der Anwendung erscheint. Boundaries je Plugin-Seite setzt die Einbindung der Plugin-Seiten (`STORY-004`).
- Test-IDs: `coreTestIds.errorFallback`, `errorFallbackRetry`, `errorFallbackReload`, `crashMessage` (`core.error-fallback`, `-retry`, `-reload`, `core.crash-message`).

## Config laden (Core-API)

- Zweck: Der Core lädt beim Start zwei Dateien über austauschbare Quellen und prüft sie gegen ihr Schema (Felder siehe `configuration.md`): die App-Config `config.json` immer als Erstes, die Plugin-Auswahl `plugins.json` erst für einen angemeldeten Nutzer. Welche Plugins es gibt, weiß das Laden nicht; den Abgleich der Plugin-IDs macht die Plugin-Registry (siehe „Plugins“).
- Aufruf: alles aus `src/core` (`index.ts`). `src/app/startApp.ts` ruft sie in fester Reihenfolge auf (siehe „Anmeldung“); bei einem Rückgabewert `undefined` stoppt der Start: Es bleiben `ModalHost` mit dem Hinweis und das `RootLayout` mit leerem Inhaltsbereich (`StartedView`).

  | Funktion / Typ | Bedeutung |
  |---|---|
  | `loadAppConfig({ source?, logging?, errors? })` | Lädt und prüft `config.json` (`source`: `FileConfigSource("/config.json")` ohne Angabe), übergibt den Abschnitt `logging` an `logging.configure` (ohne Abschnitt `{}`, damit die Standard-Level gelten und früh gemerkte Einträge freigegeben werden) und gibt die `AppConfig` zurück. Bei einem `ConfigError` meldet sie ihn mit `reportError` (Herkunft `core`, `action: "load-config"`, `data`: Fehlerliste) als Log-Eintrag und Hinweis und gibt `undefined` zurück; auf das Schließen des Hinweises wartet sie nicht |
  | `loadPluginSelection({ source?, errors? })` | Wie `loadAppConfig` für `plugins.json` (`FileConfigSource("/plugins.json")` ohne Angabe), ohne `logging.configure`; Fehler werden mit `action: "load-plugin-selection"` gemeldet, Ergebnis `PluginSelection` oder `undefined` |
  | `loadConfig(source, validate)` | Nur Laden und Prüfen mit der gegebenen Prüffunktion, ohne Logging und Hinweis; wirft `ConfigError` |
  | `ConfigSource` | Schnittstelle `{ load(): Promise<unknown> }`; liefert die Rohdaten, die Prüfung macht der Core. Eine andere Quelle (z. B. das Backend für die Plugin-Auswahl, NOTE-004) ersetzt die Datei, ohne dass sich der Rest ändert; in Tests eine Fake-Quelle |
  | `FileConfigSource(url)` | Lädt die Datei an der gegebenen Adresse (`/config.json`, `/plugins.json`) per `fetch` mit `cache: "no-store"` |
  | `AppConfig`, `ApiConfig`, `PluginSelection`, `PluginConfig` | Typen passend zu den Schemas: `AppConfig = { api: { url, returnToMaxAgeMinutes?, connection?: Partial<ConnectionSettings> }, logging?, banners?: { maxVisible? }, links?: { superset? } }`, `PluginSelection = { plugins: Record<id, { enabled }>, navigation? }` |
  | `ConfigError` | `code`, `details` (je Verletzung `path` als JSON Pointer und `message`) und optional `cause`; die Nachricht enthält Code und alle Details, sodass sie in den technischen Details des Hinweises stehen |

- Fehlercodes: `config-unreachable` (Netzwerkfehler, HTTP-Status außer 200, oder eine Quelle, die auf andere Weise scheitert), `config-not-json` (kein JSON, auch leer), `config-invalid` (Schema verletzt), `config-unknown-plugin` (von der Plugin-Registry: die Plugin-Auswahl nennt Plugin-IDs, die es nicht gibt; `details` mit Pfad `/plugins/<id>` je ID).
- Meldung: Der Hinweis zeigt „Die Anwendung ist falsch konfiguriert. Bitte wenden Sie sich an den Support.“ (`core:config.invalid`, de, en, fr). Fehler in `config.json` gehen nicht ans Backend, weil es Log-Meldungen nur nach dem Login annimmt und die App-Config davor geladen wird; Fehler in `plugins.json` kommen nach der Prüfung der Anmeldung und gehen ans Backend.
- Die Config gilt einmal pro App-Start. Userwechsel, Abmelden und eine Anmeldung, die vor dem Start fehlt, führen zur Login-Seite und damit zum Neuladen.

## Anmeldung (Core-API)

- Zweck: Der Core schützt die ganze App: Ohne Anmeldung sieht man nur die Login-Seite und es wird kein Plugin-Code geladen. Anmelden und Abmelden laufen über das Backend und Keycloak. Die Anmeldestelle ist ein kleines Objekt außerhalb des Stores, weil sie vor den Plugins gebraucht wird; sie hält keine Nutzerdaten.
- Aufruf: alles aus `src/core` (`index.ts`). `src/app/startApp.ts` erzeugt sie mit `createAuth({ url })` (`url` = `api.url`) und reicht sie über `AuthProvider` weiter; Komponenten nutzen `useAuth()`.

  | Funktion / Typ | Bedeutung |
  |---|---|
  | `createAuth({ url, fetch?, errors?, location?, storage?, now? })` | Erzeugt die Anmeldestelle; die übrigen Optionen ersetzen Browser-Teile (Tests) |
  | `Auth.getState()`, `Auth.subscribe(listener)` | Zustand `unknown` (vor der Prüfung), `authenticated`, `unauthenticated`; `subscribe` für `useSyncExternalStore` |
  | `Auth.check({ timeoutMs? })` | `GET <url>/isAuthenticated` mit Cookies (`credentials: "include"`). 200 → `authenticated`; 401 oder 407 (nach `failureKindOfStatus`) → `unauthenticated`; Netzwerkfehler → `AuthCheckError` mit `kind: "unreachable"`; anderer Status → `AuthCheckError` mit `kind: "unexpected"`. Mit `timeoutMs` bricht die Anfrage nach dieser Zeit ab und zählt als `unreachable`; ohne Angabe wartet sie, solange der Browser wartet. Beim Start und im Verbindungstest ruft `ConnectionMonitor` sie auf (siehe „Verbindungsverlust“) |
  | `Auth.login()` | Merkt Pfad, Query und Fragment der aktuellen Adresse (nicht bei `/`) mit der Uhrzeit im `sessionStorage` des Tabs (Schlüssel `core.return-to`), holt `GET <url>/getLoginUrl` (JSON-Text) und leitet mit `location.assign` dorthin. Scheitert der Abruf: Hinweis `core:auth.loginFailed` (Aktion `login`), die gemerkte Adresse wird gelöscht |
  | `Auth.logout()` | Wie in `src_old`: `GET <url>/getLogoutUrl` (JSON-Text), dann `GET <url>/getlogout` (abgewartet), dann `location.replace` auf die Logout-Adresse; die Seite lädt neu, nichts vom Nutzer bleibt im Speicher. Scheitert ein Abruf: Hinweis `core:auth.logoutFailed` (Aktion `logout`), der Nutzer bleibt auf der Seite |
  | `Auth.unauthorized()` | Eine Anfrage bekam 401 oder 407: setzt `unauthenticated`; mehrfache Meldungen wirken wie eine. Die Log-Ausgabe und die gemeinsame Verbindung (siehe „Backend-Verbindung und API“) melden jede Anfrage, die 401 oder 407 bekommt, an `ConnectionMonitor.report`, das es aufruft (siehe „Verbindungsverlust“) |
  | `AuthProvider`, `useAuth()` | `useAuth()` liefert `{ state, login, logout }` und rendert bei Änderung des Zustands neu; ohne Provider wirft es |
  | `AuthGuard` | Zeigt für `authenticated` den Inhalt, für `unauthenticated` die Login-Seite, vor der Prüfung nichts |
  | `useAuthMenuEntries()` | Die Einträge des App-Menüs zur Anmeldung, dem Zustand folgend: `authenticated` → Abmelden (`core.menu-item.core.logout`), `unauthenticated` → Anmelden (`core.menu-item.core.login`), `unknown` → keiner; Titel `core:auth.logout` bzw. `core:auth.login`. Braucht einen `AuthProvider` |
  | `LoginPage` | Das `RootLayout` ohne Tabs, mit „Anmelden“ im App-Menü (App-Leiste mit Logo und den Schaltern für Sprache und Farbschema); im Inhaltsbereich Satz „Bitte melden Sie sich an.“ und Knopf „Anmelden“ (de, en, fr in `core:auth.*`) |
  | `consumeReturnTo({ maxAgeMinutes?, isAvailable, storage?, now?, logger? })` | Liest die gemerkte Adresse einmal und löscht sie sofort. Sie wird zurückgegeben, wenn sie höchstens `maxAgeMinutes` (Standard 10) alt ist, mit genau einem `/` beginnt (kein `//`, kein `/\`, kein Schema) und `isAvailable(pfad)` wahr ist; sonst `undefined` und ein `info`-Eintrag (Aktion `return-to`, Grund in `data.reason`: `expired`, `invalid-path`, `not-available`, `unreadable`) |

- Der Routenschutz: `createAppRouter` hängt einen `AuthGuard` um die gemeinsame Wurzelroute (`AppFrame`); alle Ansichten und die Entwicklungsrouten (`/dev/…`) liegen darunter. Die Login-Seite hat keine eigene Adresse, die Adresse in der Browser-Leiste bleibt. Der Router braucht einen `AuthProvider` über sich. Die Option `returnTo` von `createAppRouter` bekommt eine Prüfung „führt der Pfad zu einer verfügbaren Ansicht“ (über `resolveView`) und liefert die Adresse, bei der der Router startet (ersetzend, ohne neuen Eintrag in der Browser-Historie); `/dev/…`-Adressen werden dabei verworfen.
- Anmelden und Abmelden stehen im App-Menü hinter dem Logo (siehe „App-Menü“); einen eigenen Abmelden-Knopf in der App-Leiste gibt es nicht.
- Startablauf (`startApp`, Ergebnis `login`, `app` oder `stopped`): `config.json` laden → Menü-Infos bilden (`menu`: Abfrage der Backend-Version, `links` aus der Config) → Anmeldestelle erzeugen, Log-Ausgabe mit `api.url` verbinden → `waitForBackend()` (der Login-Check, bis das Backend antwortet; siehe „Verbindungsverlust“) → bei `unauthenticated` nur die Login-Seite (keine Plugin-Auswahl, kein Plugin-Code, kein Router) → `plugins.json` laden → Plugins starten → Verbindung zum Backend und Store bauen → Router bauen (mit `returnTo`). Antwortet das Backend beim Start nicht oder unbrauchbar, zeigt die App das Layout mit einer Warnung und wartet ohne Ende, ohne Dialog. `StartedView` (`src/app/StartedView.tsx`, von `main.tsx` gerendert) zeigt das Ergebnis immer im `RootLayout`: `app` über den Router (`AppFrame`), `login` die Login-Seite, `stopped` (nur bei fehlerhafter Config oder fehlgeschlagenem Plugin-Start) oder noch kein Ergebnis (`undefined`, solange `startApp` läuft) einen leeren Inhaltsbereich, sodass Sprache und Farbschema auch dann umschaltbar bleiben. `main.tsx` rendert schon vor `startApp` und danach mit dem Ergebnis. Jedes Ergebnis trägt `menu`, sobald die App-Config geladen ist; `stopped` trägt zusätzlich `auth`, wenn die Anmeldestelle schon erzeugt war (z. B. bei ungültiger `plugins.json`), sodass das App-Menü dann Abmelden bzw. Anmelden anbietet.
- Test-IDs: `coreTestIds.loginPage`, `loginButton` (`core.login-page`, `core.login-button`); Login-Seite und App-Rahmen nutzen dasselbe `RootLayout` (`core.root-layout`, `core.app-bar`, `core.main`); `core.login-page` sitzt im Inhaltsbereich der Login-Seite. `core.root-layout` heißt also nur, dass ein Layout da ist; ob die App da ist, zeigt `core.tab-bar`.
- Beim Wechsel zu `unauthenticated` räumt `startApp` die Banner ab (`banners.clear()`, siehe „Banner“).
- Entscheidungen und Gründe: Notizen von `TASK-036` (Blöcke 4 und 5) und `TASK-039`.

## Geteilte Tabelle (Shared-API)

- Zweck: `src/shared` stellt eine Tabelle bereit, die jede Liste der App nutzen kann. Sie lädt Zeilen seitenweise vom Server, sortiert und filtert nach Spalten und kennt weder Patienten noch Store, Core oder ein Backend-Format. Das Backend-Wissen steckt im Adapter.
- Aufruf: alles aus `src/shared` (`index.ts`). Die Facade `DataTable<T>` ist der übliche Weg; `Table<T>` ist die Tabelle ohne Adapter und Sprachwahl.

  ```tsx
  const columns: TableColumn<Patient>[] = [
    { id: "primary_hospital_id", header: t("piz"), type: "text" },
    { id: "birth_date", header: t("birthDate"), type: "date" },
  ];

  <DataTable<Patient>
    table="patients"
    columns={columns}
    load={(query, request) => fetchPatients(query.rows, query.count)}
    onRowClick={(patient) => select(patient)}
    testId="patient.table"
  />
  ```

- Eigenschaften von `DataTable`:

  | Eigenschaft | Bedeutung |
  |---|---|
  | `columns` | Pflicht; `TableColumn[]` mit `id`, `header`, `type` (`text`, `number`, `date`, `choice`), optional `field`, `valueFormatter(value, row)`, `filterable`, `sortable`, `minWidth`, `width` (feste Breite, nicht veränderbar), `renderCell(row)` (eigener Zelleninhalt, z. B. ein Knopf; ein Klick auf einen Button oder Link darin zählt nicht als Klick auf die Zeile). Das Array muss zwischen Renderings gleich bleiben (Konstante oder `useMemo`) |
  | `load` | Pflicht; lädt eine Seite und liefert `{ rows, total }`. Die Tabelle holt nie selbst Daten. Darf bei jedem Rendern neu sein, die Tabelle bleibt dabei bestehen |
  | `table` | der Name der Backend-Tabelle für den Standard-Adapter (z. B. `patients`); entweder `table` oder `adapter` |
  | `adapter` | ein eigener `TableAdapter<Q>`; `load` bekommt dann dessen Ergebnis `Q` |
  | `onRowClick`, `onRowDoubleClick`, `onLoadError` | Klick und Doppelklick auf eine Zeile melden die Zeile (ein Doppelklick kommt nach zwei Klicks, `onRowClick` wird also auch gerufen; ein Klick auf einen Knopf oder Link in einer Zelle zählt nie als Zeilenklick); `onLoadError` bekommt den Fehler einer fehlgeschlagenen Ladefunktion (die Tabelle zeigt den Block als fehlgeschlagen) |
  | `getRowId`, `selectedRowId` | `getRowId(row)` liefert die ID einer Zeile; `selectedRowId` markiert die Zeile mit dieser ID, sobald sie geladen ist, und verschiebt die Markierung, wenn sich die ID ändert (auch von außen, z. B. nach einem Neuladen der Seite). Ohne `selectedRowId` bleibt es bei der Markierung durch Anklicken |
  | `reloadKey` | Ändert sich dieser Wert (Vergleich mit `Object.is`), lädt die Tabelle die Zeilen neu, z. B. nachdem sich die Daten dahinter geändert haben; Filter und Sortierung bleiben |
  | `localeText` | überschreibt die Texte des Grids; ohne Angabe nach der Sprache der App (de, en, fr, sonst en) |
  | `testId`, `height` | Test-ID des umgebenden Elements (der Nutzer legt sie fest, Regel 7); Höhe, Standard `80vh` |

- Neutrale Anfrage: `load(query, request)` bekommt zusätzlich die `TableRequest` mit `rows` (`startRow` ab 0, `endRow` exklusiv; Blockgröße 100), `sort` und `filters` je Spalte (`FilterCondition` mit `operator`, `value`, `valueTo`, oder `CompoundFilter` mit `join` und `conditions`). Operatoren: `contains`, `notContains`, `equals`, `notEqual`, `startsWith`, `endsWith`, `lessThan`, `lessThanOrEqual`, `greaterThan`, `greaterThanOrEqual`, `inRange`, `blank`, `notBlank`. Datumswerte sind `YYYY-MM-DD`. Filter werden mit Übernehmen/Zurücksetzen bestätigt.
- Standard-Adapter: `createStandardAdapter({ table, params?, columns? })` liefert `translate(request, columns)` mit `{ rows, count }`, beide der Form `table=<Tabelle>&filter=<Base64(JSON)>`. `params` sind feste Zusatzparameter, die jede Anfrage zwischen Tabelle und Filter mitschickt (`table=patients&pid=<id>&filter=…`, Werte URL-kodiert, Reihenfolge wie übergeben); ohne sie bleibt die Anfrage unverändert, die Patiententabelle ist davon nicht berührt. Wer sie braucht, baut den Adapter selbst und übergibt ihn an `DataTable` (`adapter`). Das JSON ist UTF-8 (Sonderzeichen sind erlaubt). Die Zeilen-Anfrage enthält die erste Sortierung und den Zeilenbereich (`startrow` = 0 oder Start + 1, `endrow` = Ende), die Anzahl-Anfrage keines von beiden. Filter mehrerer Spalten sind mit `AND` verbunden, mit `filterJoin: "OR"` in der Anfrage mit `OR`. `columns` überschreibt je Spalte `queryType` (`name` oder `id`), `queryTable` und `queryPivot` (Standard: `name`, die Tabelle, die Spalten-ID). Spalten, die nicht übergeben wurden, werden ignoriert.
- Ohne Tabelle: Der Adapter lässt sich allein nutzen, um einen Filter in das Backend-Format zu übersetzen, z. B. „`primary_hospital_id` gleich `05687261`“ (`filters: { primary_hospital_id: { operator: "equals", value: "05687261" } }`) oder Teiltreffer über mehrere Felder mit `filterJoin: "OR"`.
- Verhalten:
  - Die Tabelle füllt die Breite, wenn die Spalten schmaler sind als der Platz; sind sie breiter, scrollt sie seitlich.
  - Die Farben kommen aus dem MUI-Theme (`primary.main`, `background.paper`, `text.primary`, `divider`) und folgen dem hellen und dunklen Modus.
  - Ein Sprachwechsel baut die Tabelle neu auf (Filter und Sortierung beginnen von vorn), weil ag-grid die Texte nur beim Erzeugen liest.
  - Zellen werden in Tests über die Attribute von ag-grid (`col-id`, `row-index`) unterhalb der Test-ID der Tabelle gewählt (Regel 7.4).
- Entscheidungen und Gründe: Spec von `TASK-044`; Zusatzparameter der Prozesstabelle (alter `searchPrefix`) sind bis EPIC-002 nicht vorgesehen.

## Geteiltes Aussehen der Bäume (Shared-API)

- Zweck: `src/shared` gibt Bäumen auf `SimpleTreeView` (`@mui/x-tree-view`) ein gemeinsames Aussehen. Daten, Auswahl, Auf- und Zuklappen und Ziehen bleiben beim jeweiligen Baum (Entscheidung: `docs/todo/items/TASK-099/TASK-099_notes.md`). Genutzt von `ProcessTreeView` (process-manager) und `FormTree` (process-builder).
- `treeStyle(theme)`: Wert für `sx` des Baums; Führungslinie je Ebene, gewählte Zeile (`data-selected`) in der Primärfarbe mit Balken links, Hover der gewählten Zeile. Ein Baum ergänzt eigene Regeln daneben (der Builder das Ablageziel `[data-drop-target]`).
- `TreeRow` (Props `icon`, `text`, `textSx`, `iconColor`, `expandedTestId`, `iconProps`, `left`, `right`, `rowRef`): Label einer Zeile mit optionalem Element links (Griff), Symbol, Text und optionalem Element rechts (Punkt, Zähler; der Aufrufer setzt `ml: "auto"`). Das Symbol folgt der gewählten Zeile (Primärfarbe), außer `iconColor` ist gesetzt.
- `TreeRowText` (Props `text`, `sx`, `expandedTestId`): schneidet zu lange Namen mit „…“ ab und legt sie beim Überfahren in voller Länge über die Zeile, auch über den Rand des Panels hinaus (`Popper`; nur wenn der Name wirklich abgeschnitten ist). Die Test-ID des gelegten Namens kommt vom Besitzer des Baums; `src/shared` kennt keine Test-IDs der Plugins.

## Aktueller Patient (Plugin-API von `patient`)

- Zweck: Das Plugin `patient` (`src/plugins/patient`, `requires: []`) kennt den Patienten, dessen PIZ als Kontext-Parameter `piz` in der Adresse steht, und bietet ihn anderen Plugins an. Es bringt den Tab „Übersicht“ mit Patiententabelle (siehe unten) und den Tab „Details“ (siehe „Tab „Details““) und hat kein Fach im Store: Die URL ist die Wahrheit, die Daten liegen im Cache der eigenen API (`patient.api`).
- Aufruf: nur aus `src/plugins/patient` (`index.ts`); wer es nutzt, führt `patient` in `requires`.

  ```tsx
  const current = useCurrentPatient();                 // { status, patient? }
  const { selectPatient, linkToPatient, clearPatient } = usePatientActions();

  selectPatient("05687261");                           // navigiert zur aktuellen Ansicht mit ?piz=05687261
  <Link to={linkToPatient({ ownerId: "visit", name: "list" }, piz)} />
  <RequirePatient>{/* nur mit geladenem Patienten */}</RequirePatient>
  ```

- `useCurrentPatient()` liefert `{ status, patient? }`:

  | `status` | Bedeutung |
  |---|---|
  | `none` | keine (oder eine leere) `piz` in der Adresse; es wird nichts abgefragt |
  | `loading` | die Abfrage läuft (auch beim Wechsel der PIZ, nie der vorige Patient) |
  | `found` | genau ein Patient hat diese PIZ; `patient` ist gesetzt |
  | `notFound` | kein Patient hat diese PIZ |
  | `error` | die Abfrage ist fehlgeschlagen, oder mehrere Patienten haben diese PIZ (zusätzlich ein Log-Eintrag der Herkunft `patient`, `action: "load-patient"`, `data: { piz, count }`) |

  Nutzer derselben PIZ teilen sich eine Abfrage (Cache); bei unverändertem Zustand ist das Ergebnis dasselbe Objekt.
- `usePatientActions()` liefert `{ selectPatient(piz), linkToPatient(target, piz), clearPatient() }`. `selectPatient` und `clearPatient` navigieren zur aktuellen Ansicht und setzen bzw. entfernen `piz`; die übrigen Kontext-Parameter bleiben, Ansichts-Parameter fallen weg. `linkToPatient` liefert nur die Adresse (`target` wie bei `useViewLink`, fehlt es, gilt die aktuelle Ansicht). Alles läuft über `useViewLink` des Cores, `?piz=` wird nirgends von Hand gebaut. Das Objekt und seine Funktionen bleiben über Renderings und Adresswechsel gleich; jeder Aufruf nutzt die Adresse des Augenblicks.
- `RequirePatient` zeigt `children` nur bei `found`. Sonst steht je Zustand eine einheitliche Meldung: `loading` eine Ladeanzeige, `none` „Kein Patient gewählt“ mit Hinweis auf die Suche, `notFound` „Patient nicht gefunden“, `error` „Patient konnte nicht geladen werden“ (Texte `patient:requirePatient.*`, de, en, fr).
- `PatientField` ist das Patientenfeld für eine Kopfzeile (`usePageHeader`), als Komponente exportiert (`<PatientField />`; Prop `disabled`, Vorgabe `false`). Es zeigt den aktuellen Patienten und sucht einen anderen. Andere Plugins mit `requires: ["patient"]` übernehmen es in ihre Kopfzeile.
  - Anzeige: ohne Eingabe steht im Feld der aktuelle Patient je Zustand von `useCurrentPatient()`: `none` leer, `loading` „Patient wird geladen …“, `found` „Vorname Nachname (PIZ)“, `notFound` und `error` den Hinweis (Texte `patient:currentPatient.*`, de, en, fr). Wechselt der Patient anderswo (z. B. in der Tabelle), wechselt auch die Anzeige.
  - Suche: Tippen ersetzt die Anzeige durch den Suchtext. Gesucht wird nach Teiltreffern im Text in PIZ, Vorname und Nachname (ODER-verknüpft), höchstens 100 Treffer. Das Backend wird erst gefragt, wenn die Eingabe 300 ms ruht, und nie bei leerem Text. Die Liste zeigt „Vorname Nachname (PIZ)“, Meldungen für „läuft“, „nichts gefunden“ und „fehlgeschlagen“ (Texte `patient:search.*`). Die Auswahl ruft `usePatientActions().selectPatient(piz)`; verlässt man das Feld ohne Auswahl, steht wieder der aktuelle Patient darin.
  - `disabled`: nur Anzeige. Das Feld ist ausgegraut, nicht fokussierbar und sucht nicht.
- Typ `Patient` (Feldnamen wie im Backend): `id` (UUID, Schlüssel für Backend-Aufrufe), `first_name`, `last_name`, `date_of_birth`, `sex` (`m`, `f`, `u`), `primary_hospital_id` (die PIZ), `identifiers` (`value`, `type`).
- Eigene API (`patient.api`, nicht öffentlich): der Endpunkt `getPatientByPiz` ruft `GET <api.url>/getPatientList?query=<table=patients&filter=…>` mit dem Filter `primary_hospital_id` **gleich** der PIZ (exakt, nicht Teiltreffer; gebaut mit `createStandardAdapter` aus `src/shared`). 0 Treffer ergeben `notFound`, 1 `found`, mehr `error`. Tag-Typ `Patient` (mit der ID des Patienten) für spätere Mutationen. Wertet das Backend `equals` nicht aus, ist eine Backend-Änderung nötig (EPIC-005).
- Weitere Endpunkte der eigenen API: `searchPatients` (`GET <api.url>/getPatientList?query=…` mit dem Filter „PIZ, Vorname oder Nachname enthält den Text“, `OR`, Zeilen 0 bis 100; Tag-Typ `PatientList`), `getPatientPage` (`GET <api.url>/getPatientList?query=…`, eine Seite der Liste) und `getPatientCount` (`GET <api.url>/getTableRowCount?query=…`, Anzahl aller Treffer); beide nehmen die Teile `rows` und `count` des Standard-Adapters und tragen den Tag-Typ `PatientList`. Die Ladefunktion für die Tabelle ruft beide zusammen auf; scheitert eine, scheitert das Laden.
- Test-IDs: `patientTestIds.requirePatientMessage(status)` liefert `patient.require-patient.<status>` (`loading`, `none`, `notFound`, `error`); `patientTestIds.patientsPage` ist `patient.patients-page`, `patientTestIds.patientTable` ist `patient.patient-table`; `patientTestIds.patientField` ist `patient.patient-field` (das Eingabefeld, sein Wert ist der angezeigte Text oder der Suchtext) und `patientTestIds.patientFieldOption(piz)` liefert `patient.patient-field-option.<piz>` (ein Eintrag der Trefferliste).

### Tab „Details“

- Beitrag: der Tab `details` („Details“) an `core.main` mit Kopfzeile und eigener Sidebar, Slot `patient.details`. Er hat keine eigene Seite: Plugins mit `requires: ["patient"]` hängen dort Ansichten des gewählten Patienten ein, heute „Prozesse“ von `process-manager`; der erste Eintrag ist die Startseite (`/patient/details` führt dorthin). Ohne Einträge, etwa mit abgeschaltetem `process-manager`, bleibt der Tab und zeigt den Hinweis für eine leere Sidebar (Regel plugins 2.4).
- Entscheidungen und Gründe: Notizen von `TASK-067`.

### Tab „Übersicht“ und Patiententabelle

- Beiträge: der Tab `overview` an `core.main` (Kopfzeile und Sidebar) und der Eintrag `patients` an `patient.overview`. Adresse der Liste: `/patient/overview/patient/patients`, mit gewähltem Patienten `…?piz=05687261`. Plugins mit `requires: ["patient"]` hängen weitere Einträge in `patient.overview` ein. In der Kopfzeile der Seite stehen links der Knopf „Neuer Patient“ (siehe „Neuer Patient“) und rechts `PatientField`.
- Spalten: PIZ (`primary_hospital_id`), Vorname, Nachname, Geburtsdatum (Datumsfilter, angezeigt im Format der Sprache der App), Geschlecht (`m`, `f`, `u` als Wort angezeigt; gefiltert wird mit dem Wert des Backends, also `m`, `f` oder `u`). Laden, Sortieren und Spaltenfilter laufen über die geteilte Tabelle mit dem Standard-Adapter und der Tabelle `patients`.
- Ein Klick auf eine Zeile wählt den Patienten (ein geöffnetes Formular bleibt offen und zeigt dann den neuen Patienten); die Zeile des aktuellen Patienten ist markiert (`getRowId` = PIZ, `selectedRowId` aus `useCurrentPatient()`), auch nach einem Neuladen. Zellen werden in Tests unterhalb von `patient.patient-table` über `row-id` und `col-id` gewählt (Regel 7.4).
- Nach dem Speichern eines Patienten lädt die Tabelle neu (`reloadKey` aus dem Zustand von `persistPatient`).
- Vorgesehen, noch nicht gebaut: `refreshPatient()` in `usePatientActions()` und `invalidatePatient(id)` zum Neuladen aus anderen Plugins. Eine Aktion zum Öffnen der Neuanlage für andere Plugins gibt es nicht; der Knopf „Neuer Patient“ steht nur auf der Seite `patients` (Entscheidung in `TASK-045`).
- Entscheidungen und Gründe: Spec von `TASK-047` und `STORY-006`.

### Stammdaten bearbeiten

- Zweck: Die Stammdaten des gewählten Patienten werden neben der Tabelle bearbeitet, getrennt vom Auswählen: Ein Klick auf eine Zeile wählt nur aus, erst der Stift (Bearbeiten-Knopf) in der Zeile öffnet das Formular.
- Adresse: Das Formular steht offen, wenn die Adresse den Ansichts-Parameter `edit=1` hat (`…/patients?piz=05687261&edit=1`); er gehört der Seite und fällt beim Wechsel der Ansicht weg. So überlebt das Formular ein Neuladen und lässt sich per Link öffnen. Ohne `piz` steht dort „Kein Patient gewählt“. Tabelle und Formular stehen nebeneinander (je etwa die Hälfte, mit Trennstrich), auf schmalen Fenstern untereinander; ohne Formular hat die Tabelle die ganze Breite.
- Felder: Vorname, Nachname, Geburtsdatum (Datumsfeld), Geschlecht (männlich, weiblich, unbekannt), PIZ; alle erforderlich. Geprüft wird: Namen nicht leer (Leerzeichen am Rand werden beim Speichern entfernt), Geburtsdatum ein echtes Datum, nicht in der Zukunft, PIZ genau 8 Ziffern (andere Zeichen werden beim Tippen verworfen). Fehler erscheinen unter einem Feld, sobald der Nutzer es verlassen hat, und für alle Felder nach dem ersten Versuch zu speichern. Ein ungültiges Formular wird nicht gesendet.
- Speichern: `POST <api.url>/persistPatient` mit `{ "is_new": false, "patient_core": <Patient> }` (Endpunkt `persistPatient` der eigenen API, Argument `{ patient, isNew }`; `id` und `identifiers` bleiben). Eine leere Antwort heißt gespeichert; eine Antwort mit Inhalt (`userMessage`, `detailedMessage`) ist die Meldung des Backends, warum es den Patienten nicht annahm, und erscheint als Fehlerdialog; ein fehlgeschlagener Aufruf ebenfalls. In beiden Fällen bleibt das Formular mit den eingegebenen Werten offen. Nach dem Speichern schließt es, der Patient (Tag `Patient` mit ID) und die Listen (Tag `PatientList`) werden neu geladen, die Tabelle lädt neu; hat sich die PIZ geändert, folgt die Adresse der neuen PIZ. Eine schon vergebene PIZ lehnt das Backend ab (Angabe des Projektverantwortlichen); die UI prüft das nicht selbst.
- Ungespeicherte Änderungen: Alles, was sie verwerfen würde, fragt vorher genau einmal („Änderungen verwerfen?“, Dialog des Cores): Abbrechen, eine andere Zeile, der Stift einer anderen Zeile, der Knopf „Neuer Patient“, das Patientenfeld in der Kopfzeile, der Zurück-Knopf, der Wechsel von Tab, Sidebar-Eintrag oder Adresse sowie das Neuladen oder Schließen des Tabs. „Weiter bearbeiten“ lässt Adresse und Eingaben unverändert. `patient` fragt nicht selbst: `useCoreDataEditing()` meldet dem Core ungespeicherte Änderungen (`useUnsavedChanges` mit `scope: "query"`, siehe „Ungespeicherte Änderungen“), mit dem Text für die Stammdaten oder für den neuen Patienten. Wechsel, die nichts verwerfen, gehen über `useNavigateUnguarded` ohne Frage: der Stift der Zeile des Patienten, der gerade bearbeitet wird, eine andere Zeile bei geöffnetem Formular für einen neuen Patienten (die Eingaben bleiben) und das Speichern. Nach dem Speichern, dem Schließen des Formulars und dem Wechsel der Betriebsart (`edit`/`new`) ist die Meldung weg.
- Wiederverwendung: Das Formular (`PatientForm`) kennt weder Backend noch Seite; es bekommt Startwerte (`initial`), `onSubmit(values)` und `onCancel`. Die Neuanlage nutzt es mit leeren Startwerten (`emptyPatientFormValues`). Prüfregeln und Umwandlung liegen in `patientFormModel.ts`. Das Speichern samt Fehlerdialogen steckt in `usePatientSave()`, das Bearbeiten und Neuanlage teilen.
- Test-IDs: `patientTestIds.coreDataPanel` (`patient.core-data-panel`), `form`, `formField(feld)` (`patient.form-field.first-name`, `last-name`, `date-of-birth`, `sex`, `piz`), `formError(feld)` (nur vorhanden, solange das Feld einen Fehler zeigt), `formSave`, `formCancel` und `editButton(piz)` (`patient.edit-button.<piz>`, der Stift in der Zeile).
- Entscheidungen und Gründe: Spec und Notizen von `TASK-050`; das Formular nutzt keine Bausteine des ProcessManagers.

### Neuer Patient

- Zweck: Auf der Seite `patients` legt man einen neuen Patienten an. Die Neuanlage ist dasselbe Formular wie das Bearbeiten (`PatientForm`), leer, am selben Platz neben der Tabelle, mit der Überschrift „Neuer Patient“ (`NewPatientPanel`).
- Öffnen: Der Knopf „Neuer Patient“ ganz links in der Kopfzeile der Seite (`patientTestIds.newPatientButton`, `patient.new-patient-button`) setzt den Ansichts-Parameter `edit=new` (`…/patients?piz=05687261&edit=new`). `edit=1` (Bearbeiten) und `edit=new` schließen sich aus; jeder andere Wert gilt als geschlossen. Der Parameter fällt beim Wechsel der Ansicht weg und überlebt ein Neuladen; die Neuanlage braucht keinen gewählten Patienten (`…/patients?edit=new`). Eine Vorbelegung über die Adresse gibt es nicht.
- Der gewählte Patient bleibt während der Neuanlage gewählt (Kopfzeile, markierte Zeile); ein noch nicht gespeicherter Patient ist kein aktueller Patient. Ein Klick auf eine Zeile wählt einen anderen Patienten, die Neuanlage bleibt mit den Eingaben offen und fragt nicht. Der Stift einer Zeile öffnet deren Stammdaten statt der Neuanlage, der Knopf während einer Bearbeitung die leere Neuanlage; beides fragt vorher, wenn Eingaben oder Änderungen verloren gingen („Änderungen verwerfen?“). Dasselbe gilt für Abbrechen; beim Wechsel von Tab oder Sidebar-Eintrag und beim Neuladen oder Schließen des Tabs fragt der Core (siehe „Stammdaten bearbeiten“). Gesteuert wird alles von `useCoreDataEditing()` (`mode`: `closed`, `edit`, `new`).
- Felder und Prüfung: wie beim Bearbeiten (alle erforderlich, PIZ 8 Ziffern, Geburtsdatum echt und nicht in der Zukunft); das Geschlecht startet ohne Auswahl.
- Speichern: `POST <api.url>/persistPatient` mit `{ "is_new": true, "patient_core": <Patient> }`. Die `id` (UUID, Version 4, Paket `uuid`) erzeugt der Browser einmal, wenn die Neuanlage geöffnet wird; sie bleibt bei einem zweiten Versuch nach einem Fehler gleich. `identifiers` ist leer. Ob die PIZ schon vergeben ist, prüft nur das Backend; seine Meldung erscheint wie beim Bearbeiten als Fehlerdialog, das Formular behält die Eingaben. Nach dem Speichern schließt es, die Listen (Tag `PatientList`) und die Tabelle werden neu geladen und die Adresse geht mit der neuen PIZ weiter, der neue Patient ist also der aktuelle.
- Test-IDs: `patientTestIds.newPatientButton`, `patientTestIds.newPatientPanel` (`patient.new-patient-panel`); Formularfelder wie beim Bearbeiten.
- Offen: Das Backend ist nicht mit der neuen UI gegen `is_new: true` und eine vom Browser erzeugte `id` geprüft (im Altcode ebenso). Entscheidungen und Gründe: Spec und Notizen von `TASK-045`.

## Prozesse (Plugin-API von `process-manager`)

- Zweck: Das Plugin `process-manager` (`src/plugins/process-manager`, `requires: ["patient"]`, Features `processes` und `process-overview`) zeigt die Prozesse des aktuellen Patienten und legt neue aus einer Vorlage an. Die Seite zeigt den Baum des gewählten Prozesses und das Formular des gewählten Knotens und speichert es.
- Öffentliche API (`index.ts`): die Definition `plugin`, die Komponente `TemplatePicker`, die Formular-Engine (`FormView`, `fieldRegister`, `replaceFieldValue`, `applyBoolPresets`, `validateForm` und ihre Typen, siehe „Formular-Engine“), das Gerippe (`useGetProcessTreeQuery`, `findFormNode`, die Typen `ProcessTree`, `FormNode`, `SubformNode`, `TreeRef`, siehe „Gerippe“), der Baum `ProcessTreeView` (siehe „Seite „Prozesse““), `processManagerTestIds`, der Typ `Process` (Felder wie im Backend: `process_id`, `process_name`, `process_value_id` nur bei gespeicherten Prozessen, `current_step`, `changed_at`, `created_at`). Wer sie nutzt, führt `process-manager` in `requires`.
- `TemplatePicker`: Knopf „Neuer Prozess“, der die Vorlagen als Menü öffnet und die gewählte an `onSelect(template)` gibt. Props: `onSelect`, optional `label`, `icon` (Vorgabe ein Plus, `null` für keins), `endIcon`, `aria-label` (der zugängliche Name eines reinen Symbol-Knopfs), `variant` (Vorgabe `outlined`), `disabled`, `fullWidth`, `sx`, `buttonTestId` (Vorgabe `templatePickerButton`; nötig, wenn mehrere Knöpfe auf einer Seite stehen). Das Menü selbst ist `TemplateMenu` (Props `anchor`, `onClose`, `onSelect`) und hängt an keinem Knopf; `NewProcessCard` öffnet es von ihrer Vorlage. Er kennt weder Adresse noch Patient und gehört zu keinem Feature, ist also da, solange das Plugin aktiv ist. Im Menü stehen Meldungen für „lädt“, „keine Vorlagen“ und „fehlgeschlagen“ (Texte `process-manager:templatePicker.*`).

### Seite „Prozesse“

- Beitrag: Eintrag `processes` („Prozesse“, Symbol `AccountTree`) an `patient.details`, die Sidebar des Tabs „Details“, mit `feature: "processes"`; Adresse `/patient/details/process-manager/processes?piz=<PIZ>`. Ist das Feature aus, gibt es weder Eintrag noch Route.
- Kopfzeile: nur `PatientField`, rechts ausgerichtet wie auf der Seite „Patienten“, damit die Ansicht beim Wechsel nicht springt. Darunter links, anfangs 320 Pixel breit (zwischen 240 und 720 Pixeln; die Leiste `TreeResizeHandle` zwischen Baum und Formular ändert die Breite per Ziehen oder mit den Pfeiltasten, die Breite gilt bis zum Neuladen), ein `Paper` (MUI, leicht hervorgehoben) mit den Prozess-Karten und dem Baum des gewählten Prozesses (`ProcessCardList`, siehe unten). Bei „Noch keine Prozesse“, einem unbekannten Prozess oder einer unbekannten Vorlage steht die Prozessliste allein links, mit dem Hinweis rechts. Rechts das Formular des gewählten Knotens in `FormView`, ebenfalls auf einem `Paper`; bei einem neuen Prozess steht darüber der Hinweis „noch nicht gespeichert“, Baum und Formulare kommen aus der Vorlage. Die `Paper` der Karten und des Formulars werden höchstens so hoch wie der Platz von ihrer Oberkante bis zum unteren Rand des Fensters (`useViewportMaxHeight`, Höhe ab der Oberkante des Dokuments gemessen, neu gemessen bei Größenänderung des Fensters und der Seite, mindestens 240 Pixel); was länger ist, scrollt im `Paper`, der Rest der Seite bleibt stehen.
- Karte „Neuer Prozess“ (`NewProcessCard`): oben im Panel, in der Primärfarbe hervorgehoben, mit der Kleinbeschriftung „Neuer Prozess“, darunter fett der Name einer Vorlage mit Pfeil. Ein Klick darauf öffnet das Vorlagenmenü (`TemplateMenu`); die gewählte Vorlage steht dann nur in der Karte, es startet noch nichts. Das „+“ rechts (Hovertext „Prozess aus der Vorlage starten“) startet einen neuen Prozess aus der gezeigten Vorlage (`startNew`). Bis der Nutzer wählt, zeigt die Karte die Vorlage des gewählten Prozesses; ohne einen steht dort „Vorlage wählen“ und das „+“ ist gesperrt. Ohne Patienten ist beides gesperrt.
- Prozess-Karten (`ProcessCardList`): unter der Karte „Neuer Prozess“ je Prozess des Patienten eine Karte mit Symbol, Name fett, Datum darunter und einem Pfeil rechts. Ein neuer, noch nicht gespeicherter Prozess steht als „Neuer Prozess: <Vorlage>“ immer ganz oben. Die Karte des gewählten Prozesses ist durch ein dunkleres Grau und einen feinen Rahmen abgehoben, offen wie zu; die anderen sind hellgrau hinterlegt. Unter der offenen Karte hängt der Baum ihrer Formulare (`ProcessTreeView`); es ist höchstens eine offen. Ein Klick auf eine andere Karte wählt deren Prozess über `select` (sie öffnet sich, die bisherige schließt sich); ein Klick auf die Karte des gewählten Prozesses klappt nur auf oder zu, der Prozess bleibt gewählt, Formular rechts und Adresse bleiben. Ein Wechsel des Prozesses und ein neuer Prozess starten offen; das Formular von `current_step` ist gewählt. Kopf, der nicht mitscrollt (nur Karten und Baum darunter scrollen): die Karte „Neuer Prozess“ und darunter rechts der Sortier-Knopf, ohne Überschriften.
- Sortieren: Der Knopf (Hovertext „Sortieren“) öffnet ein Menü mit „Nach Zeit“ oder „Nach Vorlage“ und „Neueste oben“ oder „Älteste oben“ (je ein Haken, `aria-checked`). Anfangs gilt „Nach Zeit, neueste oben“. „Nach Vorlage“ gruppiert die Karten je Vorlage unter deren Namen; die Gruppen und die Karten darin folgen der Richtung (`arrangeProcesses` in `processes.ts`). Die Wahl liegt im eigenen Fach des Plugins im Store (`processSort.ts`: `setProcessSort`, `selectProcessSort`, `useProcessSort`); sie bleibt beim Wechsel von Prozess, Patient und Seite und ist nach dem Neuladen der Seite oder dem Abmelden (das neu lädt) wieder die Vorgabe. Nichts wird im Browser oder im Backend gespeichert.
- Baum (`ProcessTreeView`, Props `tree`, `selectedKey`, optional `unsavedKey`, `onSelect(key)`; auf `SimpleTreeView` aus `@mui/x-tree-view`, MIT-Lizenz): Hauptformulare, darunter die Unterformular-Felder (nur zum Gruppieren, nicht wählbar), darunter die Einträge, beliebig tief. Er beginnt ganz aufgeklappt; auf- und zugeklappt wird nur über den Pfeil, ein Klick auf eine Zeile wählt. Der gewählte Knoten trägt `data-selected`; der Knoten `unsavedKey` trägt einen kleinen orangen Punkt („Nicht gespeichert“); ein Klick auf den schon gewählten meldet nichts. Aussehen, alles aus dem Theme: ein Symbol je Art (Formular-Symbol für Hauptformulare und Einträge, Ordner für Unterformular-Felder), Hauptformulare kräftiger, Unterformular-Felder kleiner und grau mit der Zahl ihrer gespeicherten Einträge (Aktionen an den Zeilen gibt es nicht: Kopieren steht in der Leiste `EntryActionsBar` im Kopf des Formulars, „Neuer Eintrag“ am Unterformular-Feld im Formular, siehe „Unterformular-Einträge“), zu lange Namen schneidet der Baum mit „…“ ab und legt sie beim Überfahren in voller Länge über die Zeile und die Zeilen daneben, auch über den Rand des Panels hinaus (`TreeRowText` aus `src/shared`, per `Popper`; nur wenn der Name wirklich abgeschnitten ist; ein Tooltip war zum Vergleich da und wurde nach der Entscheidung des Owners entfernt), eine feine Führungslinie je Ebene, der gewählte Knoten mit hellem Hintergrund in der Primärfarbe, einem Balken links und Symbol in der Primärfarbe.
- Formular eines Knotens (`useNodeForm`): ein ausgefülltes Hauptformular eines gespeicherten Prozesses mit `getForm` (`template=false`, `process_value_id`); ein noch leeres Hauptformular und jedes Formular eines neuen Prozesses aus der Vorlage (`template=true`, `process_id`), dann ohne `form_value_id` und mit Ja/Nein-Voreinstellung; ein Eintrag mit `getEntry`; ein vorläufiger Eintrag (siehe „Unterformular-Einträge“) aus der Vorlage seines Felds (`template=true`, `child_form_id`), mit der `form_value_id` und der `parent_form_value_id`, die er behält. Den Formular-Zustand hält der `FormEditor` (siehe „Speichern“).
- Ohne Patient steht die Meldung von `RequirePatient`. Weitere Meldungen: „Prozesse werden geladen …“, „Prozesse konnten nicht geladen werden“ mit „Erneut versuchen“, „Noch keine Prozesse“ (mit Hinweis auf „Neuer Prozess“, der nutzbar bleibt), ein unbekannter Prozess und eine unbekannte Vorlage; dazu „Prozess wird geladen …“, „Der Prozess konnte nicht geladen werden“ (mit „Erneut versuchen“), „Der Prozess hat keine Formulare“, „Dieses Formular gibt es im Prozess nicht“, „Formular wird geladen …“ und „Das Formular konnte nicht geladen werden“ (mit „Erneut versuchen“).
- Datum: `created_at` ohne Sekunden, so wie das Backend es schreibt (`2026-10-12 14:03`, ohne Umrechnung der Zeitzone).
- Adresse: Ansichts-Parameter `process` (`process_value_id`), nur zusammen mit `process=new` `template` (`process_id` der Vorlage), und `form`, der gewählte Knoten (bei Hauptformularen die `form_id`, bei Einträgen die `form_value_id`); sie fallen beim Wechsel der Ansicht und des Patienten weg, `form` auch beim Wechsel des Prozesses. Ohne `process` ist der neueste Prozess gewählt. Ohne `form` ist das Hauptformular von `current_step` gewählt (`form_position = current_step - 1`), sonst das erste aktive; die Adresse bleibt dabei ohne `form`. Jeder Wechsel des Knotens ist ein eigener Verlaufseintrag. Jeder Wechsel des Prozesses und „Neuer Prozess“ ist ein eigener Verlaufseintrag; der Core fragt dabei vorher, wenn ungespeicherte Änderungen gemeldet sind. Ein neuer Prozess bekommt seine `process_value_id` im Browser (UUID Version 4, Paket `uuid`), bei jedem Laden der Seite neu; ein Neuladen zeigt wieder einen leeren neuen Prozess aus derselben Vorlage. Nach dem ersten Speichern ersetzt `replaceWithSaved(id, form)` die Adresse durch `process=<id>&form=<Knoten>` ohne neuen Verlaufseintrag und ohne Rückfrage (steht schon `form` in der Adresse, bleibt es). Nach jedem Speichern eines bestehenden Prozesses schreibt `pinForm(key)` den Knoten in die Adresse, wenn sie keinen nennt, ebenfalls ersetzend und ohne Rückfrage: sonst würde die Ansicht springen, sobald das Backend `current_step` weiterschaltet.
- Intern: `useProcessSelectionOfAddress()` liest die Adresse und liefert `selection` (`loading`, `error`, `empty`, `existing`, `new`, `unknownProcess`, `unknownTemplate`), `processes`, `processValueId`, `isNew` (wahr bis zum ersten Speichern), `formKey` (der Wert von `form`) und `select`, `startNew`, `selectForm(key)` (behält den Prozess, auch einen neuen mit Vorlage und ID; ohne gewählten Prozess wirkungslos), `replaceWithSaved`, `pinForm`, `retry`. Die Seite ruft es einmal und reicht das Ergebnis mit `ProcessSelectionProvider` an den Inhalt; Komponenten lesen es mit `useProcessSelection()` und halten keine eigene Auswahl. So teilen alle dieselbe `process_value_id` eines neuen Prozesses.
- Eigene API (`process-manager.api`, nicht öffentlich): `getProcesses(patientId)` ruft `GET <api.url>/getProcessListById?param=<template=false&pid=<id des Patienten>>` (URL-kodiert) und sortiert die neuesten nach oben; `getTemplates()` ruft dasselbe mit `template=true`. Tags `ProcessList` (mit der ID des Patienten) und `TemplateList`. `getProcessTree(ref)` siehe „Gerippe“, Tag `ProcessTree` (mit `ref.pid`). `getForm({ template, pid, formId })` ruft `getFormById` (`template`, `pid`, `fid`, `includeInactives=false`), Tag `Form` mit `<pid>/<formId>`; `getEntry({ pid, formId, parentFormValueId, formValueId })` ruft `getRecursiveFormById` (`template=false`, `pid`, `fid`, `pfvid`, `cfvid`, `includeInactives=false`) und liefert den ersten Treffer oder `null`, Tag `Form` mit der `form_value_id`. `persistForm(SaveRequestInput)` speichert das Formular eines Knotens, siehe „Speichern“. `getFieldExtension({ fieldId, formId, formValueId? })` ruft `getFieldExtension` (`fieldId`, `formId`, `optionNames=unique_fieldvalue`, `formValueId` nur bei einem gespeicherten Formular; Schreibweise wie im Altcode, gegen das Backend ungeprüft, Swagger schreibt sie klein) und liefert die vergebenen Werte als flache Liste (`unique_field_values`, auch verschachtelt möglich); es wird nichts zwischengespeichert (`keepUnusedDataFor: 0`).
- Test-IDs (`processManagerTestIds`): `processesPage` (`process-manager.processes-page`), `templatePickerButton`, `templatePickerOption(processId)` (auch im Menü der Karte „Neuer Prozess“), `templatePickerNotice`, `processListPanel`, `newProcessCard`, `newProcessTemplate`, `newProcessAdd`, `processCard(id)` (`id` ist die `process_value_id` oder `new`; `aria-current` am gewählten, `aria-expanded` an der offenen), `processGroup(templateId)`, `processSortButton`, `processSortOption(option)` (`time`, `template`, `newest`, `oldest`; `aria-checked`), `processListScroll`, `processesNotice(notice)` (`process-manager.processes-notice.<loading|error|empty|unknownProcess|unknownTemplate|treeLoading|treeError|noForms|unknownForm|formLoading|formError>`), `retryButton`, `retryTreeButton`, `retryFormButton`, `newProcessNotice`, `formPanel`, `processTree`, `treeNode(key)` (die anklickbare Zeile eines Knotens, `data-selected` am gewählten), `treeSubform(parentKey, fieldId)`, `treeSubformCount(parentKey, fieldId)`, `treeIcon(itemId)` (`data-kind` `form`, `subform` oder `entry`), `treeNameExpanded`, `treeResizeHandle`, `treeUnsaved(key)` (der Punkt am Knoten mit ungespeicherten Änderungen), `formSaveButton`, `formState` (`data-state` `saved` oder `unsaved`).
- Entscheidungen und Gründe: Spec und Notizen von `STORY-013`, `TASK-063`, `TASK-067` und `TASK-068`.

### Speichern

- `FormEditor` (Props `tree`, `node`, `initial`, `onDirtyChange`) zeigt das Formular eines Knotens mit dem Knopf „Speichern“ und einem Hinweis „Gespeichert“ / „Nicht gespeichert“. Er hält drei Stände: das zuletzt Geladene (`source`), den Stand, der als gespeichert gilt (`baseline`) und das Getippte (`draft`). Ungespeichert (`isFormDirty`) heißt: ein Feldwert weicht vom Stand `baseline` ab; zurückgetippt ist wieder sauber. Neue Daten vom Backend (nach dem Speichern das neu geladene Formular) ersetzen den Entwurf, aber nie etwas, das der Nutzer seither getippt hat. Der Knopf ist aus, solange gespeichert wird oder ein gespeichertes Formular unverändert ist; ein noch nie gespeichertes Formular lässt sich auch unverändert speichern.
- Ungespeicherte Änderungen meldet der Editor dem Core mit `useUnsavedChanges(dirty, { message: process-manager:form.unsavedMessage, scope: "query" })`: Der Core fragt dann vor jedem Wechsel von Knoten, Prozess, Patient oder Seite und beim Neuladen. Gespeichert wird ohne Rückfrage weitergegangen. Dieselbe Angabe zeigt der Baum als Punkt am gewählten Knoten.
- `useFormSave().save(input, takenValues?)` liefert `saved`, `invalid` oder `failed`. Zuerst prüft `validateForm`: bei Fehlern wird nichts gesendet, alle fehlerhaften Felder sind rot (`showAllErrors`, auch unberührte) und ein Warn-Banner „Bitte prüfen Sie die markierten Felder“ erscheint (Ereignis, 4 s; ein neuer Versuch ersetzt ihn). Antwortet das Backend mit Inhalt oder schlägt die Anfrage fehl, erscheint ein Dialog (`modals.alert`, Titel „Das Formular wurde nicht gespeichert“ / „… konnte nicht gespeichert werden“, bei einer Antwort mit `userMessage` und `detailedMessage`); das Getippte bleibt. Erfolg zeigt den Banner „Gespeichert“ (Ereignis, 4 s).
- Anfrage (`buildSaveRequest`): Hauptformulare an `persistProcessForm/`, Einträge an `persistRecursiveProcessForm/` (POST, JSON mit `is_new`, `process_value_id`, `patient_id`, `process_id` und `process_form` bzw. `child_form`). `is_new` ist nur beim ersten Speichern eines neuen Prozesses wahr (ein Baum ohne `process_value_id`), nie bei Einträgen. Ein leeres Formular wird ohne `form_value_id` gesendet, das Backend vergibt sie. Eine leere Antwort heißt gespeichert, eine mit Inhalt (`userMessage`, `detailedMessage`) ist die Meldung des Backends. Danach lädt `persistForm` das Formular (Tag `Form`), den Baum (Tag `ProcessTree`) und die Prozessliste (Tag `ProcessList`) neu; bei einer Ablehnung bleibt alles, wie es ist.
- Position: Nach dem Speichern bleibt die Ansicht am Knoten. Bei einem bestehenden Prozess schreibt `pinForm` ihn in die Adresse; bei einem neuen wartet der Editor, bis die neu geladene Prozessliste den Prozess enthält (die Adresse darf keinen Prozess nennen, den die Liste nicht kennt), und ersetzt dann die Adresse mit `replaceWithSaved(id, form)`. Der Baum wird neu geladen, der Knoten über seinen Schlüssel (`form_id` oder `form_value_id`) wiedergefunden.
- Eindeutige Werte (`useUniqueValues(formId, formValueId)`): Betritt der Nutzer ein Feld mit aktiver Option `unique_fieldvalue` zum ersten Mal, lädt der Editor die vergebenen Werte (`getFieldExtension`), auch bei einem Formular, das noch nie gespeichert wurde (dann ohne `formValueId`). Sie gehen als `takenValues` an `FormView` und an `save`: ein vergebener Wert macht das Feld ungültig (Grund `unique`) und verhindert das Speichern. Schlägt das Laden fehl, ist das Feld ungeprüft und wird beim nächsten Betreten erneut geladen. Nach einem erfolgreichen Speichern werden die geladenen Werte verworfen (`reset`), damit der eigene Wert nicht als vergeben gilt; eine Antwort, die erst nach dem Speichern eintrifft, wird verworfen. Das Backend soll den eigenen Wert des Formulars (`formValueId`) selbst aus der Liste lassen; ungeprüft.

### Seite „Prozessübersicht“

- Beitrag: Eintrag `process-overview` („Prozessübersicht“, Symbol `TableChart`) an `patient.overview`, der Sidebar des Tabs „Übersicht“ neben „Patienten“, mit `feature: "process-overview"`; Adresse `/patient/overview/process-manager/process-overview`. Ist das Feature aus, gibt es weder Eintrag noch Route. Die Seite braucht keinen gewählten Patienten.
- Kopfzeile: die Vorlagenauswahl `TemplatePicker` (Beschriftung: Name der gewählten Vorlage, sonst „Vorlage wählen“). Die gewählte Vorlage steht als Ansichts-Parameter `template` (`process_id`) in der Adresse, jede Wahl ist ein Verlaufseintrag, Neuladen und Zurück funktionieren. Ohne Vorlage steht ein Hinweis statt der Tabelle; eine unbekannte Vorlage, ein Ladefehler der Vorlagen und ein Ladefehler der Vorlage (mit „Erneut versuchen“) haben eigene Meldungen.
- Tabelle (`OverviewTable`): die geteilte Tabelle `DataTable` (ag-grid Community, Infinite Row Model) mit dem Standard-Adapter für die Tabelle `patients`, dem festen Parameter `pid=<process_id>` und den Abweichungen je Feldspalte. Sortieren, Filtern und Blättern laufen im Backend. Die Zeilen-ID ist die PIZ.
- Spalten (`overviewColumns(forms, t, language, hiddenFormIds?)`; die Formulare in `hiddenFormIds` haben keine Spalten): PIZ, Vorname, Nachname, Geburtsdatum, Geschlecht (Texte `process-manager:overview.*`, Geburtsdatum in der Sprache der App, Geschlecht als Wort), dann je aktivem Feld der aktiven Hauptformulare der Vorlage (Formulare nach `form_position`, Felder nach `field_order`) eine Spalte mit dem Feld-Label. Unterformular-Felder haben keine Spalte (sie halten Einträge, keinen Wert; offene Frage in den Notizen von STORY-015). Typ nach Feldtyp: `str` Text, `integer` und `float` Zahl, `date` und `datetime` Datum, `enum` und `bool` Auswahl; Ja/Nein als „Ja“/„Nein“, Auswahl als Text der Option, Datum mit Zeit mit Uhrzeit. Das Backend spricht eine Feldspalte mit `queryType: "id"`, dem Feldtyp als `queryTable` und der `field_id` als `queryPivot` an, eine Patientenspalte mit ihrem Namen.
- Daten: Eigene API (`process-manager.api`): `getOverviewRows(query)` ruft `GET <api.url>/getViewByProcessId?query=<table=patients&pid=…&filter=…>` und macht aus jeder Zeile `{ patient, values }` (`overviewRowOf`: die Werte aller Formulare nach `field_id`, bei mehrfach vorkommendem Feld der erste); `getOverviewCount(query)` ruft `getViewByProcessIdRowCount?query=…`; beide fragen bei jedem Aufruf das Backend (`useOverviewLoader`). `getTemplateForms(process_id)` lädt die aktiven Hauptformulare der Vorlage mit ihren Feldern (`getProcessById`, dann `getFormById` je Formular, `template=true`). Die Zeilenform ist aus `src_old` abgeleitet (`fieldsByForms`; die Spec nennt `fieldsByForm`, beide werden gelesen) und gegen das Backend ungeprüft.
- Formulare ausblenden: Der Zustand lebt auf der Seite, nicht in der Adresse, und gehört zur gewählten Vorlage: Eine andere Vorlage beginnt mit allen Formularen. Die Patientenspalten bleiben immer. In der Kopfzeile steht in derselben Zeile hinter der Vorlagenauswahl (ohne Beschriftung, die Gruppe trägt „Formulare“ als `aria-label`) je Formular ein Chip (`OverviewFormChips`, bekommt `FormVisibilityProps`: `forms`, `hiddenFormIds`, `onToggle`): gefüllt mit Haken heißt gezeigt (`aria-pressed`), nur Umriss heißt ausgeblendet. Die Vorlagenauswahl der Seite hat einen Pfeil statt des Pluszeichens (`icon={null}`, `endIcon`).
- Patient wählen: Ein Klick auf eine Zeile wählt den Patienten über `linkToPatient` von `patient` (die PIZ steht in der Adresse). Dieser Link verwirft die Ansichts-Parameter; die Seite hängt `template` wieder an, damit die Tabelle stehen bleibt (`?piz=<PIZ>&template=<id>`). Die Zeile des gewählten Patienten ist markiert. Ein Doppelklick öffnet die Seite „Prozesse“ dieses Patienten (`/patient/details/process-manager/processes?piz=<PIZ>`), solange das Feature `processes` aktiv ist (`useFeature`); sonst wirkt er wie ein Klick. Die Seite „Prozesse“ zeigt dann den neuesten Prozess des Patienten, nicht zwingend den der Vorlage (TASK-077 stellt das um).
- Test-IDs: `overviewPage`, `overviewTable` (Zellen über die Attribute `row-id` und `col-id` von ag-grid darunter, Regel 7.4), `overviewNotice(notice)` (`noTemplate`, `loading`, `unknownTemplate`, `templatesError`, `formsError`), `overviewRetryButton`, `overviewFormChip(formId)` (`aria-pressed`).
- Offen: Wie Unterformulare erreichbar sind, klärt der Detailbereich mit dem Baum des gewählten Patienten (TASK-077, Notizen von STORY-015).

### Unterformular-Einträge

- Anlegen: Ein Klick auf „Neuer Eintrag“ in der Zeile des Felds im Formular (`SubformField`) ruft `startEntry(parentKey, fieldId)` (`useProvisionalEntries`, von `ProcessView` per `EntryActionsProvider` an Baum und Formular gegeben). Der Eintrag entsteht aus der Vorlage des Felds (`child_form_id`), bekommt im Browser eine `form_value_id` (UUID) und die `form_value_id` des Elternformulars als `parent_form_value_id`, hängt als vorläufiger Knoten „<Feld-Label> neu“ oben unter seinem Feld im Baum (`withProvisionalEntries`) und wird gewählt (`form=<form_value_id>`, neuer Verlaufseintrag).
- Voraussetzungen: Das Elternformular muss gespeichert sein, sonst erklärt ein Dialog (`modals.alert`, „Zuerst speichern“), dass zuerst gespeichert werden muss. Hat ein Feld die Option `single_child_formvalue` und schon einen Eintrag, wählt die Aktion diesen statt eines neuen; im Baum entfällt dort das „+“.
- Lebensdauer: Ein vorläufiger Eintrag lebt nur im Zustand der Seite und hängt nur im Baum, solange er der gewählte Knoten ist: Lehnt der Nutzer die Rückfrage des Cores vor dem Wechsel zu ihm ab, bleibt kein Eintrag im Baum zurück. Er verschwindet, wenn die Ansicht zu einem anderen Knoten geht (ohne Rückfrage, wenn er unberührt ist; mit Rückfrage des Cores, wenn er getippte Änderungen hat), wenn das neu geladene Gerippe ihn enthält (er wurde gespeichert) und beim Neuladen der Seite (die Adresse nennt dann einen Knoten, den es nicht gibt: „Dieses Formular gibt es im Prozess nicht“). „Verwerfen“ im Formular geht zum Elternknoten zurück (`discard`).
- Speichern: wie jedes Formular (siehe „Speichern“): `persistRecursiveProcessForm/` mit `is_new: false` und dem Eintrag als `child_form` samt der im Browser erzeugten `form_value_id`. Ein vorläufiger Eintrag gilt als „Nicht gespeichert“ und trägt im Baum den Punkt; seine eindeutigen Werte lädt der Editor ohne `formValueId`. Nach dem Speichern wird das Gerippe neu geladen, der Eintrag steht unter seinem Schlüssel im Baum und bleibt gewählt, sein Formular wird neu geladen.
- Leiste der Aktionen (`EntryActionsBar`, die Regeln in `nodeActions`): Sie gilt für das Formular, das gerade angezeigt wird, steht nicht an den Zeilen des Baums und hat feste Höhe (auch leer, damit nichts springt). Sie steht oben im Kopf des Formulars neben dessen Titel (Props `tree`, `node`, `onCopy(key)`) und enthält nur **Kopieren**; neue Einträge entstehen über den Knopf „Neuer Eintrag“ des Unterformular-Felds im Formular. **Kopieren** (Hovertext „Neuen Eintrag mit den Werten dieses Eintrags anlegen“) gibt es für einen Eintrag, nicht für ein Hauptformular und nicht in einem Feld mit `single_child_formvalue` (dort fehlt es ganz, weil eine Kopie ein zweiter Eintrag wäre); bei einem noch nicht gespeicherten Eintrag ist es ausgegraut (Hovertext „Zuerst speichern, dann lässt sich der Eintrag kopieren“). Karten und Baum scrollen in ihrem Panel, das nur so hoch wird wie das Fenster; der Kopf scrollt nicht mit. Kopieren: `useCopyEntry` lädt beim Klick den gespeicherten Stand des Eintrags (`getEntry`, immer frisch vom Backend; schlägt das fehl, sagt ein Dialog „Kopieren nicht möglich“ und nichts wird angelegt) und ruft `copyEntry(key, form)`; im Formular gibt es keinen Knopf „Kopieren“ mehr. `copyEntry` legt einen vorläufigen Eintrag desselben Felds an und wählt ihn. Er startet mit dem gespeicherten Stand des Originals (`copyOfEntryForm`): neue `form_value_id`, dasselbe Elternformular, alle Feldwerte, die Einträge seiner eigenen Unterformular-Felder (`child_forms`) bleiben weg. Ungespeicherte Änderungen des Originals gehören nicht zur Kopie; vorher fragt die Rückfrage des Cores. Das Formular der Kopie kommt aus dem `seed` des vorläufigen Eintrags (`seedOf`), nicht aus der Vorlage.
- Eindeutige Felder der Kopie behalten den Wert des Originals. Damit das Duplikat auffällt, lädt der Editor beim Anlegen der Kopie sofort die vergebenen Werte aller eindeutigen Felder (ohne `formValueId`) und zeigt die Fehler aller Felder von Anfang an (`showAllErrors`); ein vergebener Wert markiert das Feld rot und verhindert das Speichern. Wer speichert, bevor die Werte geladen sind, wird nicht gehalten.
- Test-IDs: `entryActions`, `entryActionCopy`, `formTitle`, `subformRow(fieldId)`, `subformCount(fieldId)`, `subformAddButton(fieldId)`, `formDiscardButton`; Texte unter `process-manager:subform.*`.

### Formular-Engine

- Zweck: Formulare anzeigen, ausfüllen und prüfen, ohne Store und ohne Backend. Andere Plugins (z. B. der ProcessBuilder) nutzen sie über die öffentliche API; sie gehört zu keinem Feature und ist da, solange das Plugin aktiv ist.
- Typen: `Form` (`form_id`, `form_label`, `form_fields`, `form_value_id` nur bei gespeicherten Formularen), `FormField` (`field_id`, `field_label`, `field_type`, `field_order`, `field_value`, `active`, `field_options`, `enum_options`, `field_regex_restriction`, `field_regex_validation`, `restriction_dateField_min_date`), `FieldType` (`str`, `integer`, `float`, `date`, `datetime`, `enum`, `bool`, `form`), `FieldValue` (Text, Zahl, Wahrheitswert oder `null` für leer), `FieldOption` (`required_field`, `unique_fieldvalue`, `bool_preset_true`, `bool_preset_false`, …; nur aktive zählen), `EnumOption`. Die Regex-Muster stehen als Text; die Engine baut daraus das `RegExp`, im Zustand liegt keins.
- `replaceFieldValue(form, field, value)`: die Standard-Umrechnung einer Eingabe. Liefert ein neues Formular und lässt das alte unverändert. Leere Eingabe wird `null`. Verletzt die Eingabe die Regex-Sperre des Felds (Zahlen als Text geprüft), ändert sich nichts und es kommt dasselbe Formular zurück, ebenso bei einem unbekannten Feld.
- `applyBoolPresets(form)`: setzt leere Ja/Nein-Felder auf ihre Voreinstellung, aber nur bei genau einer aktiven Option `bool_preset_true` oder `bool_preset_false`; ein gesetzter Wert, auch `false`, bleibt. Liefert ein neues Formular.
- `validateForm(form, takenValues?)`: liefert `{ valid, errors }` mit dem Grund je `field_id`: `required` (leer ist `null`, `""` oder fehlend; `0` und `false` gelten als ausgefüllt), `regex` (nur bei gefülltem Wert, Zahlen als Text; ein Muster, das sich nicht bauen lässt, blockiert nichts), `unique` (der Wert steht in `takenValues(field)`). Pro Feld ein Grund in dieser Reihenfolge. Inaktive Felder und Felder vom Typ `form` werden nicht geprüft.
- `FormView`: zeigt die aktiven Felder, die einen Eintrag im Register haben, nach `field_order`. Props: `form`, `setForm(form)` (bekommt nach jeder Eingabe das neue Formular, es wird nie daran vorbei geschrieben), optional `applyChange(form, field, value)` (Vorgabe `replaceFieldValue`), `takenValues`, `onFieldFocus(field)` (der Aufrufer kann dann die vergebenen Werte eines eindeutigen Felds laden) und `showAllErrors`. Ein Feld zeigt seinen Fehler, sobald der Nutzer es geändert oder verlassen hat, mit `showAllErrors` zeigen alle ihren Fehler; wird ein anderes Formular gezeigt (`form_id` oder `form_value_id` ändert sich), gilt wieder nichts als berührt. `FormView` hält keine Formulardaten und führt das Speichern nicht aus.
- `fieldRegister`: Feldtyp → Komponente (`FieldComponentProps`: `field`, `error`, `onChange`, `onFocus`, `onBlur`). Ein neuer Feldtyp braucht nur einen Eintrag. Es gibt Einträge für `str`, `integer`, `float`, `date`, `datetime` (ein Texteingabefeld, das sich nur im HTML-Typ und in dem unterscheidet, was es übernimmt) und für `enum` und `bool` (ein natives `select` mit „Keine Auswahl“ oben; `enum` zeigt die aktiven Optionen nach Position, der Wert ist die Options-ID). Eine Eingabe, die kein Wert des Typs ist (Buchstaben in einer Zahl), ändert nichts. Datumsfelder mit `restriction_dateField_min_date` haben ein Höchstdatum, `today` ist der lokale Tag. Für `form` (Unterformulare) steht `SubformField`: eine Zeile „<Feld-Label> · n Einträge“ mit dem Knopf „Neuer Eintrag“ (bei einem Feld mit nur einem Eintrag, das ihn hat, „Eintrag öffnen“). Sie braucht den Knoten ihres Formulars und die Aktionen der Seite (`FormNodeProvider`, `EntryActionsProvider`); ohne sie, etwa in `FormView` eines anderen Plugins, zeigt sie nichts. Mit `SubformOpenProvider` (Wert `{ label, open(field) }`, öffentlich) braucht sie beides nicht: Sie zeigt dann nur ihr Label und einen Knopf mit diesem Text (ohne Eintragszahl, Test-ID `subformOpenButton(fieldId)`), der `open` mit dem Feld aufruft. So zeigt ein anderes Plugin (die Vorschau des ProcessBuilders) dieselbe Komponente wie die Erfassung, mit eigener Aktion.
- Die Texte (Pflichtfeld, falsches Format, schon vergeben, Keine Auswahl, Ja, Nein, dazu die Texte zum Speichern) liegen unter `process-manager:form.*` in de, en, fr.
- Test-IDs: `formView`, `formField(fieldId)` (das Eingabeelement), `formFieldError(fieldId)` (der Fehlertext, nur bei einem gezeigten Fehler).
- Entscheidungen und Gründe: Notizen von `TASK-065`; ob die Auswahlfelder nativ bleiben, entscheidet `TASK-076`.

### Gerippe

- Zweck: Das Gerippe eines Prozesses als Baum für die Navigation: Hauptformulare, darunter ihre Unterformular-Felder mit den Einträgen, beliebig tief. Es trägt keine Feldwerte, nur IDs und fertige Anzeige-Labels; die Daten eines Knotens werden erst beim Öffnen geladen.
- Typ `ProcessTree` (auch Vorlage für den künftigen Endpunkt des Backend-Teams): `process_id`, `process_value_id` (nur bei gespeicherten Prozessen), `process_name`, `current_step`, `forms` (die aktiven Hauptformulare nach `form_position`). `FormNode`: `form_id`, `form_value_id` (fehlt bei einem noch leeren Hauptformular und in einer Vorlage), `parent_form_value_id` (bei Einträgen), `form_position` (bei Hauptformularen, ab 0), `label`, `active`, `subforms`. `FormNode` trägt bei einem Eintrag, den der Nutzer begonnen und noch nicht gespeichert hat, `provisional: true` (nur auf der Seite, nie vom Backend). `SubformNode`: `field_id`, `label` (Feld-Label), `child_form_id` (die Vorlage der Einträge), `options` (die Feld-Optionen, z. B. `single_child_formvalue`), `entries` (die Einträge als `FormNode`, der neueste zuerst).
- Anzeige-Label: Hauptformulare ihr `form_label` (sonst `form_name`). Einträge mit aktiver Option `child_formvalue_label` die Werte der dort genannten Felder in `field_order`, verbunden mit „ - “; Auswahlwerte als Optionstext (ist der Wert keine Options-ID, so wie er ist), Wahrheitswerte als „Ja“/„Nein“, `0` und `false` bleiben stehen, leere Werte entfallen. Ohne die Option oder wenn nichts übrig bleibt: „<Feld-Label> : <created_at ohne Sekunden>“, z. B. „Vorerkrankungen : 2026-10-12 14:03“.
- `useGetProcessTreeQuery(ref)` mit `ref = { template, pid }`: `template: true` und die `process_id` für eine Vorlage (Formulare ohne `form_value_id`, Unterformulare ohne Einträge; so auch ein neuer Prozess), `template: false` und die `process_value_id` für einen gespeicherten Prozess.
- Zusammenbau (Zwischenlösung, `buildProcessTree`): `getProcessById` (`template`, `pid`), je aktivem Hauptformular `getFormById` (`template`, `pid`, `fid`), bei einem gespeicherten Prozess je Eintrag aus `child_forms` eines Unterformular-Felds `getRecursiveFormById` (`template=false`, `pid`, `fid`, `pfvid`, `cfvid`; der erste Treffer der Liste), alle mit `includeInactives=false` und `?param=`. Die Abrufe laufen parallel, es bleibt aber eine Anfrage je Formular und je Eintrag. Schlägt eine fehl, ist das Gerippe ein Fehler mit dem Fehler dieser Anfrage. Liefert das Backend einen Eintrag nicht, bleibt er mit dem Standard-Label und ohne Unterformulare stehen. Ein späterer Endpunkt ersetzt nur das Innere von `getProcessTree`; Aufrufer ändern sich nicht.
- Annahme: Die Formen der Antworten sind aus dem Altcode abgeleitet; die OpenAPI-Beschreibung des Backends nennt keine Antwortschemas, ein Abgleich mit echten Antworten steht aus (Notizen von `STORY-013`).
- `findFormNode(tree, key)`: das Hauptformular mit dieser `form_id` oder den Eintrag mit dieser `form_value_id` (der Schlüssel in `form` der Adresse), sonst `undefined`.
- Entscheidungen und Gründe: Spec und Notizen von `STORY-013` und `TASK-066`; vorläufige Knoten (neue Einträge) kommen mit `TASK-070`.

## Vorlagen-Editor (Plugin-API von `process-builder`)

- Zweck: Das Plugin `process-builder` (`src/plugins/process-builder`, `requires: ["process-manager"]`, keine Features) legt Prozessvorlagen an, öffnet bestehende, bearbeitet und speichert sie. Eigener Tab „Vorlagen“ (`templates`) mit dem Sidebar-Eintrag „Editor“; Tab und Eintrag können sich mit `STORY-021` noch ändern.
- Öffentliche API (`index.ts`): die Definition `plugin`, `processBuilderTestIds`, `useProcessBuilderSettings()` und `ProcessBuilderSettings`.
- Einstellung `nameSeparator` (Schema in `settings.ts`): siehe `configuration.md`.
- Adresse (Ansichts-Parameter): `template=<process_id>` öffnet eine gespeicherte Vorlage, `template=new` beginnt eine leere; nach dem ersten Speichern ersetzt die ID `new` (ohne Rückfrage, derselbe Verlaufseintrag), die Sitzung und ihr Entwurf bleiben. Ohne `template` beginnt die Seite sofort eine neue Vorlage (die Adresse wird per `replace` zu `template=new`, kein zusätzlicher Verlaufseintrag; eine unberührte neue Vorlage gilt als unverändert). Jede geöffnete Vorlage ist eine eigene Sitzung mit eigenem Entwurf.
- Eigene API `process-builder.api` (`api.ts`), vorerst auf den bestehenden Endpunkten:
  - `getTemplate(processId)`: die ganze Vorlage mit allen Formularen und Feldern, inaktive eingeschlossen (`getProcessById` mit `template=true`, `includeInactives=true`, je Hauptformular `getFormById`, Unterformulare über `child_form_id` ebenfalls mit `getFormById`); `null`, wenn das Backend die Vorlage nicht kennt. Ein späterer Endpunkt des Backends ersetzt nur das Innere der Abfrage. Geladen wird bei jedem Öffnen neu (`refetchOnMountOrArgChange`).
  - `persistTemplate(request)`: `POST persistProcessTemplate`, Körper eine Liste mit der einen Vorlage. Eine leere Antwort heißt gespeichert (`{ status: "saved" }`); eine Antwort mit Inhalt (`userMessage`, `detailedMessage`) ist eine Ablehnung (`{ status: "rejected", message, details }`). Nach dem Speichern wird die zwischengespeicherte Vorlage ungültig.
- Wire-Format (`model/wire.ts`): `templateFromBackend` behält von Formularen und Feldern alles außer Werten und Datumsangaben, auch was der Editor noch nicht kennt (Muster `field_regex_*`, `child_form_id`, unbekannte Felder), und liest `active: null` als aktiv. `templateToRequest(template, separator)` bildet die Namen, nummeriert die aktiven Elemente ab 0 und sendet jedes Feld mit `field_value: null`; `created_at` und `changed_at` gehören nicht dazu, das Backend setzt sie.
- Baum und Formular-Editor: links der Baum der Formulare (`FormTree` auf `SimpleTreeView` von `@mui/x-tree-view`, Aussehen und Zeile wie im Baum der Detailansicht aus `src/shared`, lange Namen erscheinen beim Überfahren ganz; Test-ID `treeNameExpanded`), rechts der Editor des gewählten Formulars. Knoten sind die aktiven Hauptformulare nach Position und darunter, beliebig tief, das Unterformular jedes aktiven Subformular-Felds in der Reihenfolge der Felder, benannt wie das Feld (`buildFormTree`). Ein Klick wählt das Formular; der Pfeil klappt auf und zu (alles startet aufgeklappt). Neue Hauptformulare kommen aus „Hinzufügen“ (unten); im Baum stehen dafür dünne Linien (`Gap`, Test-ID `formGap(index)`) vor jedem Hauptformular und hinter dem letzten. Bei Hauptformularen steht am Zeilenende ein Papierkorb-Symbol (`treeRemoveButton(formId)`, Hover-Text): sichtbar beim Darüberfahren, an der gewählten Zeile und bei Tastaturfokus; ein Klick entfernt das Formular sofort ohne Rückfrage (`removeForm`, wie im Formulartitel), wählt die Zeile nicht und startet kein Ziehen. Unterformulare haben es nicht.
- Auswahl: Ansichts-Parameter `form=<form_id>` (Haupt- oder Unterformular), gelesen und gesetzt von `useFormSelection()`. Ohne gültigen Wert gilt das erste Hauptformular (`resolveSelectedForm`); ein Neuladen zeigt dasselbe Formular. Der Wechsel ist ein neuer Verlaufseintrag über `useNavigateUnguarded` und fragt nie nach ungespeicherten Änderungen, der Entwurf bleibt.
- Karte der Vorlage und Fuß (statt einer Kopfzeile; sie entfiel mit `TASK-108`): Alles, was die ganze Vorlage betrifft, steht in der linken Spalte. Oben die Karte `TemplateCard` (Test-ID `templateCard`) im Stil der Prozess-Karte der Detailansicht (Rahmen, Symbol, Name fett; nachgebaut, ohne Import aus dem ProcessManager): der Name der Vorlage (`nameButton`) bricht auf bis zu zwei Zeilen um, ab der dritten steht „…“ und der Hover-Text zeigt den ganzen Namen; die Karte hat immer die Höhe für zwei Zeilen. Ein Klick auf den Namen macht ihn zum Eingabefeld über die Breite der Karte (`nameField`, `EditableTitle`; Trenner bei der Eingabe gesperrt; ein leerer Name zeigt „Name der Vorlage“ kursiv; „Neu“ und „Öffnen“ sind solange ausgeblendet); es schließt bei Fokusverlust, Enter und Escape. Prüffehler (leer, Trenner) färben Rahmen und Name rot (`data-problem` am Namen) und stehen als Zeile unter der Karte. Rechts in der Karte „Neu“ (`newButton`) und „Öffnen“ (`openButton`, Vorlagenauswahl `TemplatePicker` des ProcessManagers als Symbol-Knopf mit `aria-label`) als Symbole mit Hover-Text (`HintTooltip`: erscheint nach 0,7 s, nimmt den Zeiger nicht und bleibt nach dem Drücken oder einem Klick per Tastatur weg, bis der Zeiger bzw. der Fokus das Element verlassen hat, und kehrt nicht zurück, wenn der Zeiger über die geöffnete Liste fährt, damit er nie die Liste verdeckt). Ohne geöffnete Vorlage, beim Laden, bei einem Fehler und bei unbekannter Vorlage zeigt die Karte nur „Neu“ und „Öffnen“. Unten in der Spalte steht der Fuß `EditorFooter` (Test-ID `editorFooter`, feste Größe): der Schalter „Bearbeiten / Vorschau“ und „Speichern“ über die Breite der Spalte. „Speichern“ ist nur bei ungespeicherten Änderungen aktiv (und nicht während des Speicherns); einen Hinweis „ungespeichert“ gibt es nicht. Eine neue, noch unberührte Vorlage hat keine Änderungen, also ist „Speichern“ grau.
- Formular-Editor (`FormEditorPanel`): Für ein Hauptformular das Label als Titel (`FormLabelField` mit `EditableTitle`) und daneben das Papierkorb-Symbol „Formular entfernen“ (`removeFormButton`, mit Hover-Text; deaktiviert das Formular samt seinen Feldern, ohne Rückfrage; auch das letzte, eine Vorlage ohne Formular ist erlaubt und der Editor weist darauf hin); ein Unterformular hat kein eigenes Label, ein Hinweis erklärt, dass es wie sein Feld heißt.
- Vorschau (`STORY-019`): Der Schalter „Bearbeiten / Vorschau“ im Fuß setzt den Ansichts-Parameter `mode=preview` (`usePreviewMode()`; ohne ihn gilt das Bearbeiten, ein Neuladen bleibt im Modus). Der Wechsel ist ein neuer Verlaufseintrag, fragt nie nach ungespeicherten Änderungen und ist selbst keine. „Neu“ und „Öffnen“ entfernen `mode`. In der Vorschau bleiben Karte, Baum und Fuß links, die rechte Spalte entfällt; in der Mitte zeigt `PreviewPanel` das gewählte Formular mit `FormView` des ProcessManagers, gefüllt aus dem Entwurf (`previewForm`: aktive Felder, leere Werte, Ja/Nein auf ihrer Voreinstellung, Optionen, Auswahl, Muster und Höchstdatum übernommen). Die Regeln der Erfassung wirken. Testeingaben liegen nur im Speicher der Seite (`usePreviewInputs`, je Formular), ändern den Entwurf nicht und senden nichts; sie bleiben, wenn man ein anderes Formular wählt und zurückkehrt, verfallen beim Wechsel zu „Bearbeiten“ und enden für ein Formular, dessen Entwurf sich ändert. Der Knopf „Prüfen“ (mit Hover-Text, der sagt, was geprüft wird) zeigt die Fehler aller Felder (`showAllErrors`) und darunter „n Felder mit Fehlern“ oder „Alles in Ordnung“ (`validateForm`); das gilt für die ganze Vorschau, auch für ein danach gewähltes Formular. Ein Subformular-Feld zeigt die Vorschau mit der echten `SubformField` der Erfassung über `SubformOpenProvider`: Label und Knopf „Unterformular öffnen“ ohne Eintragszahl; der Knopf wählt das Unterformular des Entwurfs (`form=` in der Adresse, `mode=preview` bleibt, ohne Rückfrage und ohne Speichern; ein gerade hinzugefügtes Feld ohne `child_form_id` geht ebenfalls, weil das Unterformular im Entwurf nachgeschlagen wird). Testeinträge in Unterformularen gibt es nicht. Test-IDs: `modeToggle`, `modeButton(mode)`, `previewPanel`, `checkButton`, `checkResult`.
- Drei Spalten (`EditorColumns`, Test-ID `columns`), jede Komponente in einem eigenen Paper (`EditorPanel`, abgehobene Fläche ohne Rahmen, kein Paper im Paper). Die Seite hat eine feste Höhe: so hoch, wie das Fenster sie ab ihrer Oberkante lässt (`useFillViewportHeight`, mindestens 520 px, in einem kleineren Fenster scrollt die Seite; neu gemessen bei Größenänderung von Fenster und Seite). Nichts lässt sie wachsen: Jedes Paper scrollt in sich, wenn sein Inhalt zu hoch ist (Titel und `header` des Papers bleiben stehen). Links von oben nach unten: „Hinzufügen“ (`AddPanel`, Test-ID `addPanel`, siehe unten; immer ganz sichtbar, in der Vorschau nicht gezeigt), das Paper ohne Titel mit der Karte der Vorlage (bleibt stehen) und dem Baum darunter (`StructurePanel`, Test-ID `structurePanel`; der Baum hängt mit Einrückung und Führungslinie unter der Karte und ist der einzige Teil der Spalte, der scrollt) und der Fuß in fester Größe; in der Mitte das Paper mit Formulartitel und Feldern (`FormEditorPanel`, bzw. in der Vorschau `PreviewPanel`), rechts „Eigenschaften“ (`PropertiesPanel`, Test-ID `propertiesPanel`: `FieldSettings` des gewählten Felds, ohne Wahl der Hinweis `noFieldSelectedNotice`) und darunter „Entfernt“ (`RemovedPanel`, siehe unten); die rechte Spalte ist ein Stapel von Papers. Beide sind Akkordeons: `EditorPanel` bekommt dafür `accordion` (`expanded`, `onToggle`, Test-ID des Kopfs, optional `label`) und baut den gemeinsamen Kopf mit Pfeil und `aria-expanded` (`propertiesToggle`, `removedToggle`); die Köpfe stehen immer an derselben Stelle, zu zeigt das Paper nur den Kopf. Beide starten offen („Eigenschaften“ ohne Feldwahl mit dem Hinweis `noFieldSelectedNotice`); „Eigenschaften“ klappt bei jeder neuen Feldwahl von selbst auf, Zuklappen hebt die Wahl nicht auf. Höhe: beide offen je die Hälfte (Basis 0, der Inhalt scrollt im Paper), einer offen die ganze Höhe, beide zu nur die Köpfe. In der Vorschau entfällt die rechte Spalte.
- Felder (`FieldsEditor`): in der Mitte unter dem Titel die Feldliste (`FieldList`, eine Zeile je aktivem Feld mit Typ, Label und Kurzinfos „Pflicht“, „Eindeutig“, „Ein Eintrag“ und dem Symbol „Feld entfernen“ (`fieldRemoveButton(id)`, neben der Zeile, nicht in ihr; sichtbar bei Hover, Auswahl und Tastaturfokus, der Platz bleibt immer; Klick wählt die Zeile nicht, ruft `onRemove(fieldId)` und `FieldsEditor` entfernt das Feld ohne Rückfrage, die Wahl endet, wenn es das gewählte war)). Das gewählte Feld gilt für die ganze Seite: `FieldSelectionProvider` (im Editor innerhalb von `BuilderDnd`) hält es als Kontext, `useFieldSelection()` liefert `selectedId` und `select(fieldId | undefined)`. Es ist reine Ansicht (kein Adress-Parameter, kein Verlaufseintrag, keine Rückfrage) und gehört zu einem Formular: Es endet beim Wechsel des Formulars (kommt nicht zurück), wenn das Feld nicht mehr aktiv ist und durch „Feld entfernen“. Ein per Drop in das angezeigte Formular gelegtes Feldtyp-Feld ist sofort gewählt. Der Typ eines Felds ist nach dem Anlegen fest und steht als Text in den Eigenschaften.
- Bausteinliste „Hinzufügen“ (`AddPanel`, Test-ID `addPanel`) links oben über dem Baum, im Paper `EditorPanel`: kleine Überschriften ohne Akkordeon und ohne Trennlinie: „Formulare“ mit dem Baustein „Formular“ (`addItem("form")`, eigenes Symbol) ganz oben, darunter „Text und Zahlen“ (`str`, `integer`, `float`), „Zeit“ (`date`, `datetime`) und „Auswahl“ (`enum`, `bool`; `fieldTypeGroups` in `fieldTypes.ts`, Test-ID `addItem(typ)`). Die Einträge sind eingerückt, der Griff zeigt sich beim Darüberfahren, ein Hover-Text je Baustein sagt, was Klick und Ziehen tun. Der Feldtyp `form` steht nicht unter „Felder“; Unterformulare entstehen über den Baustein „Formular“. Ein Klick auf einen Feldtyp fügt das Feld hinter dem gewählten Feld des gewählten Formulars ein, sonst ans Ende, und wählt es (`insertField`); ohne gewähltes Formular sind die Feldtypen ausgegraut. Ein Klick auf „Formular“ hängt ein Hauptformular ans Ende und wählt es. Unterformulare entstehen nur durch Ziehen. Die Knöpfe „Formular hinzufügen“ und „Feld“ und die Palette über der Feldliste gibt es nicht mehr.
- „Entfernt“ (`RemovedPanel`, Test-ID `removedPanel`) rechts unter „Eigenschaften“, im Paper `EditorPanel` (als Akkordeon, siehe oben: zugeklappt nur so hoch wie der Kopf). Der Kopf (`removedToggle`, `aria-expanded`) zeigt „Entfernt (n)“ und öffnet und schließt die Liste; sie startet offen, ohne Einträge zeigt sie den Hinweis `removedEmptyNotice`. Die Einträge kommen aus `removedElements(template)` (`model/removed.ts`): gruppiert nach „Formulare“ (entfernte Hauptformulare) und „Felder“ (entfernte Felder mit dem Formular, aus dem sie stammen, dazu die direkten Felder eines entfernten Hauptformulars; Unterformulare stehen nie allein, ein entferntes Subformular-Feld ist ein Eintrag; das leere Rest-Feld nach `fieldToForm` fehlt). Je Eintrag `removedItem(id)` (`data-kind`) und „Wiederherstellen“ (`removedRestoreButton(id)`: `restoreForm` bzw. `restoreField`, am alten Platz; ausgegraut mit Hinweis bei einem Feld, dessen Formular entfernt ist). Vor jedem Eintrag steht ein Griff (`removedDragHandle(id)`, Hover-Text „Zum Wiederherstellen ziehen“): Der Eintrag lässt sich ziehen (siehe „Ziehen und Ablegen“). Am Ende jedes Eintrags steht ein Knopf ⋯ (`removedMenuButton(id)`, sichtbar beim Darüberfahren und bei Tastaturfokus) mit dem Menü „Wiederherstellen in …“ für den Weg ohne Ziehen: `restoreTargets(template, eintrag)` (`dnd/restoreTargets.ts`) fragt `canDrop` für jedes aktive Formular des Baums in der Reihenfolge des Baums (ein Feld: Zeile des Formulars; ein Hauptformular: Liste des Formulars, „Einfügen als Formular-Feld in …“) und, für ein Subformular-Feld mit „Einzelner Eintrag“, die Linie hinter dem letzten Hauptformular („Als Hauptformular“); Einträge `removedMenuItem(id, formId | "main")`. Die Wahl ruft `useDrop()` (`dnd/dropEvents.ts`): dieselbe Funktion wie das Ende eines Ziehens (`BuilderDnd.drop`: Vorlage ändern, Formular markieren, Zuhörer rufen), also gleiche Wirkung wie das Ziehen.
- Entfernen und Löschen: Die Aktionen `removeField` und `removeForm` des Entwurfs setzen ein einmal gespeichertes Element auf `active: false`; ein Element, dessen Id nicht im gespeicherten Stand steht (`elementIds`, nach `markSaved` neu gelesen), löschen sie ganz (`discardField`, `discardForm`). Ebenfalls im Modell: `moveField(…, index?)` (an eine Stelle, stellt ein entferntes Feld des eigenen Formulars wieder her), `formToField` und `fieldToForm` (Hauptformular ↔ Subformular-Feld, alle Ids bleiben; nur Felder mit der Option `single_child_formvalue` werden zum Hauptformular, das leere Rest-Feld bleibt inaktiv). Beide hängen am Ziehen aus „Entfernt“.
- `FieldSettings` ist eine Box für sich (Pflichtfeld, Eindeutiger Wert, „Nur ein Eintrag“ und die Überschrift der Voreinstellung tragen einen Hover-Text über `HintTooltip`): Sie bekommt nur `fieldId` (und optional `onRemoved`), liest den Entwurf über den Hook und weiß nicht, wo sie hängt; sie steht im Paper „Eigenschaften“ rechts. Einstellungen je Typ:

  | Feldtyp | Einstellungen |
  |---|---|
  | alle | Label (Trenner bei der Eingabe gesperrt), Pflichtfeld (`required_field`), Feld entfernen |
  | alle außer `form` | eindeutiger Wert (`unique_fieldvalue`) |
  | `bool` | Voreinstellung Keine, Ja oder Nein (`bool_preset_true`, `bool_preset_false`) |
  | `enum` | Möglichkeiten hinzufügen, umbenennen, deaktivieren, aktivieren; nie löschen, inaktive bleiben gedimmt in der Liste |
  | `date`, `datetime` | Höchstdatum: Keines, Heute (`today`) oder ein Datum (`restriction_dateField_min_date`) |
  | `form` | „Nur ein Eintrag“ (`single_child_formvalue`); „Label des Eintrags“ (`child_formvalue_label`): Häkchen an den Feldern des Unterformulars mit Vorschau, Reihenfolge der Felder, verbunden mit ` - ` |

  Ein Subformular-Feld legt sein Unterformular sofort an; es erscheint im Baum. Entfernen deaktiviert das Feld (bei einem Subformular-Feld samt Unterformular). Regex-Sperre und -Prüfung gehören nicht dazu (`STORY-016`).
- Ziehen und Ablegen (`dnd/`, mit `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`): `BuilderDnd` ist der eine `DndContext` der Seite und umschließt Baum und Editor. Gezogen wird am Griff (`processBuilderTestIds.dragHandle(id)`, `aria-label` aus i18n) nach einer kleinen Strecke mit der Maus, oder an einem Baustein aus „Hinzufügen“ (Maus: nach einer kleinen Strecke, ein Klick ohne Ziehen fügt hinzu). Mit der Tastatur nimmt Enter das Element auf, die Pfeiltasten wählen das nächste Ziel (Links und Rechts wechseln zwischen Baum, Liste und „Hinzufügen“), Enter legt ab, Escape bricht ab. die Tasten eines Griffs erreichen den umgebenden Baumeintrag nicht (sonst würde Enter ihn auswählen).
  - Drag-Daten (`DragData`, typisiert, mit den echten IDs, keine IDs mit Präfix): `field` (Zeile der Feldliste), `form` (Hauptformular im Baum, sortierbar), `subform` (Unterformular-Knoten, nur ziehbar), `option` (aktive Möglichkeit), `newField` (Feldtyp aus „Hinzufügen“), `newForm` (der Baustein „Formular“), `removedField` und `removedForm` (Einträge aus „Entfernt“) und als reine Ziele `formTarget` (Zeile eines Formulars im Baum), `fieldList` (Fläche hinter der letzten Zeile, bei einem Formular ohne Feld die ganze Liste) und `formGap` (Linie auf Ebene der Hauptformulare im Baum, `index` = Zahl der aktiven Hauptformulare davor).
  - Umsortieren: Felder der Feldliste (auch die eines Unterformulars), Hauptformulare im Baum (samt Unterformularen; Unterformulare werden nicht sortiert, ihre Reihenfolge ist die der Felder) und aktive Möglichkeiten (inaktive haben keinen Griff, sind kein Ziel und bleiben an ihrem Platz).
  - Verschieben: Ein Feld der Liste oder ein Unterformular-Knoten, auf die Zeile eines aktiven Formulars im Baum gezogen (Haupt- oder Unterformular), geht ans Ende dieses Formulars (`moveField`); ein Unterformular-Knoten verschiebt sein Subformular-Feld samt Unterformular. Nicht möglich: in das eigene Unterformular oder eines darunter (kein Ziel, nicht hervorgehoben), in das Formular, in dem das Feld schon liegt (ohne Wirkung). Benutzte Vorlagen sind nicht eingeschränkt. Ein gleiches Label im Ziel verhindert das Speichern (Prüfung des Vorlagenmodells).
  - Feldtypen aus „Hinzufügen“ (`newField`): in die Liste gezogen kommt das Feld vor die getroffene Zeile, auf die Fläche am Listenende ans Ende, auf ein Formular im Baum ans Ende dieses Formulars (`insertField`, wie der Klick); ein neues Feld im gezeigten Formular wird gewählt (`useDropListener`).
  - Einträge aus „Entfernt“ (`removedField`, `removedForm`; Griff `removedDragHandle(id)`, `canDropRemoved` in `dragData.ts`, `applyRemovedDrop` in `applyDrop.ts`): ein Feld darf auf die Zeile jedes aktiven Formulars im Baum (auch Unterformular, nicht in das eigene Unterformular), in eine Feldliste (ans Ende) und auf ein Feld der Liste (davor): es wird aktiv und dort eingefügt (`moveField`, mit Stelle), auch ein Feld eines entfernten Hauptformulars (das Formular bleibt entfernt); im gezeigten Formular ist es danach gewählt. Ein Subformular-Feld mit der Option `single_child_formvalue` darf auf eine Linie der Hauptformulare und wird dort zum Hauptformular (`fieldToForm`, gleiche Ids); der Baum wählt das Formular. Ein entferntes Hauptformular darf auf eine Linie (es kommt dort zurück, `restoreForm` und `reorderForm`, und wird gewählt) und in eine Feldliste oder auf ein Feld eines aktiven Formulars, das nicht zu ihm gehört (es wird dort zum Subformular-Feld, `formToField`, gleiche Ids; das Formular der Liste bleibt gezeigt, `DropResult.showFormId`); auf die Zeile eines Formulars nicht. Das Ziehlabel nennt den Eintrag und, was er über einer Linie oder Liste wird.
  - Baustein „Formular“ (`newForm`): die Zone entscheidet. Im Baum ist nur eine Linie (`formGap`) Ziel: ein neues Hauptformular (`insertMainForm`) an dieser Stelle, das gewählt wird; über der Zeile eines Unterformulars gilt die Linie hinter dessen Hauptformular. Die Zeile eines Formulars im Baum nimmt den Baustein nicht an. In der Feldliste (vor die getroffene Zeile, Listenende, leeres Formular) entsteht ein Unterformular-Feld (`newField("form")`) an dieser Stelle. Das Schild (`DragOverlay`, nur für Bausteine, Test-ID `dragLabel`) zeigt „Neues Hauptformular“ über dem Baum, „Neues Unterformular“ über der Liste, bei Feldtypen deren Namen.
  - Ziele und Hervorhebung: Als Ziel gilt nur, was `canDrop` für das gezogene Element annimmt, für die Maus (unter dem Zeiger, sonst keines: Ablegen daneben bricht ab) wie für die Tastatur (nächstes erlaubtes Ziel). Das Ziel im Baum ist hervorgehoben, solange darüber gezogen wird (`data-drop-target="over"` am Baumeintrag), und blinkt nach dem Ablegen etwa 1,5 s (`dropped`); eine Ablage eines neuen Felds vor eine Zeile zeigt einen Strich über der Zeile, die Linie für ein neues Hauptformular einen farbigen Balken (`data-drop-target="over"` an `formGap`). Kein Banner (Regel core 1).
  - Das Ablegen ruft `applyDrop(template, gezogen, ziel)` auf: Es wählt nur `reorderField`, `reorderForm`, `reorderEnumOption`, `moveField`, `insertField` oder `insertMainForm` und liefert `{ template, addedFieldId?, addedToFormId?, addedFormId?, flashFormId? }`; ohne Änderung kommt dasselbe Template zurück. Die Reihenfolge bleibt beim Speichern (`numberForSave`).
- Markierungen: Nach einer abgelehnten Speicherung (`showProblems`) tragen die Zeile eines Felds mit Problem und der Baumknoten `data-problem="true"` und sind rot; ein Baumknoten, wenn das Formular selbst, sein Subformular-Feld oder eines seiner Felder ein Problem hat, dazu die Eltern (`markedForms`); die Markierung folgt den Eingaben.
- Entwurf (`useTemplateDraft()`, Provider `TemplateDraftProvider`): liefert `template`, `dirty` (der Entwurf weicht vom zuletzt geladenen oder gespeicherten Stand ab), `actions` (alle Änderungen aus `model/edit.ts` unter denselben Namen, ohne das Template-Argument; mehrere Aufrufe in einem Handler bauen aufeinander auf), `update(änderung)` (ersetzt das Template durch das Ergebnis einer Funktion auf dem aktuellen; für das Ablegen beim Ziehen), `markSaved(gesendeterStand)`, `problems`, `showProblems()` und `validate()`. Der Entwurf lebt nur in der Seite, weder im Store noch im Browser-Speicher.
- Speichern (`useTemplateSave()`):

  | Fall | Weg |
  |---|---|
  | Prüfung schlägt fehl (`validate()`: leer, Trenner, doppeltes Label) | nichts senden; die Probleme erscheinen am Feld (`showProblems()`), kurzer Warn-Banner (Ereignis) |
  | gespeichert | kurzer Erfolgs-Banner (Ereignis), `markSaved`, die Vorlagenliste des ProcessManagers lädt neu (`invalidateTemplateList()`) |
  | Backend lehnt ab | Dialog `modals.alert` mit `userMessage` und `detailedMessage`; kein Log; die Änderungen bleiben |
  | Kommunikation fehlgeschlagen | `useReportError` (Art B, geloggt und angezeigt); die Änderungen bleiben; 401/407 und Verbindungsverlust behandelt die Verbindung des Cores |

- Ungespeicherte Änderungen: `useUnsavedChanges(dirty, { scope: "query" })`; der Core fragt vor dem Wechsel von Tab, Sidebar-Eintrag, Adresse, Vorlage („Neu“, „Öffnen“) und beim Neuladen. Nur „Neu“ auf einer schon neuen Vorlage ändert die Adresse nicht; die Seite fragt dort selbst (`modals.confirm`).
- Vorlagenmodell (`model/`, reine Funktionen ohne React, Store und Backend): `formTree.ts` (Baum, Auswahl, Markierungen), `fieldInfo.ts` (Einstellungen eines Felds lesen: Option an, Voreinstellung, Label des Eintrags, Kurzinfos), `createTemplate.ts` (Erzeugen, IDs per `uuid`), `query.ts` (aktive Listen nach Position, Suchen), `edit.ts` (alle Änderungen; Entfernen setzt `active: false`; Verschieben nimmt das Unterformular mit, nicht in sich selbst), `order.ts` (`numberForSave`), `names.ts` (`buildNames`: Namen als Pfade der Labels, Unterformular `<Feld-Label>_child_form`), `validate.ts` (`validateTemplate`: leer und Trenner bei aktiven Elementen, doppelte Labels unter allen Geschwistern, entfernte eingeschlossen), `wire.ts`.
- Erweiterung der API von `process-manager`: `invalidateTemplateList()` (Action für `dispatch`) lässt dessen Vorlagenliste („Neuer Prozess“) neu laden.
- Annahme: Die Formen der Antworten und des Körpers sind aus dem Altcode abgeleitet; ein Abgleich mit dem echten Backend steht aus. Insbesondere sendet der Builder `child_form_id` nur dort, wo er sie geladen hat; ein neues Subformular-Feld trägt sie nicht (im Altcode ebenso).
- Entscheidungen und Gründe: Spec und Notizen von `STORY-017`, `TASK-093` und `TASK-094`.

## Plugins

### Aufbau eines Plugins

```
src/plugins/<id>/
  plugin.json   Manifest: nur Daten
  index.ts      Plugin-Definition und öffentliche API des Plugins
```

- Die Plugin-ID ist der Ordnername, eindeutig und in kebab-case. Unter `src/plugins/` liegen nur Plugins: Jeder Ordner mit `plugin.json` oder `index.ts` gilt als Plugin, ein unvollständiger als kaputt (`failed`). Ein leerer Ordner ist für den Build unsichtbar.
- Manifest `plugin.json`: `{ "requires": ["patient-table"] }`. `requires` ist Pflicht (Liste, darf leer sein), Einträge eindeutig und in kebab-case; `features` ist optional (Liste der Feature-IDs des Plugins, eindeutig und in kebab-case; ohne Angabe hat das Plugin keine Features); weitere Felder sind nicht erlaubt. Schema: `src/core/plugins/pluginManifest.schema.json` (Draft-07, `ajv`). Nur `src/app` liest das Manifest.
- Definition `index.ts`: genau ein benannter Export `plugin`, erstellt mit `definePlugin(...)` aus dem Core. Weitere Exporte sind die öffentliche API des Plugins für Plugins, die es in `requires` haben. Der Import hat keine Seiteneffekte; statisch importiert werden nur kleine Teile (Texte, Konstanten), Seiten und große Komponenten später per `() => import(...)`.

  ```ts
  import { definePlugin } from "../../core";
  import de from "./locales/de.json";
  import en from "./locales/en.json";
  import fr from "./locales/fr.json";

  export const plugin = definePlugin({ i18n: { de, en, fr } });
  ```

  | Feld | Pflicht | Bedeutung |
  |---|---|---|
  | `i18n` | ja | Texte je Sprache (`de`, `en`, `fr`, alle nötig); eingehängt im Namespace `<id>`, genutzt mit `useTranslation("<id>")` |
  | `contributions` | nein | Liste von Beiträgen zu Slots: Tabs der Hauptnavigation und Einträge von Sidebars; beliebig viele, siehe „Navigation (Core-API)“ |
  | `contextParameters` | nein | Namen der Query-Parameter, die das Plugin als Kontext-Parameter besitzt, z. B. `["piz"]`; siehe „URLs“. Ist das Feld angegeben und keine Liste von Namen in kebab-case, enthält es einen Namen des Cores (`lng`) oder einen Namen doppelt, ist das Plugin `failed` (`definition-invalid`). Erklärt ein anderes aktiviertes Plugin denselben Namen, sind alle beteiligten Plugins `failed` (`context-parameter-invalid`) |
  | `reducer` | nein | Reducer des Fachs des Plugins im globalen Store, in der Regel `slice.reducer` eines `createSlice`; höchstens einer, siehe „Store (Core-API)“. Ist das Feld angegeben und keine Funktion, ist das Plugin `failed` (`definition-invalid`) |
  | `api` | nein | Die eigene API des Plugins mit eigenem Cache, gebaut mit `createPluginApi` auf der Verbindung des Cores; höchstens eine, siehe „Backend-Verbindung und API (Core-API)“. Der Core trägt Cache und Middleware unter `<Plugin-ID>.api` in den Store ein. Ist das Feld angegeben und kein API-Objekt (`reducerPath` als String, `reducer` und `middleware` als Funktionen) oder ist der `reducerPath` nicht genau `<Plugin-ID>.api`, ist das Plugin `failed` (`definition-invalid`) |
  | `settingsSchema` | nein | JSON-Schema (Draft-07, `type: "object"`) der Einstellungen unter `plugins.<id>.settings` der Config (Regel plugins 3.2), mit Vorgaben (`default`). Der Core prüft die Einstellungen damit beim Laden des Plugins und füllt die Vorgaben ein; Komponenten lesen sie mit `usePluginSettings()`. Ist das Feld angegeben und kein Objekt, nicht `type: "object"` oder kein gültiges Schema, ist das Plugin `failed` (`definition-invalid`); sind die Einstellungen der Config ungültig, ist es `failed` (`settings-invalid`). Ohne Feld hat das Plugin keine Einstellungen |
- Die IDs `core` und `dev` sind reserviert: `core` ist der Besitzer des Cores, `dev` das Präfix der Entwicklungsrouten (`/dev/…`). Ein Plugin mit einer dieser IDs ist `failed` (`id-invalid`).
- Vorlage: `src/plugins/example/` (Texte in de, en, fr, ein Tab mit Seite und Kopfzeile, ein Tab mit Sidebar und einem eigenen Eintrag, ein Zähler im eigenen Fach des Stores, die Version des Backends aus der eigenen API, keine Fachlogik). `src/plugins/example-addon/` (`requires: ["example"]`) hängt einen zweiten Eintrag in diese Sidebar. Je eine Variante des Grundlayouts zeigen `layout-plain` (nur globaler Header), `layout-header` (mit Subheader), `layout-sidebar` (mit Sidebar) und `layout-header-sidebar` (mit Subheader und Sidebar).

### Navigation (Core-API)

Ein Plugin (und der Core) trägt über `contributions` Tabs bei, jeder Tab ist eine Hauptroute. Eine Hauptroute hat entweder eine eigene Seite oder eine Sidebar, in die Einträge eingehängt werden (siehe „Sidebar“).

```ts
import ViewListIcon from "@mui/icons-material/ViewList";
import { definePlugin } from "../../core";

export const plugin = definePlugin({
  i18n: { de, en, fr },
  contributions: [
    {
      slot: "core.main",
      name: "overview",
      title: "tab.overview",
      icon: ViewListIcon,
      page: () => import("./pages/OverviewPage"),
      layout: { header: true },
    },
  ],
});
```

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `slot` | ja | `"core.main"` für einen Tab, oder `<Host-ID>.<Host-Name>` für einen Eintrag der Sidebar des Tabs `<Host-Name>` von `<Host-ID>` (beides kebab-case) |
| `name` | ja | kebab-case, je Besitzer und Stelle eindeutig; Teil der URL und der Test-ID |
| `title` | ja | Übersetzungsschlüssel im Namespace des Besitzers (de, en, fr) |
| `icon` | ja | Icon-Komponente nach Wahl des Besitzers (MUI-Icon oder eigenes SVG) |
| `page` | ja, außer bei `layout.sidebar: true` | Lazy Import der Seite: `() => import("./pages/X")`; der Default-Export ist die Komponente. Sie wird erst beim Aufruf der Ansicht geladen. Ein Tab mit Sidebar hat keine `page` (der Inhalt ist der gewählte Eintrag); `sidebar: true` mit `page` ist ungültig. |
| `layout` | nein, nur bei `core.main` | Bereiche unter den Tabs, die die Hauptroute anfordert: `{ header?: boolean; sidebar?: boolean }`, jeweils standardmäßig `false`. Ein Eintrag hat kein `layout`. |

Prüfung: `checkDefinition` prüft die Beiträge zur Laufzeit (Felder, kebab-case, Form der Stelle, doppelte Namen je Stelle, `layout`, `page`). Ein Verstoß macht das Plugin `failed` mit `definition-invalid` und einer englischen Meldung, die den Beitrag nennt. Die Registry prüft zusätzlich die Einträge gegen ihre Sidebar (siehe „Sidebar“).

**Features.** Ein Beitrag kann mit `feature: "<id>"` zu einem Feature seines Plugins gehören (kebab-case, im `plugin.json` unter `features` deklariert; ein nicht deklariertes Feature macht das Plugin `failed` mit `definition-invalid`). Die Registry nimmt Beiträge inaktiver Features vor der Registrierung aus `ActivePlugin.definition.contributions`: Sie erscheinen weder als Tab noch in einer Sidebar, und ihre Adresse führt zu „nicht gefunden“. Die erste verbleibende Sidebar-Seite ist die Startseite des Tabs. Ein Tab mit Sidebar bleibt auch ohne verbleibende Einträge und zeigt den Hinweis für eine leere Sidebar. Ein Eintrag eines anderen Plugins für eine Sidebar, die zu einem inaktiven Feature gehört, entfällt; das Plugin bleibt aktiv, im Log steht eine Warnung (`activate-plugin`), in der Oberfläche nichts. Ein Eintrag für eine Stelle, die es nirgends gibt, bleibt ein Fehler (`contribution-invalid`). Features ändern sich nicht zur Laufzeit; eine geänderte Config gilt nach dem Neuladen.

Die Namen `link` und `login` hält der Core frei (die Login-Seite hat keine eigene Adresse); er darf sie nicht für eigene Ansichten verwenden (`createAppRouter` wirft sonst einen Fehler).

**URLs.** Jeder Pfadteil beginnt mit der ID dessen, der ihn beiträgt: Hauptroute `/<Besitzer-ID>/<Name>`, z. B. `/example/overview`; Eintrag einer Sidebar `/<Host-ID>/<Host-Name>/<Besitzer-ID>/<Name>`, z. B. `/example/hub/example-addon/panel`. Der Pfad bestimmt nur die Ansicht. Pfade werden nie von Hand zusammengesetzt: `viewPath(ownerId, name)` aus dem Core baut den Pfad auf eine eigene Ansicht, `viewPath(ownerId, name, { ownerId: hostId, name: hostName })` den auf einen Eintrag. Entwicklungsrouten liegen unter `/dev/<Besitzer-ID>/<Name>` (z. B. `/dev/core/dialogs`) und gibt es nur im Entwicklungsmodus.

**Query-Parameter (Architekturregel plugins 2.3).** Es gibt zwei Arten:

| Art | Beispiel | Besitzer | Beim Wechsel der Ansicht |
|---|---|---|---|
| Kontext-Parameter | `piz` | genau ein Plugin, in `contextParameters` seiner Definition erklärt | der Core nimmt ihn mit |
| Ansichts-Parameter | `formId`, Filter | die Seite, die ihn liest | fällt weg |

- Der Core kennt nur die Namen, nicht ihre Bedeutung. Er nimmt die Kontext-Parameter **aktiver** Plugins aus der aktuellen Adresse bei Tabs, Sidebar-Einträgen und Umleitungen mit (alle Werte eines Namens, in der Reihenfolge der Adresse); Ansichts-Parameter, Parameter inaktiver Plugins und `lng` fallen weg. `createAppRouter` berechnet die Namen einmal aus der Registry und reicht sie als `contextParameters` an `AppFrame` und `Sidebar` sowie an die Umleitungen (`NavigateKeepingContext`) weiter.
- Namen: kebab-case, ohne Präfix mit der Plugin-ID. Jeder Name hat genau einen Besitzer. Ein Name des Cores (heute `lng`) oder ein Name, den das Plugin doppelt erklärt, macht das Plugin `failed` (`definition-invalid`, `checkDefinition`). Erklären zwei oder mehr aktivierte Plugins denselben Namen, fallen **alle** aus (`context-parameter-invalid`, Registry): Der Fehler soll auffallen, damit der Namensraum angepasst wird. Die Meldung (englisch, im Log und in den Details des Nutzerhinweises) lautet `context parameter '<Name>' is declared by several plugins: <ids>; each name needs exactly one owner`. Gezählt werden alle aktivierten Plugins mit gültiger Definition, auch blockierte, damit sich ein Konflikt nicht hinter einem anderen Ausfall versteckt; abgeschaltete Plugins werden nicht geladen und zählen nicht.
- Links aus Plugins: `useViewLink()` aus `src/core` (braucht `PluginRegistryProvider` und Router) liefert `link(target?, context?)`. `target` ist `{ ownerId, name, host? }` (wie `viewPath`); fehlt es, gilt die aktuelle Ansicht. Der Link trägt die Kontext-Parameter der aktuellen Adresse und keine Ansichts-Parameter. `context` setzt (`{ piz: "7" }`, ersetzt alle Werte) oder entfernt (`{ piz: undefined }`) einzelne Kontext-Parameter; ein Name, den kein aktives Plugin erklärt, wirft einen Fehler (`context parameter '<Name>' is not declared by an active plugin`). Gesetzt wird ein Parameter nur von seinem Besitzer; andere Plugins nutzen dessen öffentliche API, nie `?piz=` von Hand. Die reinen Funktionen dahinter (`contextParameterNames`, `withContext` in `src/core/navigation/contextParameters.ts`) sind nicht öffentlich.

**Tabs und Startansicht.** Der Core zeichnet die Tabs einheitlich aus `title` und `icon`; der Tab der aktuellen Hauptroute ist gewählt, auch nach einem Neuladen. Reihenfolge und Startansicht kommen aus dem Abschnitt `navigation` der Plugin-Auswahl `plugins.json` (siehe `configuration`). `/` leitet zur Startansicht um (ersetzend; von der Query bleiben nur die Kontext-Parameter); gibt es keinen Tab, steht im Inhaltsbereich „Es sind keine Ansichten verfügbar.“

**Unterlayout.** Jede Hauptroute erscheint im Unterlayout des Cores. Mit `layout.header: true` ist der Platz der Kopfzeile sofort reserviert, auch solange die Seite lädt. Die Kopfzeile (Subheader) hebt sich über `action.hover` und eine Trennlinie vom Inhalt ab; die AppBar mit den Tabs ist im Dark-Mode schwarz (Theme-Override `MuiAppBar`). Die angezeigte Seite füllt die Kopfzeile mit dem Hook `usePageHeader(content)` aus `src/core`; der Inhalt gilt, solange die Seite angezeigt wird. Eine Seite setzt nur ihre eigene Kopfzeile. Ruft sie den Hook bei `header: false` auf, wird nichts angezeigt und im Entwicklungsmodus steht eine Warnung im Log.

**Sidebar.** Ein Tab mit `layout.sidebar: true` öffnet die Stelle `<Besitzer>.<Name>`, z. B. `example.hub`. Der Besitzer selbst und Plugins, die ihn in `requires` haben, hängen Einträge ein (`slot: "example.hub"`, `name`, `title`, `icon`, `page`); für einen Tab des Cores braucht ein Eintrag kein `requires`. Der Core zeichnet die Sidebar links unter der Kopfzeile, so wie in der alten Anwendung: eine Spalte von etwa einem Sechstel der Breite (mindestens 200 px) mit senkrechter Trennlinie, jeder Eintrag eine Karte mit Icon und Text. Der gewählte Eintrag ist mit `secondary.main` des Themes hervorgehoben (keine festen Farben) und trägt `aria-current="page"`; lange Texte werden mit Auslassungspunkten gekürzt und zeigen den vollen Text als Tooltip. Jeder Eintrag ist ein Link mit eigener Adresse. Sidebar und Kopfzeile bleiben, wenn der Eintrag wechselt; die Seite des gewählten Eintrags füllt die Kopfzeile über `usePageHeader`, die Schalter der Hauptroute gehören ihr.
  - **Reihenfolge:** `navigation["<Besitzer>.<Name>"]` in der Plugin-Auswahl (siehe `configuration`); ohne Angabe zuerst die eigenen Einträge des Hosts, dann fremde nach Plugin-ID, je in der Reihenfolge der Definition.
  - **Kein Eintrag gewählt** (`/example/hub`): Weiterleitung zum ersten Eintrag (ersetzend, mit den Kontext-Parametern). **Leere Sidebar:** Der Tab bleibt, im Inhaltsbereich steht „In diesem Bereich sind keine Einträge verfügbar.“, im Log eine Warnung.
  - **Toter Eintrag** (Plugin abgeschaltet, ausgefallen oder unbekannt, Eintrag fehlt): Sidebar und Kopfzeile des Hosts bleiben, nur der Inhaltsbereich zeigt den Hinweis aus der Tabelle unten, mit denselben Log-Regeln. Ist der Host selbst nicht verfügbar, gilt der Hinweis für die ganze Seite.
  - **Fehler:** Ein Eintrag für einen Host, den das Plugin nicht in `requires` hat, oder für eine Stelle, die es nicht gibt (kein Tab mit Sidebar dieses Namens beim Host), macht das ganze Plugin `failed` mit `contribution-invalid`. Fällt der Host aus oder ist er abgeschaltet, ist das Plugin mit dem Eintrag blockiert (`requires-failed`, `requires-disabled`).

**Laden und Fehler.** Während eine Seite lädt, zeigt der Inhaltsbereich eine zentrale Ladeanzeige. Jede Seite steht in einer eigenen `ErrorBoundary` mit der Herkunft ihres Besitzers: Ein fehlgeschlagener Import oder ein Render-Fehler ersetzt nur den Inhaltsbereich, App-Rahmen und Tabs bleiben bedienbar. „Erneut versuchen“ lädt die Seite tatsächlich neu (`ErrorBoundary` hat dafür `onRetry`).

**Ansichten, die es nicht gibt.** Eine Auffang-Route zeigt im App-Rahmen (Tabs bleiben) einen Hinweis mit dem Knopf „Zur Startseite“:

| Fall | Text | Log |
|---|---|---|
| kein Plugin mit dieser ID (und nicht `core`), oder der Besitzer hat keine Ansicht dieses Namens | „Diese Seite gibt es nicht.“ | `info` mit dem Pfad in `data.path` |
| Plugin abgeschaltet | „Diese Ansicht ist derzeit nicht verfügbar.“ | `info` mit dem Pfad |
| Plugin fehlgeschlagen oder blockiert | „Diese Ansicht ist derzeit nicht verfügbar.“ | nichts Neues (beim Start gemeldet) |

Texte in de, en, fr im Namespace `core` (`navigation.*`).

**Router.** `createAppRouter({ registry, navigation, devRoutes, coreContributions? })` aus `src/core` baut den Router einmal nach dem Start der Plugins aus der Registry; `AppRouter` rendert ihn. `src/app/main.tsx` ruft beides auf und übergibt dieselbe Liste `coreContributions` (`src/app/coreContributions.ts`, bisher leer) auch an die Registry (`startPlugins`), damit Einträge in eine Sidebar des Cores geprüft werden können. Alle Ansichten hängen unter einer gemeinsamen Route, dem App-Rahmen (`AppFrame`, gebaut auf dem `RootLayout`), damit ein Schutz später einmal darum gelegt werden kann. Mit `initialEntries` entsteht ein Router im Speicher (Tests). `src/app/dev/devRoutes.ts` übergibt die Entwicklungsrouten nur im Entwicklungsmodus.

**Test-IDs.** `coreTestIds.navTab(ownerId, name)` liefert `core.nav-tab.<Besitzer-ID>.<Name>`, `coreTestIds.sidebarItem(slot, ownerId, name)` liefert `core.sidebar-item.<Stelle>.<Besitzer-ID>.<Name>`, z. B. `core.sidebar-item.example.hub.example-addon.panel` (Regel 7.2). Feste IDs: `tabBar`, `pageHeader`, `content`, `loading`, `noViews`, `noEntries`, `notFound`, `unavailable`, `homeButton`, `sidebar` (alle `core.…`); `core.root-layout`, `core.app-bar` und `core.main` gehören dem `RootLayout`.

**RootLayout.** `RootLayout` aus `src/core` ist das Layout der ganzen Anwendung: ein äußerer Behälter (`core.root-layout`), darin die App-Leiste (`core.app-bar`: Logo als Knopf des App-Menüs, `tabs`, Schalter) und darunter der Inhaltsbereich (`core.main`, Beschriftung `core:layout.main`) mit `children`. Alle Eigenschaften sind optional: `tabs` steht zwischen Logo und Schaltern und kommt nur bei Anmeldung (ohne Anmeldung gibt es keine Routen), `menuEntries` sind die Einträge des App-Menüs (ohne Angabe keine, die Versionszeile steht immer da), `children` im Inhaltsbereich. Neben dem Logo steht der App-Titel als unsichtbare Überschrift (`h1`) für Screenreader. Es kennt weder Router noch Plugin-Registry noch Anmeldung und braucht nur `I18nextProvider` und `ThemeProvider` über sich; deshalb gilt es auch vor dem Login und beim gestoppten Start. Genutzt wird es vom `AppFrame` (Tabs, Abmelden und Superset im Menü, `<Outlet />`), von der `LoginPage` (Anmelden im Menü) und von `StartedView` für den gestoppten Start (leerer Inhaltsbereich, Menü je nach Anmeldestelle).

**App-Menü.** Alles aus `src/core` (`index.ts`); Entscheidungen in den Notizen von `TASK-020`.
- `AppMenu({ entries })`: Das Logo (DNA-Ball, `alt` = `core:app.title`) ist ein Knopf (`core.app-menu-button`, zugänglicher Name `core:menu.open`), der ein flaches Menü öffnet (`core.app-menu`): zuerst die `entries` in ihrer Reihenfolge (je `core.menu-item.<Besitzer>.<Name>`, Titel im Namensraum des Besitzers), dann eine Trennlinie und die nicht wählbare Versionszeile (`core.menu-version`, `core:menu.version` mit `frontend` und `backend`; fehlt ein Wert, steht `core:menu.unknown`, während der Abfrage `…`). Ein gewählter Eintrag schließt das Menü und ruft seine Aktion. Die Backend-Version wird bei jedem Öffnen über `BackendVersion.get()` geholt.
- `MenuEntry = { owner, name, title, icon?, onSelect }`: heute nur Einträge des Cores (`owner: "core"`): Anmelden/Abmelden (`useAuthMenuEntries`, siehe „Anmeldung“) und Superset (`superset`, Titel `core:menu.superset`, nur im `AppFrame` und nur mit `links.superset`; öffnet die Adresse mit `window.open(url, "_blank", "noopener,noreferrer")`). Beiträge von Plugins sind vorbereitet, aber noch nicht möglich; sie kommen mit dem ersten Plugin, das sie braucht (Migrationsregel 3.2).
- `MenuInfoProvider({ info })`, `useMenuInfo()`, `MenuInfo = { frontendVersion?, backendVersion?, links: AppLinks }`, `AppLinks = { superset? }`: Ohne Provider sind beide Versionen unbekannt und es gibt keine Links. `StartedView` setzt `frontendVersion` aus `appVersion` (`src/app/appVersion.ts`, das Feld `version` aus `package.json`) und den Rest aus `StartResult.menu`.
- `createBackendVersion({ url, fetch? })` → `BackendVersion` mit `get(): Promise<string | undefined>`: `GET <url>/version` mit Cookies (braucht keine Anmeldung), Antwort als getrimmter Text. Eine erhaltene Version bleibt bis zum Neuladen; kein 2xx, leerer Text oder keine Antwort ergeben `undefined` ohne Dialog, und der nächste Aufruf fragt erneut. Gleichzeitige Aufrufe teilen eine Anfrage.
- Texte `core:menu.open`, `menu.version`, `menu.unknown`, `menu.superset` in de, en, fr. Test-IDs: `coreTestIds.appMenuButton`, `appMenu`, `menuVersion`, `menuItem(ownerId, name)`.

**Schalter der App-Leiste.** `AppBarControls` zeigt in einer Reihe den Sprachwähler und das Farbschema-Menü; es steht rechts im `RootLayout` (hinter den Tabs), also in jedem Zustand des Starts, und braucht `I18nextProvider` und `ThemeProvider` über sich. Beide Bausteine haben keine Eigenschaften und keine Einstellung in der Config.
- `LanguageSelect`: ein Auswahlfeld mit den unterstützten Sprachen (`de`, `en`, `fr`), jede unter ihrem eigenen Namen (Deutsch, English, Français), ohne Flagge. Es zeigt die wirksame Sprache (`resolvedLanguage`; `de-DE` zählt als `de`). Eine Wahl ruft `i18n.changeLanguage`, die Oberfläche folgt sofort; die Spracherkennung merkt die Wahl im `localStorage` (Schlüssel `i18nextLng`). Trägt die Adresse den Parameter `lng`, entfernt der Wähler ihn mit `history.replaceState` (kein neuer Eintrag in der Historie, Pfad, übrige Parameter und Fragment bleiben), sonst würde der Link die Wahl beim nächsten Neuladen überstimmen. Zugänglicher Name: `core:appBar.language`.
- `ColorSchemeMenu`: ein Knopf mit Menü und drei Einträgen: Hell, Dunkel, System (`core:appBar.colorScheme.*`). Das Symbol im Knopf zeigt die Wahl (Sonne, Mond, halb hell halb dunkel für System), der Eintrag der Wahl trägt `aria-checked` und einen Haken. Die Wahl setzt `useColorScheme().setMode`; MUI speichert sie im `localStorage` (Schlüssel `mui-mode`) und folgt bei `system`, dem Startwert, der Einstellung des Betriebssystems auch während der Laufzeit.
- `<html lang>` hält `src/app/documentLanguage.ts` (`syncDocumentLanguage(i18n, doc?)`) auf der wirksamen Sprache: sofort und nach jedem `languageChanged`; die Funktion gibt zurück, wie man das Nachführen beendet.
- Test-IDs: `coreTestIds.languageSelect` (`core.language-select`, das Auswahlfeld), `languageOption(language)` (`core.language-option.<Sprache>`), `colorSchemeButton` (`core.color-scheme-button`), `colorSchemeOption(mode)` (`core.color-scheme-option.<light|dark|system>`) und `colorSchemeIcon(mode)` (`core.color-scheme-icon.<…>`, das Symbol im Knopf).
- Entscheidungen und Gründe: Notizen von `TASK-019`.

### Store (Core-API)

- Zweck: Der Core baut einmal je Start den globalen Store aus den Fächern der aktiven Plugins. Jedes Fach liegt unter der ID seines Besitzers (`state["<plugin-id>"]`, Architekturregel 5.1); der Name, den ein Plugin seinem Slice gibt, ist dafür ohne Bedeutung. Dazu kommt, wenn das Plugin eine eigene API hat, deren Cache unter `<Plugin-ID>.api`. Der Core hat vorerst kein eigenes Fach mit Zustand; der Anmeldezustand liegt außerhalb des Stores.
- Aufruf: alles aus `src/core` (`index.ts`). Gebaut wird mit Redux Toolkit (`configureStore`) und den Standard-Middlewares; die Prüfungen auf Serialisierbarkeit und Unveränderlichkeit sowie die Redux DevTools gibt es nur im Entwicklungsmodus.

  | Funktion / Typ | Bedeutung |
  |---|---|
  | `createAppStore({ registry, connection, coreSlices?, coreApis? })` | Baut den Store: je aktivem Plugin mit `reducer` ein Fach unter seiner ID und je aktivem Plugin mit `api` Cache und Middleware der API unter `<Plugin-ID>.api`. Plugins ohne `reducer` bzw. `api` sowie abgeschaltete, blockierte und ausgefallene Plugins haben nichts davon. `connection` ist Pflicht und reist als Zusatzargument der Thunk-Middleware (`StoreExtra`) zu den APIs. `coreSlices` (`Record<string, Reducer>`, heute leer) sind Fächer des Cores unter dem gegebenen Namen, `coreApis` (Liste von `PluginApi`, heute leer) APIs des Cores unter ihrem eigenen `reducerPath` (`core.api`); ein Name oder Schlüssel, der schon vergeben ist (auch eine Plugin-ID), wirft einen Fehler. Wirft auch ein Reducer beim Anlegen des Anfangszustands, wirft `createAppStore` mit dessen Fehler |
  | `AppState`, `AppStore` | Gesamtzustand als `Record<string, unknown>` (der Core kennt die Plugins nicht) und der zugehörige Store; `dispatch` nimmt auch Thunks an (die Anfragen der APIs sind welche) |
  | `StoreProvider store={…}` | Stellt den Store den Komponenten darunter bereit (`Provider` von `react-redux`) |
  | `useAppSelector(selector)`, `useAppDispatch()` | Typisierte Hooks für den Gesamtzustand |

- Aufbau im Start: `startApp` baut die Verbindung zum Backend und den Store genau einmal, direkt nach dem Start der Plugins und erst nach der Anmeldung, und liefert den Store im Ergebnis `app` als `store`; `src/app/main.tsx` stellt ihn mit `StoreProvider` zwischen `PluginRegistryProvider` und Router bereit. Seine Form ändert sich danach nicht mehr: Es wird zur Laufzeit nichts abgeschaltet und nichts nachträglich eingehängt. Ein Reducer, der beim Anfangszustand wirft, lässt `startApp` scheitern; der Fehler läuft über den Weg für unbehandelte Fehler.
- Ein Plugin gibt sein Fach so weiter: Es schreibt Selektoren, die vom Gesamtzustand ausgehen (`state["<eigene-id>"]`), und seine Aktionen, und nutzt sie mit den Hooks. Andere Plugins lesen oder ändern ein fremdes Fach nur über Selektoren, Hooks und Aktionen, die der Besitzer aus seiner `index.ts` exportiert, und nur, wenn sie den Besitzer in `requires` haben (Regeln 5.1 und 5.3; die ESLint-Regel `architecture/boundaries` erzwingt es). Das Beispiel-Plugin zeigt es mit `selectExampleCount` und `exampleCountUp` (`src/plugins/example/state/`); seine Test-IDs `example.counter-value` und `example.counter-button` liegen in `exampleTestIds`.
- Nicht im Store: Zustand über ein Neuladen hinweg (es wird nichts im Browser gespeichert) und die gemeinsame Backend-Verbindung selbst (sie reist nur als Zusatzargument der Thunk-Middleware). Die Caches der APIs liegen im Store, je Besitzer unter `<ID>.api`.
- Entscheidungen und Gründe: Notizen von `TASK-036` (Blöcke 1 und 2) und `TASK-037`.

### Backend-Verbindung und API (Core-API)

- Zweck: Der Core stellt eine gemeinsame Verbindung zum Backend bereit (Adresse `api.url` aus `config.json`, Cookies, Erkennen von Anmeldeproblemen und Ausfällen). Jeder Besitzer (Core oder Plugin) baut darauf seine eigene API mit eigenem Cache (RTK Query, Teil von `@reduxjs/toolkit`); der Core trägt den Cache und die Middleware jedes aktiven Plugins unter dessen ID in den einen Store ein (Architekturregeln 3.1 und 5.1). Endpunkte gehören dem Besitzer, der sie braucht; gleichnamige Endpunkte verschiedener Plugins stören sich nicht.
- Aufruf: alles aus `src/core` (`index.ts`). `src/app/startApp.ts` erzeugt die Verbindung einmal nach dem Start der Plugins und gibt sie `createAppStore`. Die Verbindung liegt außerhalb des Stores und kommt zur Laufzeit als Zusatzargument (`extraArgument`) der Thunk-Middleware zu den APIs; es gibt weder eine globale Variable noch eine Anmeldung beim Import (Regel plugins 1.2).

  | Funktion / Typ | Bedeutung |
  |---|---|
  | `createConnection({ url, onFailure, fetch? })` | Erzeugt die Verbindung. `url` ist `api.url`, `fetch` ersetzt das globale `fetch` (Tests; er bekommt ein `Request`, nicht Adresse und Optionen wie bei `createAuth`). `onFailure(kind)` bekommt jede gescheiterte Anfrage genau einmal (siehe Tabelle unten) |
  | `Connection.baseQuery` | Die Basisabfrage von RTK Query (`fetchBaseQuery`): Adresse `<url>/<Endpunkt>`, jede Anfrage mit `credentials: "include"`. Der Fehler einer Anfrage trägt bei den beiden Fehlschlägen unten zusätzlich `kind` (`ConnectionError`) |
  | `createPluginApi(ownerId, endpoints, options?)` | Baut mit `createApi` von RTK Query die API eines Besitzers: `reducerPath` ist immer `<ownerId>.api`, die Basisabfrage liest bei jeder Anfrage die Verbindung aus dem Store. `endpoints` ist die Funktion `(build) => ({ … })` von RTK Query, die Namen wählt der Besitzer frei (`getVersion` → `useGetVersionQuery`); `options.tagTypes` sind die Tags der eigenen API. Meldet nichts an, hat keine Seiteneffekte. Fehlt dem Store die Verbindung, endet die Anfrage mit einem Fehler, der sie nennt |
  | `PluginApi`, `StoreExtra` | Was der Core von einer API braucht (`reducerPath`, `reducer`, `middleware`) bzw. das Zusatzargument der Thunk-Middleware (`{ connection }`) |
  | `ConnectionFetch`, `ConnectionError`, `CreateConnectionOptions`, `Connection` | Typen dazu |

- Einordnung der Antworten (gleiche Einteilung wie bei der Log-Ausgabe, `BackendFailureKind`; die Statuscodes wie in `src_old`):

  | Ergebnis | `kind` am Fehler | `onFailure` |
  |---|---|---|
  | Status 401 oder 407 | `unauthorized` | ja |
  | Status ab 500, keine Antwort (Netzwerkfehler), Zeitüberschreitung | `unreachable` | ja |
  | Antwort ohne JSON (z. B. Seite eines Gateways): zählt nach ihrem Status wie oben | wie oben | wie oben |
  | anderer Status (400, 404 …), nicht lesbare Antwort bei 2xx | keiner | nein, der Aufrufer behandelt den Fehler selbst |
  | Anfrage vom Aufrufer abgebrochen | keiner | nein |

  Die Einordnung steht an einer Stelle, `failureKindOfStatus` (siehe „Verbindungsverlust“); `createConnection`, die Log-Ausgabe und `Auth.check()` nutzen sie. `startApp` meldet beide Arten an `ConnectionMonitor.report`: `unauthorized` geht an `auth.unauthorized()` (Login-Seite statt App-Rahmen), `unreachable` startet den Verbindungstest.
- Die API eines Plugins: Das Plugin baut sie mit `createPluginApi` und nennt sie im Feld `api` seiner Definition. `checkDefinition` prüft sie (siehe „Aufbau eines Plugins“). Ein abgeschaltetes, blockiertes oder ausgefallenes Plugin hat weder Cache noch Middleware, sein Code wird nicht geladen (Regel plugins 1.5).

  ```ts
  // src/plugins/example/api.ts
  import { createPluginApi } from "../../core";

  export const exampleApi = createPluginApi("example", (build) => ({
    getVersion: build.query<string, void>({
      query: () => ({ url: "version", responseHandler: "text" }),
    }),
  }));
  export const { useGetVersionQuery } = exampleApi;
  ```

  Im Plugin: `api: exampleApi` in `definePlugin(...)`; die Seite nutzt `useGetVersionQuery()`.
- Zugriff anderer Plugins: nur über die öffentliche API des Besitzers (`index.ts`) und nur, wenn sie ihn in `requires` haben (Regeln 5.1 und 5.3). Was der Besitzer von seiner API freigibt (Hooks, Selektoren, Aktionen zum Ungültigmachen), entscheidet er; gemeinsam genutzte Endpunkte liegen in einem gemeinsamen Plugin, das beide in `requires` haben. Der Cache lebt so lange wie die geladene Seite; Anmelden und Abmelden laden die Seite neu, ein eigenes Leeren gibt es nicht.
- Beispiel-Plugin: `example` ruft den Endpunkt `version` des Backends (`GET <api.url>/version`, ohne Token, Antwort als Text) und zeigt die Version auf der Seite `overview`: während des Ladens „Wird geladen …“, bei einem Fehler „Die Version konnte nicht geladen werden.“ (de, en, fr). Test-ID `example.backend-version` (`exampleTestIds.backendVersion`).
- Test: `StartAppOptions.connection.fetch` ersetzt das `fetch` der Verbindung; Hilfen für Tests sind `fakeFetch` und `fakeConnection` in `tests/helpers/fakeBackend.ts`.
- Entscheidungen und Gründe: Notizen von `TASK-036` (Block 3) und `TASK-038`.

### Verbindungsverlust (Core-API)

- Zweck: Eine zentrale Stelle im Core reagiert, wenn das Backend nicht antwortet. Sie sammelt die Fehlschläge der gemeinsamen Verbindung und der Log-Ausgabe, prüft über den Login-Check, ob das Backend wirklich nicht antwortet, warnt mit einem Banner, erholt sich von selbst und meldet bei dauerhaftem Verlust lokal ab. Anfragen werden nicht wiederholt (ein wiederholtes POST könnte Einträge doppelt anlegen); wiederholt wird nur der Verbindungstest. Die Log-Ausgabe behält ihre eigenen Versuche.
- Aufruf: alles aus `src/core` (`index.ts`). `src/app/startApp.ts` erzeugt die Stelle einmal nach der Anmeldestelle.

  | Funktion / Typ | Bedeutung |
  |---|---|
  | `failureKindOfStatus(status \| "no-response")` | Die eine Stelle, die einen Antwortstatus einordnet: 401 und 407 → `unauthorized`; keine Antwort, Zeitüberschreitung, ab 500 → `unreachable`; alles andere → `undefined` (Sache des Aufrufers). `Auth.check()`, `BackendSink` und `createConnection` nutzen sie. `BackendFailureKind` (`"unauthorized" \| "unreachable"`) kommt von hier |
  | `createConnectionMonitor({ auth, banners, settings?, now?, schedule? })` | Erzeugt die Stelle. `auth` braucht nur `check` und `unauthorized`; `settings` sind die `api.connection`-Werte (fehlende bekommen den Standard); `now` und `schedule` ersetzen Uhr und Zeitgeber (Tests) |
  | `ConnectionMonitor.report(kind)` | Im Betrieb: `unauthorized` geht an `auth.unauthorized()`; `unreachable` startet den Verbindungstest, falls keiner läuft oder wartet |
  | `ConnectionMonitor.waitForBackend()` | Beim Start: ruft den Login-Check, bis das Backend antwortet (200, 401 oder 407), und kehrt dann zurück; der Zustand der Anmeldestelle ist gesetzt. Hört nie auf |
  | `ConnectionSettings` | `{ failuresBeforeWarning, retryIntervalSeconds, logoutAfterSeconds }`, siehe `configuration`, Abschnitt `api.connection` |

- Verbindungstest im Betrieb: `auth.check({ timeoutMs: retryIntervalSeconds * 1000 })`, sofort nach dem ersten gemeldeten `unreachable`, danach `retryIntervalSeconds` nach dem Ende des letzten Tests, nie zwei gleichzeitig. Weitere Meldungen während eines laufenden oder wartenden Tests zählen nicht einzeln.

  | Ergebnis des Tests | Folge |
  |---|---|
  | 200 (`authenticated`) | Backend erreichbar: Warnung weg, Zähler und Uhr zurückgesetzt, keine weiteren Tests |
  | 401 oder 407 (`unauthenticated`) | Der Check wechselt die Anmeldestelle zur Login-Seite (`startApp` räumt dabei die Banner ab); die Prüfung endet |
  | `AuthCheckError` (`unreachable`, `unexpected`, also auch keine Antwort in der Zeit, 404 oder 502) | gescheiterter Test: Zähler `attempts` steigt |

- Warnung: Ab `failuresBeforeWarning` gescheiterten Tests in Folge zeigt ein Banner (Warnung, ohne X, ohne Button) den Titel `core:connection.title` und den Text mit der Zahl `attempts` und der Zeit bis zur Abmeldung (`count`, aus `logoutAfterSeconds`: ab 120 s in Minuten, `core:connection.messageMinutes`, sonst in Sekunden, `core:connection.messageSeconds`; Mehrzahl `_one`/`_other`). Die Zahl steigt mit jedem gescheiterten Test im selben Banner (`update`); klappt ein Test, schließt es. Texte in de, en, fr.
- Abmeldung: Gelingt der Test `logoutAfterSeconds` lang nicht, gezählt ab dem Beginn des ersten gescheiterten Tests, schließt die Stelle die Warnung, ruft `auth.unauthorized()` (lokale Abmeldung, kein Backend nötig; `startApp` räumt alle Banner ab) und zeigt danach auf der Login-Seite das Info-Banner `core:connection.loggedOut` (mit X). Zeitsprung: Beginnt ein Test mehr als das Doppelte des Abstands nach seinem geplanten Zeitpunkt (z. B. nach dem Ruhezustand), beginnt die Abmeldeuhr neu; der Zähler bleibt.
- Startfall: `startApp` ruft `waitForBackend()` statt einmal `check()`. Scheitert der Check (`AuthCheckError`: keine Antwort, Zeitüberschreitung, jeder andere Status als 200, 401, 407), zeigt die App das Layout (`main.tsx` rendert vor `startApp`) mit einem Warn-Banner (`core:connection.startMessage`, ohne Satz zur Abmeldung, Zahl der gescheiterten Versuche ab `failuresBeforeWarning`), wiederholt den Check im Abstand `retryIntervalSeconds` und startet von selbst, sobald das Backend antwortet. Kein Dialog, keine Abmeldeuhr, kein Ende. Eine fehlende oder ungültige `config.json` bleibt beim Dialog „falsch konfiguriert“.
- Als Test-Endpunkt dient vorläufig `/isAuthenticated` (200 oder 401, liest nur das Token); ein leichterer Endpunkt (`STORY-010`) ist nicht nötig.
- Test: Vitest mit Fake-Timern und Fake-Auth (`tests/implementation/unit/core/backend/`), `startApp` mit `laterChecks` im Fake-Backend (`tests/implementation/integration/app/startApp.test.tsx`).
- Entscheidungen und Gründe: Notizen von `TASK-040` (2026-10-09 bis 2026-10-16), `TASK-042` und `TASK-043`.

### Registry (Core-API)

- Aufruf: alles aus `src/core` (`index.ts`). `createPluginRegistry({ config, catalogue, i18n, logger })` (`config` ist die `PluginSelection`) wird genau einmal je Start aufgerufen, in `src/app` über `startPlugins()`. Sie wirft `ConfigError` (`config-unknown-plugin`), bevor sie Plugin-Code lädt; `startPlugins` meldet ihn wie `loadAppConfig` (Hinweis „falsch konfiguriert“, `action: "activate-plugins"`) und gibt `undefined` zurück.
- `PluginCatalogue`: `Record<id, { manifest: unknown; load?: () => Promise<unknown> }>`; `manifest` ist `undefined`, wenn `plugin.json` fehlt, `load` fehlt, wenn `index.ts` fehlt. `src/app/plugins/catalogue.ts` baut ihn aus zwei `import.meta.glob`-Aufrufen.
- `PluginRegistry`, nach dem Erzeugen unveränderlich:
  - `active()`: aktive Plugins als `{ id, definition, features, settings }` in topologischer Reihenfolge der `requires`.
  - `statuses()`: Status aller Plugins, nach ID sortiert.
  - `features(pluginId)`: die aktiven Features des Plugins als `ReadonlySet`; leer für ein Plugin, das nicht aktiv ist oder nicht existiert.
  - `featureFindings()`: `{ unknown, notEntered }`, je eine nach Plugin und Feature sortierte Liste von `{ plugin, feature }`. `unknown`: Einträge unter `plugins.<id>.features`, die das Manifest nicht deklariert (gelten als `false`); `notEntered`: deklarierte Features ohne Eintrag (aus). Befunde gibt es nur für Plugins, die am Ende aktiv sind. Die Registry meldet sie nicht selbst; das tut `reportFeatureFindings` (nächster Punkt).
- `reportFeatureFindings(findings, { logger, banners })` aus `src/core`; `startApp` ruft es einmal nach dem Start der Plugins mit `registry.featureFindings()` auf. Ohne Befund passiert nichts. **Unbekannte Einträge** (Tippfehler unter `plugins.<id>.features`): je Plugin ein Log-Eintrag `warn` (Aktion `resolve-features`, Daten `{ plugin, unknown }`) und ein gemeinsamer Banner (Zustand, `warning`, wegklickbar, ohne Auto-Ausblenden) mit dem Text „Diese Einträge wurden nicht erkannt: `<plugin>: <name>, …`; …“ in de, en und fr (`plugins.featuresUnknown`). Der Banner endet mit dem Neuladen, dem Abmelden (`banners.clear()`) oder wenn der Nutzer ihn schließt. **Deklarierte, nicht eingetragene Features:** je Plugin nur ein Log-Eintrag `warn` (Daten `{ plugin, notEntered }`), kein Banner. Beide Arten sind `warn`, weil das Backend die Einträge ab diesem Level annimmt; wer `logging.outputs.backend.level` auf `error` hebt, erhält sie nicht.
- Aktive Features entscheidet allein `resolveFeatures` (`src/core/plugins/resolveFeatures.ts`, Regel plugins 3.3): Ein deklariertes Feature ist aktiv, wenn sein Eintrag `true` ist; alles andere ist aus. Die Funktion wirft nie. Nur sie kennt das Config-Format der Features.
  - `declaredFeatures(pluginId)`: die im Manifest deklarierten Features eines aktiven Plugins, ob an oder aus; leer für ein Plugin, das nicht aktiv ist oder nicht existiert.
- React: `PluginRegistryProvider registry={…}` und `usePluginRegistry()` (wirft außerhalb des Providers). `PluginErrorNotice` steht im `AppFrame`.
- `useFeature(feature)` aus `src/core` (Regel plugins 1.6): liefert `true`, wenn das Feature des **eigenen** Plugins aktiv ist, sonst `false`. Das eigene Plugin kommt aus dem `PluginIdContext`, den `PageHost` für jede Seite eines Plugins setzt (nicht für Seiten des Cores); `usePageHeader` trägt es in den Inhalt der Kopfzeile mit, der außerhalb der Seite gerendert wird. Der Aufrufer nennt nur den Namen: `useFeature("table")`; Features anderer Plugins sind nicht abfragbar (andere Plugins erweitern die Oberfläche über Slots). Ein Feature, das das Manifest nicht deklariert, liefert `false` und eine Warnung im Log (Aktion `use-feature`, je Feature einmal), damit ein Tippfehler im Komponentencode auffällt. Der Hook wirft außerhalb eines Plugin-Bereichs und außerhalb des `PluginRegistryProvider`. Er liest nur die unveränderliche Registry, es gibt keinen Store und keine Neuberechnung.
- `usePluginSettings<T>()` aus `src/core` (Regel plugins 3.2): liefert die geprüften Einstellungen des **eigenen** Plugins als unveränderliches Objekt, Vorgaben des Schemas eingefüllt; leer für ein Plugin ohne `settingsSchema`. Das eigene Plugin kommt wie bei `useFeature` aus dem `PluginIdContext`; `T` ist die Form, die das Schema beschreibt (der Core prüft sie nicht gegen `T`). Der Hook wirft außerhalb eines Plugin-Bereichs, außerhalb des `PluginRegistryProvider` und für ein Plugin, das nicht aktiv ist. Er liest nur die unveränderliche Registry. Die Prüfung selbst macht `resolveSettings` (`src/core/plugins/resolveSettings.ts`): sie arbeitet auf einer Kopie, die Config bleibt unverändert, und sammelt alle Verstöße (`<Pfad>: <Meldung>`, durch „; “ getrennt).
- `PluginStatus`:

  | Feld | Bedeutung |
  |---|---|
  | `id` | Plugin-ID |
  | `status` | `active`, `disabled` (in der Config nicht eingeschaltet), `blocked` (ein benötigtes Plugin fehlt), `failed` (das Plugin selbst ist kaputt) |
  | `code` | bei `blocked` und `failed`, siehe unten |
  | `message` | englischer Text für Log und Diagnose |
  | `cause` | bei `blocked`: Kette der benötigten Plugins bis zur Ursache, z. B. `["b", "c"]` |
  | `error` | bei `import-failed`: der Originalfehler |
  | `logEntry` | bei `failed` und `requires-failed`: der Log-Eintrag der Meldung (Fehler-ID, Sitzungs-ID) |

- Codes, in der Reihenfolge der Prüfung:

  | Code | Status | Ursache | Log | Nutzerhinweis |
  |---|---|---|---|---|
  | `id-invalid` | `failed` | Ordnername nicht kebab-case oder reserviert (`core`, `dev`) | `error` | ja |
  | `manifest-invalid` | `failed` | `plugin.json` fehlt oder verletzt das Schema | `error` | ja |
  | `definition-missing` | `failed` | `index.ts` fehlt | `error` | ja |
  | `requires-unknown` | `failed` | `requires` nennt ein Plugin, das es nicht gibt | `error` | ja |
  | `requires-cycle` | `failed` | das Plugin liegt in einem Zyklus der `requires` | `error` | ja |
  | `import-failed` | `failed` | Import von `index.ts` schlägt fehl | `error` | ja |
  | `definition-invalid` | `failed` | Export `plugin` fehlt oder ist ungültig, auch ein ungültiges `settingsSchema`, ein ungültiger Beitrag in `contributions`, ein `reducer`, der keine Funktion ist, oder eine `api`, die kein API-Objekt ist oder deren `reducerPath` nicht `<Plugin-ID>.api` lautet | `error` | ja |
  | `contribution-invalid` | `failed` | ein Eintrag hängt in eine Sidebar, die es nicht gibt, oder deren Host das Plugin nicht in `requires` hat | `error` | ja |
  | `context-parameter-invalid` | `failed` | ein anderes aktiviertes Plugin erklärt denselben Kontext-Parameter; es fallen alle beteiligten Plugins aus, die Meldung nennt den Namen und alle (siehe „URLs“) | `error` | ja |
  | `settings-invalid` | `failed` | `plugins.<id>.settings` verletzt das `settingsSchema` der Definition; die Meldung nennt alle Verstöße | `error` | ja |
  | `requires-failed` | `blocked` | ein benötigtes Plugin ist (direkt oder indirekt) ausgefallen; gilt vor `requires-disabled` | `warn` | als „betroffen“ beim ausgefallenen Plugin |
  | `requires-disabled` | `blocked` | ein benötigtes Plugin ist abgeschaltet | `debug` | nein |

  Die Prüfungen bis `requires-cycle` gelten auch für abgeschaltete Plugins. `active` und `disabled` werden auf `debug` geloggt. Alle Einträge haben die Herkunft `core`, `action: "activate-plugin"` und `data: { plugin, status, code, cause }`; ans Backend gehen sie über die Logging-Ausgaben.
- Nutzerhinweis (`PluginErrorNotice`): ein Hinweis-Dialog für alle `failed`-Plugins, einmal nach dem Start: „Einige Funktionen sind nicht verfügbar …“ mit je einer Zeile `<id> (betroffen: <ids>)`; in den Details je Plugin Code und Grund sowie die Fehler-ID, dazu einmal die Sitzungs-ID (Texte `core:plugins.*`, de, en, fr). Keine eigene Test-ID; Tests nutzen die Test-IDs des Dialogs.
