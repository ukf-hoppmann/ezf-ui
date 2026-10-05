# STORY-011 — Einstiegs-URLs für andere Tools

## 2026-10-02 — Konzept aus TASK-015

### Discussed

- Vorbild im alten Code: `src_old/Views/PatientManager/Overview/PatientOverview/PatientOverviewMainView.tsx` liest `newPatient`, `firstName`, `lastName`, `piz`, `sex`, `dob` als einzelne Query-Parameter und füllt die Neuanlage vor; gibt es die PIZ schon, lädt es den vorhandenen Patienten und warnt. `ProcessManagerMainView.tsx` öffnet einen Patienten über `?piz=`. Beides wurde bisher nur in der Entwicklung genutzt.
- Daten in Pfad und Query stehen standardmäßig im Zugriffslog von nginx; HTTPS schützt nur die Übertragung. JSON oder Base64 in der URL ändert daran nichts. Ein Link kann kein POST-Paket tragen. Das Fragment (`#`) wird nie an den Server geschickt.

### Decided

- Benannte Einstiege: Core oder Plugin melden einen Einstieg mit Parameter-Schema an; Adresse `/core/link/<owner-id>/<name>`, unabhängig von den inneren Adressen. Der Core prüft die Parameter (ajv) und leitet zur Ansicht oder Aktion weiter.
- Ein Einstieg legt nie selbst etwas an oder ändert etwas; er öffnet die Ansicht und füllt höchstens ein Formular vor.
- Einstiege sind eine API über die URL; Personendaten sind darin gewollt. Daten zum Vorausfüllen stehen im Fragment (`#`) und werden nach dem Lesen aus der Adresszeile entfernt; Kennungen wie die PIZ dürfen als Query (`?`) stehen.
- Gebaut wird mit dem ersten echten Nutzer, voraussichtlich „Patient öffnen“ bzw. „Neuanlage vorbereiten“ aus der Patienten-Domäne (TASK-001).

### Open

- Format im Fragment: einzelne Parameter oder JSON.

