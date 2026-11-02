# TASK-081 — ProcessBuilder: Aufteilung und Reihenfolge der Besprechung klären

## State

- Goal/Status: Reihenfolge der Themen bestätigt; Thema 1 (Anbindung) entschieden, Thema 2 ist dran (2026-11-02).
- Next step: Thema 2 besprechen: Vorlagenmodell und Backend-Vertrag.
- Open:
  - Gehört „Bestehende Vorlage bearbeiten“ (Thema 9) zum Umfang? Vorher prüfen, ob `src_old` das kann (2026-11-02)
- Decided:
  - Noch nicht ins Detail gehen; erst Themen und Reihenfolge klären (2026-11-02)
  - Reihenfolge der Themen 1 bis 10 wie im Themenplan (2026-11-02)
  - Themen sind Besprechungseinheiten, keine Tasks; Stories und Tasks werden erst nach der Besprechung geschnitten und vom Owner freigegeben (2026-11-02)
  - Eigener Haupt-Tab des Builders mit Sidebar `process-builder.<name>`, kein Slot im ProcessManager; Ziel von `EPIC-003` angepasst (2026-11-02)
  - `requires: ["process-manager"]`, vorerst keine Features (2026-11-02)
  - Nutzung wird über die Config gesteuert: wo der Builder eingeschaltet ist, darf er genutzt werden; sonst ist er nicht sichtbar. Keine Rollen (2026-11-02)
- References: `EPIC-003` (Notizen), `EPIC-002`; Altcode `src_old/Views/ProcessBuilder`, `src_old/Views/Basics/Navigation/Routes.tsx`

State confirmed after entry 2026-11-02 — Thema 1: Anbindung ans System (da14ae83cbb9)

## 2026-11-02 — Themenplan

### Discussed

- `EPIC-003` hat noch keine Kinder. `src_old/Views/ProcessBuilder` ist etwa 4300 Zeilen groß. Die Formular-Engine des ProcessManagers (`FormView`, Feldtyp-Register, `ProcessTreeView`, `validateForm`) ist bereits öffentliche API und kann für die Vorschau genutzt werden.
- Der ProcessManager hat noch keinen Slot für Unterrouten; nach `migration` 3.2 entsteht er mit dem ersten echten Nutzer, also dem Builder.
- Für Drag & Drop wäre `@dnd-kit` nötig; eine neue Abhängigkeit braucht die Freigabe des Owners (Regel 9).

Vorgeschlagene Themen, in der Reihenfolge der Besprechung (jedes Thema baut auf den Entscheidungen davor auf):

1. **Anbindung ans System:** Plugin `process-builder`, Manifest, Features, Slot im ProcessManager, Name der Unterroute. Entscheidet, wie der Rest eingehängt wird.
2. **Vorlagenmodell und Backend-Vertrag:** Aufbau der Vorlage im Frontend, Speichern (Namensbildung, Fehlerantwort), Neuladen der Vorlagenliste des ProcessManagers. Entscheidet, was die Editor-Themen speichern müssen.
3. **Arbeitszustand und URL:** Wo der Entwurf lebt, was in der URL steht, Schutz vor Datenverlust. Gilt für alle Editor-Themen.
4. **Editor für Formulare und Felder:** Feldtypen, Optionen je Feldtyp, Bearbeitung eines Formulars.
5. **Auswahlpanel und Drag & Drop:** neue Felder und Formulare hinzufügen, Reihenfolge ändern; Entscheidung zu `@dnd-kit`.
6. **Unterformulare im Builder:** Unterformular-Felder anlegen, hineinwechseln, zurückkehren.
7. **Vorschau:** Vorlage mit der Engine des ProcessManagers prüfen; welche Teile er dafür zusätzlich öffentlich machen muss.
8. **Entfernte Elemente:** entfernte Formulare und Felder anzeigen und wiederherstellen.
9. **Bestehende Vorlage bearbeiten:** erst prüfen, ob `src_old` das konnte; dann entscheiden, ob es zum Umfang gehört.
10. **Altlasten:** gesammelte Funde aus `src_old` (`migration` 2.2) dem Owner zur Entscheidung vorlegen. Läuft mit den Themen 2 bis 5 mit und wird dort entschieden.

Aus den Themen werden voraussichtlich eine Story „Vorlage anlegen und speichern“ (Themen 1 bis 5 als Tasks) und je eine Story für 6, 7, 8 und gegebenenfalls 9.

### Decided

- Noch nicht ins Detail gehen; zuerst Themen und Reihenfolge klären.

### Open

- Ob Reihenfolge und Schnitt so passen.
- Ob Thema 9 zum Umfang gehört.

## 2026-11-02 — Reihenfolge und Vorgehen

### Discussed

- Ob die Themen des Themenplans schon Tasks sind oder ob die Tasks erst nach der Besprechung geschnitten werden.
- Empfehlung: erst nach der Besprechung schneiden. Die Themen 1 bis 3 liefern für sich nichts Sichtbares und sind damit keine Tasks nach den Regeln der Zerlegung; die Entscheidungen (Zustand, Drag & Drop, Laden bestehender Vorlagen) verändern die Größe der Tasks.

### Decided

- Open from 2026-11-02 (Reihenfolge) resolved: Die Reihenfolge der Themen 1 bis 10 bleibt wie im Themenplan.
- Die Themen werden in diesem Task besprochen, je Thema ein Eintrag. Nach den Themen 1 bis 5 folgt der Vorschlag der Story „Vorlage anlegen und speichern“ mit Spec und Tasks, die Themen 6 bis 9 bekommen eigene Stories. Der Owner gibt jeden Vorschlag frei, bevor etwas angelegt wird.

### Open

- Thema 9 (bestehende Vorlage bearbeiten): erst den Altcode prüfen, dann entscheiden.

## 2026-11-02 — Thema 1: Anbindung ans System

### Discussed

- In `src_old` war der Builder ein eigener Haupt-Tab „Builder“ (`/ProcessBuilder`), dort mit `disabled: true` abgeschaltet.
- Das Ziel von `EPIC-003` (vom 2026-09-28, vor den Navigationsregeln) sah eine Unterroute an einem Slot des ProcessManagers vor. Einen Sidebar-Slot gibt es nur zu einem Haupt-Tab mit Sidebar; der ProcessManager hat keinen eigenen Tab, er hängt sich in `patient.details` und `patient.overview` ein. Vorlagen gehören zu keinem Patienten, die Patienten-Sidebars passen nicht.
- 1.1 Ort in der Navigation:
  - A: eigener Haupt-Tab des Builders mit Sidebar `process-builder.<name>`. Pro: wie `src_old`, der Builder bringt alles selbst mit, ohne Builder ist nichts zu sehen. Contra: Ziel von `EPIC-003` muss angepasst werden.
  - B: der ProcessManager bekommt einen Tab „Vorlagen“ mit Slot `process-manager.templates`. Pro: entspricht dem alten Ziel. Contra: der ProcessManager hat dort nichts Eigenes; ohne Builder zeigt der Tab nach Regel 4.4 den Hinweis für eine leere Sidebar, abschalten ginge nur über ein zusätzliches Feature.
  - Empfehlung: A.
- 1.2 Abhängigkeit und Features: `requires: ["process-manager"]` für Engine, Typen und Vorlagenliste; `patient` ist damit indirekt nötig. Features erst, wenn ein Teil (z. B. Vorschau) einzeln abschaltbar sein soll. Empfehlung: so übernehmen.
- 1.3 Wer darf den Builder nutzen: Rollen gibt es weder im Core noch in `src_old`.
  - a: Steuerung über die Config (der Builder ist nur dort aktiv, wo er eingeschaltet ist).
  - b: Rechte je Benutzer über Rollen aus Keycloak im Core, ein eigenes größeres Thema.
  - Empfehlung: a jetzt, b später vormerken.

### Decided

- 1.1: A. Eigener Haupt-Tab des Builders mit Sidebar `process-builder.<name>`. Ziel von `EPIC-003` entsprechend angepasst (Eintrag in den Notizen von `EPIC-003`). B verworfen, weil der Tab ohne Builder leer wäre.
- 1.2: `requires: ["process-manager"]`, vorerst keine Features.
- 1.3: a. Wo der Builder in der Config eingeschaltet ist, darf er genutzt werden; wer ihn nicht nutzen darf, sieht ihn nicht. b (Rollen) wird nicht verfolgt.

### Open

- Name des Tabs und der Sidebar-Einträge folgt mit den Editor-Themen.
