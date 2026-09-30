# TASK-007 — Dialoge (Modals) als Hook im Core

## 2026-09-29 — Bestand im alten Code und Altlasten

### Discussed

- Vorlage: `src_old/Views/Basics/RootLayout/Modals/` mit `ModalProvider.tsx` (Context und Hook `useModals`), `AlertModal.tsx` und `ConfirmationModal.tsx`; der Provider lag im alten `RootLayout` um die ganze App.
- API im alten Code: `openAlert({alertType, modalHeader, userMessage, detailedMessage})`, `closeAlert()`, `openConfirmationDialog(request): Promise<boolean>`, `openConfirmationDialogWithBody<T>({initialData, body, ...}): Promise<{buttonSelection, data}>`, `closeConfirmationDialog()`. Der eigene Inhalt bekommt `data`, `setData` und `updateData`; die Daten werden je Anfrage zurückgesetzt. Ein Hinweis hat Vorrang vor einer wartenden Bestätigung. Ein Schließen von außen beantwortet eine Bestätigung mit `false` und den Anfangsdaten.
- Genutzt u. a. für Speicher- und Validierungsfehler (`StepperButtons`, `PatientCoreDataView`, `SaveTemplateButton`), Rückfragen (`FormStepperMainView`) und Auswahl-Dialoge mit eigenem Inhalt (`EditorMoveToFormButton`, `EditorChooseEnumOptions`).
- Der Projektverantwortliche möchte, dass der Core die Dialoge als Hook vorgibt.

### Decided

- Eigene Story unter EPIC-001; der Core stellt `useModals()` bereit.
- Hinweise zeigen Klartext, Zeitpunkt und zugeklappte technische Details (wie die Config-Fehlerseite in TASK-004).

### Open

- Altlast: feste englische Texte („Click for more details“, „No message provided.“, „Alert“). Vorschlag: alles über i18n.
- Altlast: `@mui/icons-material` nur für ein Pfeil-Icon. Vorschlag: MUI-Standard-Icon, Icon-Paket erst bei Bedarf (Regel 9).
- Altlast: keine Test-IDs. Vorschlag: Test-IDs nach Regel 7.
- Altlast: `modalHeader` wird im Hinweis ignoriert, der Titel kommt nur aus `alertType`; `detailedMessage` wird in Bestätigungen nicht angezeigt.
- Altlast: `openAlert` liefert ein Promise, das sofort erfüllt ist, nicht erst beim Schließen.
- Altlast: Nur ein Dialog je Art gleichzeitig. Ein zweiter Hinweis ersetzt den ersten ohne Anzeige; eine zweite Bestätigung überschreibt den Resolver der ersten, deren Promise erfüllt sich nie. Vorschlag: Warteschlange.
- Gemeinsame Anzeige von Klartext, Zeitpunkt und Details für Config-Fehlerseite (TASK-004), Plugin-Hinweis (TASK-005) und Hinweis-Dialog: in welcher Story sie entsteht und ob der Plugin-Hinweis über `useModals()` läuft.
- Sichtbar auch vor dem Laden der Plugins bzw. auf der Login-Seite?

## 2026-09-30 — Fehleranzeige

### Decided

- Die Anzeige von Klartext, Zeitpunkt und Details kommt aus STORY-007 (Logging); der Hinweis-Dialog nutzt sie.

## 2026-09-30 — Umwandlung in einen Task

### Decided

- Aus STORY-008 wird dieser Task unter STORY-007: Die Dialoge sind zugleich die Fehleranzeige des Loggings. Notizen aus STORY-008 übernommen; STORY-008 in den Papierkorb verschoben.
- Die Config-Fehlerseite (TASK-004) und der Hinweis bei ausgefallenen Plugins (TASK-005) zeigen Fehler über diese Dialoge.

## 2026-09-30 — Altlasten entschieden

### Discussed

- Titel: Aufrufer übergeben eigene übersetzte Titel an `openAlert` (z. B. `errors.savingErrors.modalHeader`), der alte Hinweis zeigt aber nur den Titel je Schweregrad; das war unsauber, keine Absicht. `detailedMessage` wurde in Bestätigungen nie übergeben.
- `detailedMessage` wurde für zwei Dinge benutzt: übersetzte Zusatzerklärung für Nutzer (`FormRecursionField`) und technische Details vom Backend (`PatientCoreDataView`, `ProductiveRecursiveFormApi`).
- Im Builder dienen Bestätigungen mit eigenem Inhalt als Auswahl- und Bearbeitungselement (`EditorMoveToFormButton`: Formular wählen; `EditorChooseEnumOptions`: Optionen eines Auswahlfelds bearbeiten).

### Decided

- Alle Texte über i18n im Core (de, en, fr); Titel und Button-Texte gibt der Aufrufer mit.
- Kein `@mui/icons-material`: Schweregrad-Icons aus `@mui/material`, Pfeil als kleines eigenes SVG.
- Test-IDs nach Regel 7 für Dialog, Titel, Nutzermeldung, Details-Schalter, Details und Buttons.
- Beide Dialogarten zeigen einen Titel (ohne Angabe: Standardtitel je Schweregrad). Die Nutzermeldung darf mehrzeilig sein und nimmt Erklärungen für Nutzer auf; die aufklappbaren Details sind nur für Technisches (Fehler, Backend-Antwort, Zeitpunkt, Sitzungs-ID).
- Das Promise eines Hinweises erfüllt sich erst beim Schließen.
- Eine gemeinsame Warteschlange für Hinweise und Bestätigungen in Eingangsreihenfolge; jedes Promise erfüllt sich; gleiche Hinweise hintereinander werden zu einem mit Zähler zusammengefasst; kein Vorrang von Hinweisen.
- Die Dialoge sind ganz oben in `src/app` eingehängt und auch vor dem Login und vor dem Laden der Plugins sichtbar.
- Die Dialoge sind die allgemeine Schnittstelle zum Nutzer: Hinweise (mit oder ohne Fehler), Rückfragen und eigener, auch komplexer Inhalt, der Daten zurückgibt. Sie bleiben allgemein und hängen nicht vom Logging ab. Nur loggen, nur Dialog und beides zusammen sind alle vorgesehen.

### Open

- Zusammenspiel mit dem Logger (`reportError`), Zugriff außerhalb von React-Komponenten.

## 2026-09-30 — Zugriff außerhalb von React

### Discussed

- Stellen ohne React-Komponente brauchen Dialoge: Laden der Config beim Start (TASK-004), globale Fehler-Listener (TASK-011), gemeinsamer Code für API-Aufrufe. Im alten Code lebte die Warteschlange im React-State des `ModalProvider` und war von dort nicht erreichbar.

### Decided

- Die Dialog-Verwaltung ist ein gewöhnliches Objekt im Core (z. B. `modals.alert`, `modals.confirm`, `modals.confirmWithBody`, jeweils mit Promise), nicht an React gebunden. Eine Anzeige-Komponente ganz oben in `src/app` zeigt den vordersten Dialog der Warteschlange und beantwortet sein Promise; `useModals()` liefert in Komponenten dasselbe Objekt.
- Logger und `reportError` folgen demselben Muster: von überall aufrufbar, für Komponenten zusätzlich über einen Hook.
- Dialoge, Logger und `reportError` sind getrennte Bausteine: Dialoge wissen nichts vom Logging, der Logger nichts von Dialogen; `reportError` nutzt beide für den Fall „Fehler loggen und zeigen“.

## 2026-09-30 — Zusammenspiel mit reportError

### Decided

- `reportError` ist in den Notizen von STORY-007 festgelegt. Für die Dialoge folgt daraus: Die Details eines Hinweises zeigen Fehlerart und -meldung, technischen Zusatztext, Zeitpunkt, Sitzungs-ID und Fehler-ID mit Button zum Kopieren; gleiche Hinweise hintereinander werden mit Zähler zusammengefasst.

## 2026-09-30 — Spec: Schließen, Breite, Zusammenfassen

### Decided

- Hinweise schließen per Button „Schließen“, Escape und Klick daneben. Bestätigungen (mit und ohne Inhalt) schließen nur über ihre Buttons: Wo eine Entscheidung gefragt ist, nur ausdrücklich.
- Schließen durch Code (`closeAlert`, `closeConfirmationDialog`) entfällt: kein Aufrufer im alten Code, „Sitzung abgelaufen“ endet mit Neuladen. Bei Bedarf später ergänzbar.
- Option `maxWidth` (`xs` bis `xl`, Standard `sm`) für alle Dialoge.
- Kein Zusammenfassen gleicher Hinweise; ersetzt die frühere Entscheidung zur Warteschlange mit Zähler. Gestapelte Fehler kamen bisher nicht vor; die Warteschlange bleibt eine einfache Liste. Bei Bedarf nachrüstbar, ohne die Schnittstelle zu ändern.
- `buttonSelection` heißt `confirmed`.
- Wirft der Inhalt eines Dialogs beim Rendern, wird die Anfrage mit `confirmed: false` beantwortet und die Warteschlange läuft weiter; geloggt wird zentral über TASK-011.

## 2026-09-30 — Abschlusskriterium angepasst

### Discussed

- Das Kriterium verlangte einen klaren Fehler von `useModals()` außerhalb des Providers. Seit der Entscheidung, die Dialoge als gewöhnliches Objekt ohne React-Provider zu bauen, gibt es diesen Fall nicht mehr.

### Decided

- Der Satz ist ersetzt durch: `useModals()` liefert in Komponenten dasselbe Objekt wie `modals`. Vom Projektverantwortlichen freigegeben.
