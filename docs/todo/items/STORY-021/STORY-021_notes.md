# STORY-021 — Navigation: Aufbau der Routen und Einhängepunkte neu denken

## State

- Goal/Status: 2026-11-05 Neusortierung umgesetzt und bestätigt (TASK-119); alle Abschlusskriterien erfüllt, Story wartet auf Bestätigung.
- Next step: 2026-11-05 Owner bestätigt die Story.
- Open:
  - 2026-11-05 Themen 3–6 nicht besprochen; bei Bedarf später eigene Besprechung.
- Decided:
  - 2026-11-05 Haupt-Tabs gehören grundsätzlich den Plugins (Option A), Übersicht hält core.
  - 2026-11-05 Tab Details entfällt; Übersicht vorerst nur mit Patienten; Übersicht mit Kopfbereich und Sidebar.
  - 2026-11-05 Einhängepunkt bleibt im Plugin-Code, nicht in der Konfiguration.
  - 2026-11-05 Tab Prozesse heißt `processes`; keine Weiterleitung alter Adressen; Builder-Eintrag heißt „Builder“.
  - 2026-11-05 TASK-119 umgesetzt und bestätigt.
- References: 2026-11-05 TASK-119, Merge d0f1615a, Scope plugins Regel 1.1 und 2, Schnittstelle navigation, STORY-017.

State confirmed after entry 2026-11-05 — Abschlussprüfung der Story (19abb9151e15)

## 2026-11-05 — Ist-Stand und Themenplan

### Discussed

- Ist-Stand (Regel 2 im Scope plugins, Schnittstelle navigation): zwei Ebenen. Ebene 1 = Haupt-Tabs im Slot `core.main`, jedes Plugin darf beliebig viele anlegen. Ebene 2 = Sidebar eines Tabs, Slot `<host-id>.<tab-name>`, gehört dem Plugin, das den Tab anlegt; andere Plugins hängen sich nur mit `requires` auf den Host ein.
- Heutige Belegung: `patient` legt die Tabs `overview` (Einträge: `patient/patients`, `process-manager/process-overview`) und `details` (Eintrag: `process-manager/processes`) an; `process-builder` legt den Tab `templates` mit Eintrag `editor` an (Vorschlag aus STORY-017). Dazu Beispiel-/Layout-Plugins für Tests.
- Pfade: `/<owner>/<name>` für Tabs ohne Sidebar, `/<host-id>/<tab>/<owner>/<name>` für Sidebar-Einträge, z. B. `/patient/details/process-manager/processes`. Reihenfolge und Startansicht aus `navigation` in `plugins.json`.
- Weitere Einhängepunkte heute: Kopfbereich der Seite (`usePageHeader`), App-Menü nur mit core-Einträgen.
- Themenplan: (1) Wem gehören die Haupt-Tabs – Plugins oder core/Konfiguration? (2) Wie sehen die Pfade aus (Plugin-IDs in der URL, Länge, Stabilität)? (3) Wie viele Ebenen – reicht Tab + Sidebar, oder braucht es eine dritte (z. B. Unterseiten im Builder)? (4) Welche Einhängepunkte gibt es außerhalb der Navigation (App-Menü, Kopfbereich, Bereiche innerhalb einer Seite)? (5) Konfiguration: Reihenfolge, Startansicht, später pro Nutzer. (6) Folgen für den Builder und die bestehenden Plugins.

### Open

- Themen 1–6 alle offen; Start mit Thema 1.

## 2026-11-05 — Thema 1: Wem gehören die Haupt-Tabs

### Discussed

- Kernfrage: Tabs gehören heute dem anlegenden Plugin; gemeinsame Bereiche mehrerer unabhängiger Plugins bräuchten ein eigenes Host-Plugin, und die Tab-Leiste wächst mit jedem Plugin.
- Option A – Plugins besitzen ihre Tabs (wie heute): einfach, kein Umbau; Nachteil: viele Tabs, gemeinsame Bereiche nur über Host-Plugin.
- Option B – core gibt feste Bereiche vor (z. B. Patienten, Auswertung, Verwaltung), Plugins hängen nur Einträge ein: ruhige Leiste; Nachteil: core braucht Fachwissen.
- Option C – Bereiche in `plugins.json` festgelegt: am flexibelsten; Nachteil: am aufwendigsten, Fehlkonfiguration lässt Einträge verschwinden.
- Empfehlung Claude: Mischung A+B (Plugins behalten eigene Tabs, core stellt zusätzlich einen Bereich „Verwaltung“ bereit).

### Decided

- Option A: Es bleibt beim heutigen Modell (Plugins besitzen ihre Tabs). Grund (Owner): Der Konflikt gemeinsamer Bereiche tritt derzeit nicht auf; erst angehen, wenn er tatsächlich entsteht.
- Schwerpunkt der Story (Owner): Es geht zunächst nur darum, die Navigation neu zu sortieren.

### Open

- Abgelehnt vorerst: Mischung A+B und Option B/C – erst bei einem echten Konflikt wieder aufgreifen.
- Themenplan wird auf den Schwerpunkt Neusortierung ausgerichtet: als Nächstes Zielbild der Sortierung (welche Tabs, welche Einträge, Reihenfolge, Startansicht) vom Owner erfragen; Themen 2–6 nur, soweit die Neusortierung sie berührt.

## 2026-11-05 — Zielbild der Neusortierung

### Discussed

- Zielbild Owner: bisherige Routen auflösen, Routen nach Plugin sortieren. Tab „Übersicht“ (darf von core gehalten werden, Owner: „A & C“ aus Thema 1). Tab „Prozesse“ mit den Einträgen Prozesse, Prozessübersicht, Builder. Keine Änderung der Struktur, nur Umhängen.
- Frage Owner: ist das reine Konfiguration? Antwort Claude: nein. `navigation` in `plugins.json` legt nur Reihenfolge innerhalb eines Slots und die Startansicht fest; in welchen Slot (Tab) ein Eintrag gehört, steht im Feld `slot` der Contribution im Plugin-Code. Umhängen heißt also: Contributions in den Plugins ändern (kleiner Code-Umbau), Navigations-Mechanik bleibt unverändert.
- Machbarkeit: core kann schon heute eigene Contributions (Tabs mit Sidebar) mitbringen (`coreContributions`); Einträge in einen core-Host brauchen kein `requires`. Tab „Prozesse“ gehört natürlicherweise `process-manager` (Slot `process-manager.processes`); `process-builder` hat `process-manager` bereits in `requires`, darf also dort einhängen.
- Vorschlag Claude: Übersicht = core-Tab mit Sidebar-Slot `core.overview`, `patient` hängt „Patienten“ ein. Prozesse = Tab von `process-manager` mit Einträgen `process-manager/processes`, `process-manager/process-overview`, `process-builder/editor`. Bisherige Tabs `patient/overview`, `patient/details` und `process-builder/templates` entfallen.

### Open

- Was passiert mit dem Tab „Details“ (heute nur Eintrag Prozesse) – entfällt er?
- Was gehört außer „Patienten“ in die Übersicht?
- Hält core die Übersicht als Tab mit Sidebar (Vorschlag) oder als einfache Seite ohne Sidebar?

## 2026-11-05 — Zielbild: offene Punkte und Ort der Änderung

### Discussed

- Frage Owner: Wo genau wird der Einhängepunkt geändert – ist das nicht nur ein JSON-Eintrag? Antwort Claude: Der Einhängepunkt ist das Feld `slot` der Contribution in der Plugin-Definition (`src/plugins/<id>/index.ts`, TypeScript). `plugin.json` enthält nur `requires` und `features` (Regel 1.1 Scope plugins: Manifest nur Daten, Contributions in der Definition), `plugins.json` nur Reihenfolge und Startansicht. Pro Eintrag ist es eine Zeile, aber im Code.
- Betroffene Stellen: `src/app/coreContributions.ts` (heute leer; neuer Tab Übersicht), `src/plugins/patient/index.ts` (zwei Tabs raus, Eintrag Patienten nach `core.overview`), `src/plugins/process-manager/index.ts` (neuer Tab Prozesse, beide Einträge in den eigenen Slot), `src/plugins/process-builder/index.ts` (Tab `templates` raus, Editor in den Slot von process-manager), `src/plugins/process-manager/OverviewTable.tsx` (Link auf Prozesse nennt den Host `patient/details`), i18n-Titel, Tests und Testhelfer mit den alten Pfaden, Schnittstellen- und Technikdoku (Slots `patient.details`/`patient.overview` sind als Einhängepunkte dokumentiert).
- Alternative: Einhängepunkt per Konfiguration überschreibbar machen. Nachteil: der Host-Check über `requires` greift dann erst zur Laufzeit, Plugins wissen nicht mehr, wo ihre Seiten liegen (Links wie in `OverviewTable`), Regeländerung nötig. Empfehlung Claude: nicht jetzt.

### Decided

- Tab „Details“ entfällt (Owner).
- Übersicht enthält vorerst nur „Patienten“; weitere Einträge vielleicht später (Owner).
- Übersicht ist ein core-Tab mit Kopfbereich und Sidebar; die Sidebar listet die Einträge (Owner).

### Open

- Owner: Umsetzung im Code (Zeile `slot` pro Eintrag) akzeptiert, oder Einhängepunkt per Konfiguration gewünscht?
- Thema 2 (Pfade) berührt: z. B. `/process-manager/processes/process-manager/processes` – Name des Tabs Prozesse.

## 2026-11-05 — Einhängepunkt im Code oder per Konfiguration

### Discussed

- Optionen: (a) Einhängepunkt bleibt das Feld `slot` in der Plugin-Definition (Code); (b) per `plugins.json` überschreibbar. Gegen (b): Host-Prüfung über `requires` erst zur Laufzeit, Plugins kennen den Ort ihrer Seiten nicht mehr sicher (Links), Regeländerung nötig. Empfehlung Claude: (a).

### Decided

- (a) Einhängepunkt bleibt im Code; Umsortieren ist ein kleiner Code-Umbau (Owner).

### Open

- Thema 2 (Pfade), soweit berührt: URL-Form A bleibt (jeder Pfadteil beginnt mit der ID des Beitragenden). Offen: Name des Tabs Prozesse; Umgang mit alten Adressen.

## 2026-11-05 — Name des Tabs Prozesse und alte Adressen

### Discussed

- Tab-Name: A `processes` (passt zum Titel, Pfad doppelt: `/process-manager/processes/process-manager/processes`); B anderer Tab-Name, z. B. `workspace` (klarere Trennung Tab/Eintrag); C Eintrag umbenennen, z. B. `process-list` (abgeraten: `processes` steckt in Tests, Links, Doku). Empfehlung Claude: A.
- Alte Adressen: A keine Weiterleitung (Stand noch nicht im Einsatz, kaum echte Lesezeichen); B Umleitungen alter Pfade (neuer Baustein der Navigation). Empfehlung Claude: A.

### Decided

- Tab heißt `processes` (Owner, Option A).
- Keine Weiterleitung alter Adressen; alte Pfade zeigen „Diese Seite gibt es nicht.“ (Owner, Option A). Umleitungen erst, wenn ein Umbau tatsächlich genutzte Adressen bricht.

### Open

- Umbau als Task unter STORY-021 vorschlagen und freigeben lassen; Titel des Builder-Eintrags („Builder“ statt „Editor“?) klären.

## 2026-11-05 — Umbau-Task freigegeben

### Discussed

- Vorschlag Claude: ein Task für den gesamten Umbau (die Änderungen hängen voneinander ab), erforderlich für die Story; Titel des Builder-Eintrags „Builder“ statt „Editor“, Pfadname bleibt `editor`.

### Decided

- Task TASK-119 freigegeben und angelegt, Builder-Eintrag heißt „Builder“ (Owner).

### Open

- Themen 3–6 nicht berührt; ob sie in dieser Story noch besprochen werden, entscheidet der Owner.

## 2026-11-05 — Abschlussprüfung der Story

### Discussed

- TASK-119 umgesetzt, gemergt (d0f1615a) und vom Owner nach Sichtprüfung bestätigt.
- Kriterium 1 erfüllt: Besprechung und Entscheidungen stehen in diesen Notizen. Kriterium 2 erfüllt: Die Architekturregeln selbst blieben unverändert; die Zuständigkeitstabelle im Scope plugins ist angepasst (Einhängepunkte von patient entfallen, `process-manager.processes` neu), Schnittstellen- und Techdoku nachgezogen. Kriterium 3 erfüllt: Der nötige Umbau war TASK-119, freigegeben und abgeschlossen.
- Themen 3–6 des ursprünglichen Plans (weitere Ebenen, Einhängepunkte außerhalb der Navigation, Konfiguration pro Nutzer, Folgen über die Neusortierung hinaus) wurden auf Wunsch des Owners nicht besprochen; Schwerpunkt war die Neusortierung.

### Decided

- TASK-119 abgeschlossen (Owner).

### Open

- Owner: Story bestätigen; Themen 3–6 bei Bedarf später als eigene Besprechung.
