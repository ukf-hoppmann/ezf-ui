# TASK-059 — Registry filtert Beiträge nach Feature, Startseitenregel

Konzept: Spec von TASK-056, Regeln 3.6 und 4.4. Voraussetzung: TASK-058 (`ActivePlugin.features`).

## Stand heute

- `ContributionBase` (`src/core/plugins/types.ts`) kennt kein Feature. `checkContributions.ts` prüft Name, Titel, Icon, Seite, Layout; `checkDefinition.ts` prüft die Definition und kennt das Manifest nicht.
- `createPluginRegistry` prüft Slots (`checkSlots`) gegen die Beiträge der schon registrierten Plugins und legt `definition` unverändert in `ActivePlugin` ab.
- Der Router (`createAppRouter.tsx`) liest nur `registry.active()`: `collectMainEntries` und `collectSidebarEntries` (`order.ts`). Die erste Sidebar-Seite ist `ordered[0]`, ohne Eintrag zeigt `EmptySidebar` einen Hinweis und warnt im Log. Die Start-Tab-Wahl macht `resolveStart`. `resolveView` liefert für unbekannte Pfade `not-found`.

Weil der Router nur die aktive Beitragsliste sieht, genügt es, inaktive Beiträge vorher aus `ActivePlugin.definition.contributions` zu nehmen: Sidebar, Route, Startseite und Reihenfolge folgen von selbst.

## Soll

1. **Typ und Prüfung:** `ContributionBase.feature?: string`. `checkContributions` prüft kebab-case. `checkDefinition` bekommt die deklarierten Features des Plugins (aus dem Manifest) und lehnt einen Beitrag mit einem nicht deklarierten Feature ab (`definition-invalid`, Meldung nennt Beitrag und Feature).
2. **Filtern:** `createPluginRegistry` speichert in `ActivePlugin.definition` eine Kopie, deren `contributions` nur Beiträge ohne `feature` oder mit aktivem Feature enthalten. Der Rest der Definition bleibt gleich.
3. **Slot-Prüfung auf den ungefilterten Beiträgen:** Ein Plugin, das einen Eintrag in die Sidebar eines Hosts hängt, ist nicht `failed`, nur weil das Feature des Hosts aus ist. `checkSlots` läuft gegen die ungefilterte Liste und unterscheidet "der Slot existiert nirgends" (Programmierfehler, `contribution-invalid`, wie heute) von "der Slot gehört zu einem abgeschalteten Feature". Im zweiten Fall entfällt nur der Eintrag, das Plugin bleibt aktiv (Regel 3.4). Der Fall wird mit `warn` ins Log geschrieben (Aktion `activate-plugin`, nennt Plugin, Eintrag, Host und Feature), damit man ihn findet; in der UI gibt es keinen Hinweis, denn der Nutzer erwartet, dass der Eintrag fehlt. `warn`, weil nur ab diesem Level ans Backend gesendet wird (entschieden).
4. **Startseite:** keine Änderung nötig; die erste verbleibende Sidebar-Seite ist die Startseite (Regel 4.4). Ein Test hält das fest. Config-Einträge unter `navigation`, die einen inaktiven Beitrag nennen, laufen in die bestehende Warnung `skipped` (nur im Entwicklungsmodus).
5. **Hauptnavigationspunkt:** Ein Tab, dessen eigene Seite zu einem inaktiven Feature gehört, entfällt (er wird gefiltert wie jeder Beitrag). Ein Tab mit Sidebar bleibt auch dann, wenn die Features alle seine Einträge entfernt haben, und zeigt wie heute den Hinweis `EmptySidebar` samt Warnung im Log; so fällt die Fehlkonfiguration auf (entschieden). Keine Änderung am Router nötig.
6. **URL:** Der Pfad eines inaktiven Features führt zu `not-found` (entschieden). Features ändern sich nicht zur Laufzeit (Registry ist nach dem Start unveränderlich); eine geänderte Config gilt nach dem Neuladen.

## Tests

`createPluginRegistry.features.test.ts` (Filter, Slot-Prüfung, unbekanntes Feature im Beitrag), `checkContributions.test.ts`, `checkDefinition.test.ts`, `createAppRouter.sidebar.test.tsx` (Startseite, Tab entfällt, URL des inaktiven Features), `resolveView`-Fall. Beispiel für die Tests: Plugin `example` mit zwei Features oder eigenes Test-Plugin.

## Betroffene Dateien

`types.ts`, `checkContributions.ts`, `checkDefinition.ts`, `createPluginRegistry.ts`, ggf. `createAppRouter.tsx`/`order.ts`, Techdocs `interfaces.md` (Beitrag, `feature`) und `architecture.md`.

## Offene Fragen

Keine; alle drei Fragen sind entschieden (Tab mit leerer Sidebar bleibt mit Hinweis, URL eines abgeschalteten Features führt zu `not-found`, Einträge in den Slot eines abgeschalteten Hosts entfallen mit Warnung im Log).
