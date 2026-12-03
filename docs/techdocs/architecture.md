# Architektur

<!-- Nur der aktuelle Stand. Historie gehört in die Tagesberichte, Begründungen
in die Backlog-Notizen. -->

## Überblick

Die UI besteht aus einem schlanken Core und Plugins, die zur Laufzeit an- und
abgeschaltet werden. Aktuell gibt es die App-Shell (Einstiegspunkt,
Übersetzungen, Theme, App-Rahmen, Logging, Dialoge, Banner, Config, Anmeldung), die
Plugin-Registry mit einem Beispiel-Plugin und die Hauptnavigation: Plugins
tragen Tabs mit Seiten oder mit einer Sidebar bei, in die andere Plugins
Einträge hängen; jede Ansicht hat eine eigene URL. Alles steht in einem
gemeinsamen Layout (`RootLayout`: App-Leiste mit Logo als Knopf des App-Menüs und Schaltern, darunter der Inhalt); ohne Anmeldung zeigt es nur
eine Login-Seite, ohne Tabs. Der globale Store hat ein Fach je Plugin mit eigenem
Zustand. Der Core stellt eine gemeinsame Verbindung zum Backend bereit, auf der
jedes Plugin seine eigene API mit eigenem Cache baut (`example` zeigt die
Backend-Version). Die verbindlichen Regeln stehen in
`docs/development/architecture.md`.

## Komponenten

| Komponente | Verantwortung | Ort |
|---|---|---|
| Einstieg (Composition Root) | initialisiert den Core, rendert das Layout schon vor `startApp` und danach das Ergebnis über `StartedView` | `src/app/main.tsx` |
| Startansicht (App) | `StartedView` zeigt das Ergebnis von `startApp` in jedem Zustand im `RootLayout`: bei `app` den Router (mit `AppFrame`), bei `login` die Login-Seite, bei `stopped` oder noch ohne Ergebnis (`startApp` läuft) einen leeren Inhaltsbereich; legt die Menü-Infos (`MenuInfoProvider`: Version dieses Builds aus `appVersion`, Backend-Version und Links aus dem Start) um alle Zustände | `src/app/StartedView.tsx`, `src/app/appVersion.ts` |
| Seitensprache (App) | hält `lang` des Dokuments auf der Sprache der Oberfläche, beim Start und nach jedem Wechsel (`syncDocumentLanguage`); der feste Wert in `index.html` gilt nur bis dahin | `src/app/documentLanguage.ts` |
| Startablauf (App) | feste Reihenfolge beim Start: App-Config, Anmeldung prüfen (wartet auf das Backend, siehe „Core – Verbindungsverlust“), nur für Angemeldete Plugin-Auswahl, Plugins, Verbindung zum Backend und Store, Router; gibt `banners.maxVisible` an die Banner-Liste, verdrahtet Verbindung und Log-Ausgabe mit der zentralen Stelle und räumt die Banner bei der Abmeldung ab; erzeugt nach der App-Config die Abfrage der Backend-Version und liest die Links (`links`); meldet `login`, `app` (mit Registry, Store und Router) oder `stopped`, jeweils mit den Menü-Infos, sobald die App-Config geladen ist | `src/app/startApp.ts` |
| Dialog-Demo (nur Entwicklung) | Seite `/dev/core/dialogs` mit Buttons für Hinweise, Rückfragen, Warteschlange und `reportError`; nutzt nur die öffentliche API des Core, wird dem Router nur im Dev-Modus übergeben (`devRoutes.ts`) und per dynamischem Import geladen, der Produktions-Build enthält sie nicht | `src/app/dev/` |
| Core – öffentliche API | einziger Importpunkt für andere Schichten | `src/core/index.ts` |
| Core – i18n | eigene i18next-Instanz, Namensraum `core` und der Namensraum `shared` für die Texte von `src/shared`, Sprachen de/en/fr, Fallback de; Sprachnamen für den Wähler (`languageNames`, jede Sprache unter ihrem eigenen Namen) und die Funktion, die den Parameter `lng` aus einer Adresse entfernt (`withoutLanguageParameter`) | `src/core/i18n/` |
| Core – Theme | MUI-Theme mit hellem und dunklem Farbschema (folgt der Systemeinstellung, solange niemand in der App-Leiste etwas anderes wählt) in den UKF-Farben der alten Anwendung (Primär Blau, Sekundär Rot, Fehler, Erfolg); Komponenten holen Farben nur aus dem Theme, keine festen Werte | `src/core/theme/theme.ts` |
| Core – Navigation | baut den Router aus der Registry, den Beiträgen des Cores und den Entwicklungsrouten (`createAppRouter`, react-router); das gemeinsame Layout (`RootLayout`: AppBar mit dem Logo als Knopf des App-Menüs (`AppLogo`), optionalen Tabs und den Schaltern für Sprache und Farbschema, darunter der Inhaltsbereich; die Banner (`BannerHost`) schweben unten über ihm und verschieben nichts; es kennt weder Router noch Registry noch Anmeldung und gilt deshalb in jedem Zustand des Starts); App-Rahmen (`AppFrame`: `RootLayout` mit den Tabs (scrollbar, wenn die Breite nicht reicht) und den Menü-Einträgen Abmelden und Superset, Router-Inhalt, `PluginErrorNotice`) als gemeinsame Route aller Ansichten, umschlossen vom `AuthGuard`; Unterlayout mit Kopfzeile und Sidebar (`SubLayout`, `Sidebar`, Hook `usePageHeader`); Tabs mit Sidebar sind Host-Routen mit je einer Kind-Route pro Eintrag (`SidebarHost`); `PageHost` lädt jede Seite per Lazy Import in einer eigenen `ErrorBoundary`; die Schalter der App-Leiste (`AppBarControls`: `LanguageSelect` und `ColorSchemeMenu`) stehen rechts im `RootLayout`, also in jedem Zustand; Reihenfolge der Tabs und Einträge, Startansicht und Hinweise für Ansichten, die es nicht gibt. Die Registry prüft die Einträge gegen ihre Sidebar (`checkSlots`). | `src/core/navigation/` |
| Core – App-Menü | Menü hinter dem Logo (`AppMenu`): die Einträge, die es bekommt (`MenuEntry`: Besitzer, Name, Titel, Aktion; heute nur Einträge des Cores, Plugin-Beiträge folgen mit dem ersten Plugin, das sie braucht), darunter die Versionszeile; `MenuInfoProvider`/`useMenuInfo` für Versionen und Links; `createBackendVersion` fragt `/version` ohne Anmeldung und merkt sich das Ergebnis. Kein Store-Zustand | `src/core/menu/` |
| Core – Plugin-Registry | entscheidet aus Config und Manifesten, welche Plugins aktiv sind, lädt nur diese, prüft ihre Definition, hängt ihre Texte im Namespace `<id>` ein und liefert den Status jedes Plugins sowie die aktiven Features je Plugin mit Befunden zu unbekannten und nicht eingetragenen Einträgen; Beiträge inaktiver Features nimmt sie vor der Registrierung heraus, so dass Router und Sidebars sie nie sehen; Komponenten fragen ihr eigenes Plugin über `useFeature`; `PluginRegistryProvider`/`usePluginRegistry` für React; `PluginErrorNotice` zeigt Ausfälle einmal nach dem Start in einem Hinweis | `src/core/plugins/` |
| Core – Store | `createAppStore` baut aus den aktiven Plugins den globalen Store (Redux Toolkit): je Plugin mit `reducer` ein Fach unter seiner ID, je Plugin mit `api` deren Cache und Middleware unter `<ID>.api`, dazu Fächer und APIs des Cores (heute keine); gibt die Verbindung zum Backend als Zusatzargument der Thunk-Middleware mit; richtet `setupListeners` von RTK Query ein, sodass Abfragen mit `refetchOnFocus` beim Zurückkehren in den Tab neu laden; `StoreProvider`, `useAppSelector` und `useAppDispatch` für React; kennt die Plugins nur über die Registry | `src/core/store/` |
| Core – Backend-Verbindung | eine gemeinsame Verbindung zum Backend (`createConnection`: Adresse `api.url`, Cookies, Einordnung von 401/407 und Ausfällen, Meldung an `onFailure`; jede UUID einer erfolgreichen Antwort wird klein geschrieben, weil das Backend sie je Endpunkt verschieden schreibt) außerhalb des Stores; `createPluginApi` baut darauf die eigene API eines Besitzers mit eigenem Cache (RTK Query, Schlüssel `<ID>.api`); meldet selbst nichts an, die Plugin-Definition nennt die API | `src/core/api/` |
| Core – Verbindungsverlust | eine zentrale Stelle (`createConnectionMonitor`), die Fehlschläge der Backend-Verbindung und der Log-Ausgabe sammelt, bei `unreachable` den Login-Check wiederholt aufruft (nie parallel), mit einem Banner warnt, sich von selbst erholt und nach `logoutAfterSeconds` lokal abmeldet; beim Start wartet `waitForBackend()` ohne Ende auf das Backend. `failureKindOfStatus` ist die eine Stelle, die einen Antwortstatus einordnet (`unauthorized` oder `unreachable`). Kein Store-Zustand; Einstellungen unter `api.connection` | `src/core/backend/` |
| Plugin-Katalog (App) | findet die Plugins per Ordner-Scan (`import.meta.glob`): Manifeste im Haupt-Bundle, je `index.ts` ein eigener Chunk; startet die Registry und meldet eine unbekannte Plugin-ID in der Config | `src/app/plugins/` |
| Plugins | je Ordner ein Plugin mit `plugin.json` und `index.ts`; `example` ist die getestete Vorlage ohne Fachlogik, mit einem Zähler im eigenen Fach des Stores und der Backend-Version aus der eigenen API | `src/plugins/<id>/` |
| Core – Logging | zentrales Objekt `logging` mit austauschbaren Ausgaben (Konsole, Backend, Speicher für Tests), Level je Ausgabe und Herkunft, Logger mit fester Herkunft, React-Zugang `useLogger`; unabhängig von React-State und Store | `src/core/logging/` |
| Backend-Log (App) | registriert beim Start die Ausgabe `backend`; sie sendet erst, wenn `startApp` sie mit `api.url` verbunden hat und der Nutzer angemeldet ist, und bis zur Anpassung des Backends (`STORY-009`) an einen Mock, der das vereinbarte Format prüft | `src/app/logging/` |
| Core – Dialoge | Objekt `modals` mit gemeinsamer Warteschlange für Hinweise, Bestätigungen und Dialoge mit Inhalt (von überall aufrufbar, `useModals()` in Komponenten); `ModalHost` zeigt den vordersten Dialog und ist ganz oben eingehängt | `src/core/modals/` |
| Core – Banner | Objekt `banners` für Hinweise, die unten mittig über der Seite schweben und nichts blockieren oder verschieben (von überall aufrufbar, `useBanners()` in Komponenten): `show` liefert ein Handle zum Ändern und Schließen, Banner stehen übereinander (gefüllte Farbe nach Schweregrad, Schatten) mit Obergrenze (`banners.maxVisible`), tragen ein X, optional Buttons mit Funktionen und verschwinden auf Wunsch nach einer Zeit; `BannerHost` steht einmal im `RootLayout`. Kein Store-Zustand, wie bei den Dialogen | `src/core/banners/` |
| Core – ungespeicherte Änderungen | Register `unsavedChanges` und Hook `useUnsavedChanges(isDirty, { message, scope })`, mit dem eine Seite oder ein Plugin ungespeicherte Änderungen meldet; `UnsavedChangesGuard` im `AppFrame` hält einen Wechsel des Pfads (Tab, Sidebar-Eintrag, Adresse) an und fragt einmal für alle Meldungen („Änderungen verwerfen?“, über `modals`), außerdem `beforeunload` für Neuladen und Schließen. Änderungen nur der Query hält er nur für Meldungen mit `scope: "query"` an, sonst bleiben sie und plugininterne Rückfragen bei der Seite; `useNavigateUnguarded` lässt eine gewollte eigene Navigation einmal durch. Kein Store-Zustand | `src/core/unsavedChanges/`, `src/core/navigation/UnsavedChangesGuard.tsx`, `src/core/navigation/useNavigateUnguarded.ts` |
| Core – Fehlermeldung | `reportError` über `errors.forOrigin(origin)` bzw. `useReportError()`: ein Log-Eintrag und ein Hinweis-Dialog je Aufruf; einzige Stelle, die Logging und Dialoge verbindet. `useReportRequestError()` behandelt den Fehler einer Anfrage: nichts bei `unauthorized`, die Meldung des Backends ohne Log, sonst `reportError`. Mit `display: "banner"` meldet es das Scheitern beim Laden von Daten, die eine Seite an Ort und Stelle zeigt, als Banner statt als Dialog (nichts bei `unauthorized` und `unreachable`) | `src/core/errors/`, `src/core/api/backendMessage.ts` |
| Core – unbehandelte Fehler | zentrale Meldestelle, über die alle Fehler laufen, die niemand abfängt: `onCaughtError`, `onUncaughtError` und `onRecoverableError` von `createRoot` (Render-Fehler), `window`-Ereignisse `error` und `unhandledrejection`; je Fehler ein Log-Eintrag und höchstens ein offener Hinweis; `ErrorBoundary` zeigt eine Ersatzanzeige für abgestürzte Bereiche und ordnet den Fehler seiner Herkunft zu | `src/core/errors/` |
| Core – Config | lädt zwei Dateien über austauschbare Quellen (`ConfigSource`; jetzt `FileConfigSource`): die App-Config `/config.json` (`api`, `logging`, `banners`, `links`) immer als Erstes und die Plugin-Auswahl `/plugins.json` (`plugins`, `navigation`) erst nach der Anmeldung; prüft sie per JSON-Schema (`ajv`) und gibt den Abschnitt `logging` an den Logger weiter; ein Fehler wird als Hinweis gemeldet und die App startet nicht | `src/core/config/` |
| Core – Anmeldung | Anmeldestelle `Auth` (Zustand, Prüfung beim Start, Anmelden, Abmelden, 401/407 entgegennehmen) außerhalb des Stores, weil sie vor den Plugins gebraucht wird; `AuthProvider`/`useAuth` für React; `useAuthMenuEntries` liefert je nach Zustand den Menü-Eintrag Anmelden oder Abmelden; `LoginPage` und `AuthGuard`; gemerkte Rücksprungadresse im `sessionStorage` des Tabs | `src/core/auth/` |
| Core – Test-IDs | `data-testid`-Werte des Core (`core.*`) | `src/core/testIds.ts` |
| Geteilte Tabelle (Shared) | domänenfreie Tabelle auf Basis von ag-grid: lädt Zeilen seitenweise über eine übergebene Ladefunktion, Sortieren und Spaltenfilter, Farben aus dem MUI-Theme, Texte in der Sprache der App (de, en, fr), optional eine von außen gewählte, markierte Zeile, eigene Zelleninhalte (z. B. Knöpfe) und Neuladen auf Zuruf (`reloadKey`); die Facade `DataTable` setzt den Standard-Adapter für das heutige Backend (JSON-Filter, Base64 aus UTF-8), wer anderes braucht, übergibt einen eigenen `adapter`; der Adapter ist auch ohne Tabelle nutzbar (Filter → Backend-Format). Sie kennt weder Patienten noch Store, Core oder ein Backend-Format; hält keinen Zustand außer dem des Grids | `src/shared/table/`, öffentlich über `src/shared/index.ts` |
| Geteiltes Baum-Aussehen (Shared) | Stil, Zeile und Zeilentext (lange Namen ganz beim Überfahren) für Bäume auf `SimpleTreeView`; nutzen `ProcessTreeView` und `FormTree`, jeder Baum behält seine Daten und Logik; kennt keine Test-IDs der Plugins, hält keinen Zustand außer dem der Zeile | `src/shared/tree/`, öffentlich über `src/shared/index.ts` |
| Geteilte Ladeanzeige (Shared) | `LoadingState` zeigt in einem Seitenbereich das Laden (Spinner mit Text) und nach einem fehlgeschlagenen Laden nur „Erneut versuchen“, ohne Fehlertext; den Fehler meldet die Seite als Banner über `useReportRequestError`. Texte im Namensraum `shared` (de, en, fr), Farben aus dem Theme, Test-IDs vom Besitzer der Seite. Siehe [Schnittstelle](../development/interfaces/shared/loading.md) | `src/shared/loading/`, öffentlich über `src/shared/index.ts` |
| Plugin `patient` | kennt den aktuellen Patienten (Kontext-Parameter `piz`) und bietet ihn anderen Plugins an: `useCurrentPatient()` mit den Zuständen `none`, `loading`, `found`, `notFound`, `error`, `usePatientActions()` (wählen, Link bauen, abwählen), `RequirePatient` mit einheitlichen Meldungen (Laden und fehlgeschlagene Abfrage über `LoadingState`), das Kopfzeilenfeld `PatientField` (Anzeige des aktuellen Patienten und Suche in einem), die Patientensuche `PatientSearch` (Suchfeld mit Trefferliste, meldet die Wahl über `onPick` und setzt keinen aktuellen Patienten; `PatientField` baut darauf auf), Typ `Patient`; eigene API mit exakter PIZ-Suche, Teiltreffer-Suche und seitenweiser Patientenliste über den Adapter aus `src/shared`; kein eigener Tab: Eintrag „Patienten“ in der Sidebar `core.overview` des Tabs „Übersicht“ des Cores mit der Patiententabelle mit Bearbeiten-Knopf je Zeile und das Stammdaten-Formular daneben (offen bei `?edit=1`, mit eigener Prüfung) und derselbe Platz für die Neuanlage eines Patienten (`?edit=new`, Knopf „Neuer Patient“ in der Kopfzeile, Browser erzeugt die `id` mit `uuid`); kein eigenes Fach im Store | `src/plugins/patient/` |
| Plugin `process-manager` | Prozesse des aktuellen Patienten (`requires: ["patient"]`): eigener Tab „Prozesse“ mit Sidebar `process-manager.processes`, darin der Eintrag „Prozesse“ (Feature `processes`), Auswahl des Prozesses über die Ansichts-Parameter `process` und `template` (ein Hook liest die Adresse, die Seite reicht das Ergebnis per Context an Kopfzeile und Inhalt), neuer Prozess aus einer Vorlage mit einer im Browser erzeugten `process_value_id` (`uuid`); öffentlich die Vorlagenauswahl `TemplatePicker` und die Formular-Engine (`FormView` mit Feldtyp-Register, Umrechnung der Eingaben, Voreinstellung, Validierung; ohne Store und Backend) und das Gerippe eines Prozesses als Baum (`getProcessTree`, vorerst aus mehreren bestehenden Endpunkten zusammengebaut, später ein Endpunkt des Backends) ohne Feature; auf der Seite links die Prozesse als Karten, unter der gewählten der Baum ihrer Formulare (`ProcessTreeView` auf `@mui/x-tree-view`), rechts das Formular des gewählten Knotens, der als Ansichts-Parameter `form` in der Adresse steht; eigene API auf den bestehenden ProcessTracker-Endpunkten; Features `processes` und `process-overview`; eigenes Fach im Store nur für die Sortierung der Prozess-Karten (bis zum Neuladen), Eingaben hält der `FormEditor` lokal; Speichern mit Validierung, Rückfrage vor dem Verlassen ungespeicherter Änderungen (über `core/unsavedChanges`) und Position nach dem Neuziehen des Baums. die vergebenen Werte eindeutiger Felder lädt der Editor beim ersten Betreten des Felds (`getFieldExtension`) und verwirft sie nach dem Speichern; neue Unterformular-Einträge entstehen als vorläufige Knoten auf der Seite (Knopf am Unterformular-Feld im Formular) und gehen erst beim Speichern ans Backend; ein gespeicherter Eintrag lässt sich über die Leiste der Aktionen (im Formular-Kopf) kopieren (die Kopie ist ein vorläufiger Eintrag mit den Werten des Originals); die Prozessübersicht (Feature `process-overview`, Eintrag im Tab „Prozesse“ nach „Prozesse“) zeigt alle Patienten zu einer Vorlage in der geteilten Tabelle, mit einer Spalte je Feld | `src/plugins/process-manager/` |
| Plugin `process-builder` | Editor für Prozessvorlagen (`requires: ["process-manager"]`, keine Features): Eintrag „Builder“ (`editor`) in der Sidebar `process-manager.processes` des Tabs „Prozesse“ (mit dem Entwurf der Vorlage (`useTemplateDraft`, nur in der Seite), Baum der Formulare (Hauptformulare mit den Unterformularen verschachtelt, Auswahl im Ansichts-Parameter `form`) mit dem Label des gewählten Hauptformulars als bearbeitbarem Titel und dem Menü ⋯ („Formular entfernen“); keine Kopfzeile: links oben die Karte der Vorlage `TemplateCard` (Name als bearbeitbarer Titel, „Neu“, „Öffnen“ als Symbole mit der Vorlagenauswahl des ProcessManagers) und unten ein fester Fuß `EditorFooter` (Umschalter und „Speichern“, nur bei ungespeicherten Änderungen aktiv); drei Spalten mit je einem Paper (Baum unter der Karte, Formular mit Feldliste (mit Papierkorb je Zeile) und „+ Feld“ (Menü der acht Typen), „Eigenschaften“ des gewählten Felds und darunter „Entfernt“ (beide als Akkordeons) mit den entfernten Hauptformularen und Feldern und „Wiederherstellen“; die Wahl gilt für die ganze Seite über `FieldSelectionProvider`), Umsortieren von Feldern, Hauptformularen und Möglichkeiten per Ziehen am Griff und per Tastatur, Bausteinliste „Hinzufügen“ (Formular und Feldtypen, per Klick oder Ziehen) und Verschieben von Feldern und Unterformularen auf ein Formular im Baum (`dnd/`, `@dnd-kit`), je Typ: Pflicht, eindeutig, Voreinstellung, Möglichkeiten, Höchstdatum, „nur ein Eintrag“, „Label des Eintrags"); eigene API `process-builder.api` auf den bestehenden Endpunkten (`getTemplate`, `persistTemplate`); Einstellung `nameSeparator` (Trenner der Namen, Standard `\|$\|`) über die Plugin-Einstellungen des Cores; das Vorlagenmodell (`model/`) besteht aus reinen Funktionen ohne React, Store und Backend: Vorlage anlegen, Formulare, Felder und Auswahloptionen ändern (Entfernen setzt `active: false`, nur nie gespeicherte Elemente werden gelöscht), umsortieren und verschieben, Namen als Pfade der Labels bilden (`buildNames`), vor dem Speichern prüfen (`validateTemplate`: leer und Trenner bei aktiven Elementen; doppelte Labels unter allen Geschwistern, entfernte eingeschlossen) und die aktiven Elemente fortlaufend nummerieren (`numberForSave`); Typen, Formular-Engine und Vorlagenliste nur über die öffentliche API von `process-manager` | `src/plugins/process-builder/` |
| Architekturprüfung | ESLint-Regel `architecture/boundaries`: meldet Importe gegen Schichtrichtung, aus `src_old`, von Produktionscode in Testcode, zwischen Plugins und an der öffentlichen API vorbei. Ein Plugin darf ein anderes nur importieren, wenn es in seiner `plugin.json` unter `requires` steht, und nur über dessen `index.ts`; ist das Manifest nicht vorhanden oder unbrauchbar, wird jeder Import in ein anderes Plugin gemeldet | `configs/eslint/` |
| Alter Stand | nur Vorlage, wird nicht gebaut oder importiert | `src_old/` |

## Datenfluss

Beim Start registriert `src/app/main.tsx` als Erstes die Backend-Ausgabe des
Loggers, ruft dann `initI18n()` auf, das die Sprache aus URL (`?lng=`),
Speicher oder Browser ermittelt, setzt `lang` des Dokuments auf diese Sprache und lässt es ihr folgen,
registriert die globalen Fehler-Listener, rendert das `RootLayout` ohne Inhalt (damit beim
Warten auf das Backend keine leere Seite steht) und
übergibt an `startApp()`, das in fester Reihenfolge arbeitet:

1. `loadAppConfig()` lädt `config.json`. Ist sie gültig, bekommt der Logger
   seinen Abschnitt `logging`. Ist sie nicht nutzbar, erscheint der Hinweis
   „falsch konfiguriert“; dahinter steht nur das `RootLayout` mit leerem Inhalt.
2. Die Anmeldestelle wird mit `api.url` erzeugt, die Backend-Ausgabe damit
   verbunden; sie sendet nur bei angemeldetem Nutzer. Einträge von davor gehen
   nie ans Backend. Die zentrale Stelle für den Verbindungsverlust
   (`createConnectionMonitor`) wird erzeugt; ihr `waitForBackend()` fragt über
   `check()` `/isAuthenticated`. Ist das Backend nicht erreichbar oder
   antwortet es unbrauchbar, steht das `RootLayout` mit leerem Inhalt und einem
   Warn-Banner mit der Zahl der Versuche; die Abfrage wiederholt sich im Abstand
   `api.connection.retryIntervalSeconds`, und der Start geht von selbst weiter,
   sobald das Backend antwortet (kein Dialog, kein Ende).
3. Ohne Anmeldung zeigt `StartedView` nur die Login-Seite im `RootLayout`: keine
   Plugin-Auswahl, kein Plugin-Code, kein Router (Regel plugins 1.5).
4. Mit Anmeldung lädt `loadPluginSelection()` die Datei `plugins.json`; ein
   Fehler stoppt den Start wie bei der App-Config.
5. `startPlugins()` erzeugt mit der Plugin-Auswahl die Plugin-Registry:

   a. Auflösung ohne Plugin-Code: IDs ohne Plugin stoppen den Start
   (`config-unknown-plugin`, gleicher Hinweis wie bei einer falschen Config).
   Kaputte Ordner, unbekannte `requires` und Zyklen werden `failed`, nicht
   eingeschaltete Plugins `disabled`, Plugins mit einem ausgefallenen oder
   abgeschalteten benötigten Plugin `blocked`.
   b. Die übrigen Plugins werden parallel per dynamischem Import geladen und in
   topologischer Reihenfolge ihrer `requires` registriert (Texte per
   `addResourceBundle`). Ein fehlgeschlagener Import oder eine ungültige
   Definition macht das Plugin `failed` und alle davon abhängigen `blocked`.
   c. Jeder Status wird geloggt; Ausfälle als `error`, dadurch blockierte
   Plugins als `warn`.

6. Die App startet nach Schritt 5b und 5c immer. Danach erzeugt `startApp` mit
`createConnection` die gemeinsame Verbindung zum Backend (Adresse `api.url`;
jeder Fehlschlag geht an die zentrale Stelle, `unauthorized` weiter an die Anmeldestelle) und baut mit
`createAppStore` den Store: ein Fach je aktivem Plugin mit `reducer` unter
dessen ID und der Cache samt Middleware jeder `api` unter `<ID>.api`, die
Verbindung als Zusatzargument der Thunk-Middleware. Die Form des Stores bleibt
danach unverändert, weil zur Laufzeit nichts abgeschaltet wird; wirft ein
Reducer schon beim Anfangszustand, scheitert
der Start und der Fehler läuft über die unbehandelten Fehler. Dann baut
`startApp` mit `createAppRouter` den Router aus der Registry; die gemerkte
Adresse von vor dem Login ersetzt dabei die geöffnete, wenn sie noch gilt und
zu einer verfügbaren Ansicht führt. `main.tsx` rendert `StartedView`, die den Router (`AppRouter`)
im `StoreProvider`, `PluginRegistryProvider` und `AuthProvider` zeigt, innerhalb von
`I18nextProvider` und `ThemeProvider`; endet das Login während der Arbeit (401/407), ersetzt der
`AuthGuard` den App-Rahmen durch die Login-Seite, die Adresse bleibt.
`PluginErrorNotice` im App-Rahmen zeigt Ausfälle einmal als Hinweis. Der Router entscheidet allein aus der URL, welche Ansicht erscheint,
und lädt die Seite erst dann; deshalb übersteht jede Ansicht ein Neuladen.
`ModalHost` steht vor dem Router, damit Dialoge auch
vor dem Login und vor dem Laden der Plugins erscheinen. `createRoot` bekommt
die Fehler-Callbacks; die Seite steht in der obersten `ErrorBoundary`,
`ModalHost` liegt außerhalb davon.

Eine Anfrage eines Plugins läuft so: Die Seite ruft den Hook der eigenen API
(`useGetVersionQuery`); RTK Query fragt den Cache unter `<ID>.api` und startet
sonst die Anfrage. Die Basisabfrage der API holt die Verbindung aus dem
Zusatzargument des Stores und sendet `GET <api.url>/<Endpunkt>` mit Cookies.
Bei 401 oder 407 meldet die Verbindung `unauthorized`, die zentrale Stelle ruft
`auth.unauthorized()`, und der `AuthGuard` zeigt die Login-Seite. Bei keiner
Antwort oder einem Status ab 500 meldet sie `unreachable`; die zentrale Stelle
prüft dann mit dem Login-Check, ob das Backend wirklich nicht antwortet, warnt
mit einem Banner, erholt sich von selbst und meldet nach `logoutAfterSeconds`
lokal ab (die Anfrage selbst wird nicht wiederholt). Alle anderen Fehlerstatus gehen unverändert an die
Seite, die den Fehler selbst zeigt. Der Fehler der Anfrage trägt in den ersten
beiden Fällen `kind`.

Welcher Weg welchen Fehler erfasst:

| Fehler | Weg | Ergebnis |
|---|---|---|
| Render-Fehler in einem Bereich mit `ErrorBoundary` | `onCaughtError` | Log-Eintrag mit Herkunft der Boundary, Hinweis, Ersatzanzeige für den Bereich |
| Render-Fehler ohne Boundary | `onUncaughtError` | Log-Eintrag, statische Absturzmeldung im Root-Element |
| Fehler in Event-Handler oder Timer | `error` | Log-Eintrag (Herkunft `core`), Hinweis |
| Abgelehnte Promise ohne `catch` | `unhandledrejection` | Log-Eintrag (Herkunft `core`), Hinweis |
| React erholt sich selbst | `onRecoverableError` | nur Log-Eintrag auf `warn` |

## Zustand und Speicherung

Der globale Zustand liegt in einem Redux-Store, den der Core einmal je Start
baut. Jeder Besitzer hat genau ein Fach unter seiner ID (Plugins: `reducer` in
der Definition) und, wenn er Daten vom Backend holt, einen Cache unter
`<ID>.api` (Plugins: `api` in der Definition); andere Plugins greifen nur über
die öffentliche API des Besitzers zu. Der Core hat vorerst kein eigenes Fach,
gemeinsamer fachlicher Zustand kommt mit `STORY-006`. Der Store lebt im
Speicher und übersteht kein Neuladen; das gilt auch für die Caches der APIs,
die nach Anmelden und Abmelden mit dem Neuladen der Seite verschwinden. Die zuletzt gewählte Sprache speichert die
i18next-Spracherkennung im Browser (`localStorage`), die Wahl des Farbschemas (hell, dunkel oder System) MUI
selbst (`localStorage`, Schlüssel `mui-mode`); ein Link mit `?lng=` hat bei der Spracherkennung Vorrang vor dem Gespeicherten,
deshalb entfernt der Sprachwähler den Parameter bei einer Wahl aus der Adresse. Der Anmeldezustand liegt
in der Anmeldestelle (kein Store, keine Nutzerdaten); die Adresse, zu der der
Nutzer nach dem Login zurückkehrt, im `sessionStorage` des Tabs
(`core.return-to`, mit Uhrzeit).

## Wichtige Entscheidungen

| Entscheidung | Kurze Begründung | Referenz |
|---|---|---|
| Neuaufbau in leerem `src`, alter Code in `src_old` | sauberer Schnitt statt Umbau im Bestand | `docs/todo/items/EPIC-001/EPIC-001_notes.md` |
| Tool-Konfiguration neu angelegt, alte in `src_old/misc/` | nur tatsächlich genutzte Pakete, neue Pfade | `docs/todo/items/STORY-001/STORY-001_notes.md` |
| Config-Laden erst mit der Plugin-Aktivierung | ein Loader ohne Schema-Prüfung würde ersetzt | `docs/todo/items/STORY-001/STORY-001_notes.md` |
| Logging als eigenes Objekt mit Ausgaben statt Zugriff auf Store und Config; Herkunft fest je Logger, kein automatisches Schwärzen | der alte Logger griff direkt auf Store und Config zu und ermittelte die Herkunft aus dem Stacktrace; Geheimnisse verantwortet der Aufrufer | `docs/todo/items/STORY-007/STORY-007_notes.md` |
| Backend-Ausgabe fest beim Start registriert, nie ausgehängt; vor dem Login sendet sie nichts; bis zur Anbindung ein Mock, der das Format prüft | alle Stellen, die loggen, schreiben schon ins Backend, für die Anbindung entfallen nur Mock und Platzhalter; das Backend nimmt nur angemeldete Meldungen an; der Mock zeigt früh, ob das Format passt | `docs/todo/items/TASK-010/TASK-010_notes.md` |
| Dialoge als Objekt mit Warteschlange statt React-Provider; Bestätigungen schließen nur über ihre Buttons | Zugriff auch außerhalb von React (Config-Laden, globale Fehler-Listener); der alte Provider überschrieb gleichzeitige Dialoge, deren Promise sich nie erfüllte | `docs/todo/items/TASK-007/TASK-007_notes.md` |
| `reportError` nur für Fehler, von denen das Backend nichts weiß; Zeitpunkt im Dialog im festen Format statt in der Sprache der Oberfläche | fachliche Fehler loggt das Backend selbst; `errors` kennt die i18n-Instanz nicht, und ein festes Format ist für den Abgleich mit dem Backend-Log eindeutiger | `docs/todo/items/STORY-007/STORY-007_notes.md`, `docs/todo/items/TASK-013/TASK-013_notes.md` |
| Eine Fehlerantwort mit `userMessage` (auch 400/403) gilt als fachlicher Fehler: nur anzeigen, nicht loggen; ohne Meldung loggen; 5xx bleibt immer ein Fehler unterwegs; eine Hilfe im Core statt eigener Prüfungen in jedem Plugin | wir nehmen an, dass das Backend seine Meldungen selbst loggt; ein Weg für alle Speicher-Hooks verhindert, dass einzelne nur einen Dialog ohne Log zeigen | `docs/todo/items/TASK-110/TASK-110_notes.md` |
| Unbehandelte Fehler laufen zentral über `reportError`; Boundaries loggen nicht selbst; weitere Fehler bei offenem Hinweis nur im Log; bei einem Absturz der ganzen Oberfläche eine statische Meldung ohne React | ein Weg für alle Fehler vermeidet doppelte Einträge; ohne Merker würde eine Fehlerflut den Nutzer mit Dialogen überschütten; nach einem Absturz gibt es keinen `ModalHost` mehr | `docs/todo/items/STORY-007/STORY-007_notes.md`, `docs/todo/items/TASK-011/TASK-011_spec.md` |
| Config als Dateien `public/config.json` und `public/plugins.json` hinter der Schnittstelle `ConfigSource`; JSON Schema Draft-07 mit `ajv`; ein Fehler stoppt den Start | die Dateien lassen sich ohne Build ändern; die Quelle der Plugin-Auswahl wird später durch das Backend ersetzt (NOTE-004); Draft-07, weil das Schema für `logging` schon so geschrieben ist | `docs/todo/items/TASK-004/TASK-004_notes.md` |
| Plugins per Ordner-Scan; Aktivierung allein aus Config und Manifest `plugin.json`, Code nur aktiver Plugins wird geladen; Registry als Objekt mit React-Context, keine Deaktivierung zur Laufzeit; Nutzerhinweis nur bei Ausfällen, ein Dialog für alle | Regel plugins 1.5 (kein Plugin-Code vor der Entscheidung); kein Pflegen einer Liste; gewollte Abschaltung ist kein Fehler; ein Ausfall soll nur die Plugins treffen, die das ausgefallene brauchen | `docs/todo/items/TASK-005/TASK-005_notes.md` |
| Plugins tragen Tabs über `contributions` bei; jeder Pfadteil beginnt mit der ID dessen, der ihn beiträgt (`/<Besitzer>/<Name>`); ein einziges Unterlayout mit Schaltern je Hauptroute, die Kopfzeile füllt die Seite per Hook; Reihenfolge und Startansicht stehen in der Plugin-Auswahl; ein gemeinsamer Router-Knoten für alle Ansichten | der Core hängt nur ein und kennt die Plugins nicht; die IDs im Pfad schließen Kollisionen aus; die Schalter gehören der Hauptroute; Plugins tragen sonst nicht zu einer Reihenfolge bei, die ein Objekt in JSON nicht zuverlässig hält; ein Schutz wird einmal um den Knoten gelegt | `docs/todo/items/TASK-015/TASK-015_notes.md`, `docs/todo/items/TASK-016/TASK-016_spec.md` |
| Baum des ProcessManagers mit `@mui/x-tree-view` (`SimpleTreeView`), nur die freie MIT-Variante, nicht die kostenpflichtige Pro-Variante | MUI selbst hat keinen Baum; das Paket bringt Tastaturbedienung und Auf-/Zuklappen mit und passt zu MUI 9; der Owner hat es nach Regel 9 freigegeben, solange es nichts kostet | `docs/todo/items/TASK-067/TASK-067_notes.md` |
| Eigene ESLint-Regel statt Zusatzpaket für die Importgrenzen | keine neue Abhängigkeit; die Regel liest `requires` aus dem Manifest `plugin.json` des importierenden Plugins, ohne Zwischenspeicher, weil das nur bei Imports zwischen Plugins nötig ist und ein Editor so Änderungen am Manifest sofort sieht | `docs/todo/items/STORY-002/STORY-002_notes.md` |
| Anmeldung als kleines Objekt außerhalb des Stores; Login-Seite statt eigener Adresse; ein `AuthGuard` um den gemeinsamen Router-Knoten; `plugins.json` und Plugin-Code erst nach der Prüfung der Anmeldung; Rückkehr zur Seite nur in der UI (`sessionStorage`), nur für lokale Pfade verfügbarer Ansichten | die Anmeldung wird vor den Plugins gebraucht; wer nicht angemeldet ist, soll weder Plugin-Code noch Auswahl sehen (Regel plugins 1.5); das Backend leitet nach dem Login immer auf die Startseite; der Pfad wird geprüft, damit niemand auf fremde Adressen geleitet wird | `docs/todo/items/TASK-036/TASK-036_notes.md`, `docs/todo/items/TASK-039/TASK-039_notes.md` |
| Ein Store mit einem Fach je Besitzer unter dessen ID, vom Core aus der Registry einmal je Start in `startApp` gebaut (nicht in `main.tsx`); der Name des Slice im Plugin spielt keine Rolle; ein `reducer`, der keine Funktion ist, macht das Plugin `failed`; Redux Toolkit und `react-redux` | die ID als Schlüssel schließt Kollisionen aus und gehört dem Besitzer (Regel 5.1); der Store entsteht erst nach Anmeldung und Plugin-Start und ist so mit dem Start testbar; eine ungültige Definition soll nur das eigene Plugin treffen; Standardwerkzeug mit Prüfungen im Entwicklungsmodus | `docs/todo/items/TASK-036/TASK-036_notes.md`, `docs/todo/items/TASK-037/TASK-037_notes.md` |
| Query-Parameter sind Kontext- oder Ansichts-Parameter: Ein Plugin erklärt seine Kontext-Parameter in `contextParameters` der Definition (jeder Name genau ein Besitzer, Namen des Cores wie `lng` verboten; bei Doppelung fallen alle beteiligten Plugins aus), der Core nimmt sie bei Tabs, Sidebar und Umleitungen mit und bietet Plugins `useViewLink()`; Ansichts-Parameter fallen beim Wechsel weg (Architekturregel plugins 2.3) | die URL ist die Wahrheit für den Kontext (z. B. die gewählte PIZ), Zurück-Taste, Neuladen und geteilte Links funktionieren damit; der Core muss die Bedeutung nicht kennen (Regel 1.3); ein doppelter Name fällt sofort auf, statt dass ein Plugin den Parameter still überschreibt | `docs/todo/items/TASK-001/TASK-001_notes.md` (Thema C), `docs/todo/items/TASK-046/TASK-046_notes.md` |
| Eine gemeinsame Verbindung zum Backend im Core, eine eigene API mit eigenem Cache je Besitzer unter `<ID>.api` (ein Store, getrennte Fächer) statt einer gemeinsamen API; die Bauhilfe `createPluginApi` setzt den Schlüssel, `checkDefinition` prüft ihn; die Verbindung kommt über das Zusatzargument des Stores zu den APIs; 401/407 und Ausfälle meldet die Verbindung an `src/app`, kein eigenes Leeren der Caches | RTK Query legt die Hooks nach den Namen der Endpunkte an, ein gemeinsames Objekt hätte Namen zwischen Plugins eindeutig machen müssen und ließe sich beim Import nicht ohne Seiteneffekt füllen (Regel plugins 1.2); gleichnamige Endpunkte stören sich so nicht, die Hooks sind direkt typisiert; die Seite lädt nach Anmelden und Abmelden neu | `docs/todo/items/TASK-036/TASK-036_notes.md`, `docs/todo/items/TASK-038/TASK-038_notes.md` |
| Verbindungsverlust an einer zentralen Stelle: Anfragen werden nicht wiederholt, wiederholt wird nur der Verbindungstest über den Login-Check (`/isAuthenticated`); ein Banner statt eines Dialogs; beim Start wartet die App ohne Ende, im Betrieb folgt nach `logoutAfterSeconds` die lokale Abmeldung; die Einordnung eines Status steht nur einmal im Code | eine automatische Wiederholung schreibender Anfragen könnte Einträge doppelt anlegen; ein 500 eines einzelnen Endpunkts ist allein am Status nicht von einem Ausfall zu unterscheiden, der Test entscheidet; Dialoge blockieren und lassen sich nicht per Code schließen; dreifach vorhandene Statuslisten laufen sonst auseinander | `docs/todo/items/TASK-040/TASK-040_notes.md`, `docs/todo/items/TASK-040/TASK-040_spec.md` |

| Tabelle als `Table` (ag-grid, `rowModelType` infinite) hinter der Facade `DataTable`; neutrale Anfrage und Spaltentypen statt ag-grid- oder Backend-Typen; das Backend-Wissen im austauschbaren Adapter; Facade als Komponente mit Standardwerten, nie als Hook, der eine Komponente erzeugt; die Ladefunktion wird bei jedem Rendern ausgetauscht, ohne das Grid neu zu bauen; Sprachwechsel baut das Grid neu auf | ein Hook, der die Tabelle erzeugt, würde sie bei jedem Rendern neu aufbauen; ag-grid liest `localeText` nur beim Erzeugen (Filter und Sortierung beginnen dann von vorn); das Backend-Format bleibt an einer Stelle austauschbar. Feste Zusatzparameter wie `pid=<id>` der alten Prozesstabelle schickt der Standard-Adapter mit (`params`), die Prozessübersicht nutzt sie | `docs/todo/items/TASK-044/TASK-044_spec.md`, `docs/todo/items/EPIC-002/EPIC-002_notes.md` |