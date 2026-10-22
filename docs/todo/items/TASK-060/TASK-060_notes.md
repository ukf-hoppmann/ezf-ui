# TASK-060 — Hook useFeature im Core

## State

Spec steht (TASK-060_spec.md), keine offenen Fragen. Entschieden: useFeature(feature) liest die Plugin-Id aus einem eigenen PluginIdContext, den PageHost setzt; nur das eigene Plugin ist abfragbar; ein nicht deklariertes Feature liefert false mit einmaliger Warnung. Umsetzung nicht begonnen.

State confirmed after entry 2026-10-22 — Unbekanntes Feature im Hook (f75d844927df)

## 2026-10-22 — Prüfung vor der Umsetzung

### Discussed

- Prüfung des Ist-Stands vor der Umsetzung (2026-10-22): Code durchgesehen, Spec angelegt. Die Plugin-Id steht schon im Ursprungs-Kontext (LoggerOriginContext), den PageHost setzt.

### Open

- Plugin-Id aus dem Ursprungs-Kontext oder eigener PluginIdContext?
- Unbekanntes Feature im Hook: false mit einmaliger Warnung (Empfehlung) oder Fehler?

## 2026-10-22 — Woher kennt useFeature das Plugin

### Discussed

- Klarstellung: useFeature(feature) fragt, ob ein Feature des eigenen Plugins an ist (true/false); was false bedeutet (Button weg, ausgegraut, Bereich ausgeblendet), entscheidet die Komponente. Der Hook liest das aufgelöste Ergebnis (TASK-058), nicht die rohe Config (Regel 6.3).
- A: Ursprungs-Kontext des Loggings. B: eigener PluginIdContext, den PageHost setzt. C: jedes Plugin erzeugt seinen Hook mit seiner Id. D (Idee des Owners): Aufruf mit Plugin-Id, useFeature("process-manager.table"); einfachste Umsetzung, aber fremde Features wären abfragbar und die Regel nur noch Konvention; kopierte Komponenten behalten die alte Id.

### Decided

- B (Owner): eigener PluginIdContext, den der Core setzt; der Aufrufer nennt nur den Feature-Namen. Dadurch kann nur das eigene Plugin fragen (Regel 3.6) und eine kopierte Komponente passt sich dem neuen Plugin an.

### Open

- Unbekanntes Feature im Hook: false mit einmaliger Warnung (Empfehlung) oder Fehler?

## 2026-10-22 — Unbekanntes Feature im Hook

### Discussed

- Beispiel: Manifest deklariert overview-table, die Komponente fragt useFeature("overview-tabel").
- A: false mit einmaliger Warnung im Log. B: Fehler (Seite bricht ab). C: wie A, im Entwicklungsmodus ein Fehler.

### Decided

- A (Owner, Empfehlung übernommen): false und eine einmalige Warnung; passt zur Grundregel, dass Features lieber versehentlich aus als versehentlich an sind.
