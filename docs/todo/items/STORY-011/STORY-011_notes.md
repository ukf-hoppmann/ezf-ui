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


## 2026-10-20 — Stand aus der Klärung von STORY-006 (TASK-001)

### Discussed

- Die Patientendaten liegen nicht im Core, sondern im Plugin `patient` (STORY-006). Einstiege rund um den Patienten meldet also `patient` an, nicht der Core.
- In TASK-001 (Thema C) ist entschieden: Der aktuelle Patient steht als `?piz=` in der URL, die URL ist die Wahrheit. Ein einfacher Link auf eine Ansicht von `patient` mit `?piz=` öffnet damit schon einen Patienten; ein eigener Einstieg „Patient öffnen“ ist nur nötig, wenn die innere Adresse für andere Tools stabil verborgen bleiben soll.

### Decided

- Der alte Einstieg `?newPatient=true&firstName=…&lastName=…&piz=…&sex=…&dob=…` wird beim Neubau von `patient` nicht übernommen; „Neuanlage vorbereiten“ kommt, wenn ein Tool sie braucht, über diese Story. Entscheidung des Projektverantwortlichen am 2026-10-20.
