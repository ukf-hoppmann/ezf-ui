# TASK-017 — Slots und Sidebar-Unterrouten

## 2026-10-01 — Vorbereitung

### Discussed

- Vorlage im alten Code, Altlasten und offene Fragen werden in TASK-015 besprochen und stehen in dessen Notizen; die Details für diesen Task kommen mit der Spec aus TASK-015.

## 2026-10-05 — Aussehen der Sidebar und Core als Host

### Discussed

- Das alte Design (SidebarLayout, NavigationBar, Theme) wurde angesehen: Sidebar 2 von 12 Spalten, Karten mit Icon und Text, gewählter Eintrag rot (secondary.main des UKF-Themes), senkrechte Trennlinie, Kopfzeile darüber. Die alten Tabs hatten keine Icons und lagen in einer schlichten Leiste.
- Das Theme (UKF-Farben) wird nachgezogen (TASK-022); Farben dürfen nicht fest gesetzt werden, nur aus dem Theme kommen.

### Decided

- Die Sidebar folgt dem alten Bild. Abweichungen: Auslassungspunkte mit Tooltip statt waagerechtem Scrollen, Mindestbreite, aria-current für den gewählten Eintrag; Einträge sind Links statt Buttons.
- Einträge in die Stelle eines Tabs des Cores brauchen kein requires.
- Die Hervorhebung nutzt secondary.main aus dem Theme; solange das Theme fehlt, erscheint die Standardfarbe.

### Open

- Tabs mit oder ohne Icon (Mockup liegt dem Projektverantwortlichen vor); ob Tabs scrollbar werden, entscheidet sich bei Bedarf und ist an einer Stelle austauschbar.

## 2026-10-05 — Umsetzung

### Discussed

- Umgesetzt nach Plan in 9 Abschnitten im Worktree TASK-017-sidebar (Test zuerst, wo der Plan es vorsah). Neu: Sidebar-Beiträge und Typen, Prüfung contribution-invalid in der Registry (checkSlots, Option coreContributions), Sidebar-Komponente mit Unterlayout, Host-Routen mit Kind-Routen im Router, Weiterleitung zum ersten Eintrag, leere Sidebar und toter Eintrag nur im Inhaltsbereich, Beispiel-Plugins example (Tab hub mit Eintrag start) und example-addon (Eintrag panel).
- Geprüft: npm test (690 Tests), Lint, Build; im Dev-Server im Browser: Weiterleitung von /example/hub zum ersten Eintrag, Sidebar mit Karten und Hervorhebung, Kopfzeile aus der Seite des Eintrags, toter Eintrag zeigt den Hinweis bei sichtbarer Sidebar. Nicht geprüft: Selenium-Test (TASK-021) und das echte Theme (TASK-022).
- Beobachtung im Dev-Server: Beim ersten Klick auf einen Eintrag, dessen Seite noch geladen werden muss, blieb die alte Ansicht kurz stehen, bevor die neue erschien. Ursache nicht untersucht; im Produktions-Build vermutlich kaum sichtbar. Als Beobachtung für EPIC-007 geeignet.
