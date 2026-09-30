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
