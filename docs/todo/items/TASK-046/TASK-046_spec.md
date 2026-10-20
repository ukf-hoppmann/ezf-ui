# TASK-046 — Spec: Kontext-Parameter im Core

Grundlage: Protokoll von TASK-001 (Thema C, 2026-10-20) und die Spec von
STORY-006. Freigegeben mit der Story-Spec am 2026-10-20, einschließlich des
Regelwortlauts.

## Ausgangslage

Query-Parameter gehören heute der Seite, die sie liest; der Core wertet sie
nicht aus und nimmt sie bei Umleitungen nicht mit
(`docs/techdocs/interfaces.md`, Abschnitt URLs; entschieden in TASK-015 mit
dem Vermerk „bei Bedarf neu angehen“). Pfade baut immer der Core
(`viewPath`); Tabs (`AppFrame`), Sidebar (`Sidebar`) und Umleitungen
(`createAppRouter`: Startansicht, erster Eintrag einer Sidebar) bauen Links
ohne Query. Der erste Bedarf ist `piz` des Plugins `patient` (TASK-047).

## Zwei Arten von Parametern

| Art | Beispiel | Besitzer | Beim Wechsel der Ansicht |
|---|---|---|---|
| Kontext-Parameter | `piz` | genau ein Plugin, in seiner Definition erklärt | der Core nimmt ihn mit |
| Ansichts-Parameter | `formId`, Filter | die Seite, die ihn liest | fällt weg (wie bisher) |

## Was der Core bekommt

1. **Erklären:** Die Plugin-Definition bekommt ein Feld für die
   Kontext-Parameter des Plugins (Liste von Namen, z. B. `["piz"]`). Der Core
   kennt nur die Namen, nicht ihre Bedeutung.
2. **Ein Besitzer je Name:** Erklären zwei aktive Plugins denselben Namen,
   oder erklärt ein Plugin einen Namen des Core (heute `lng`), ist das ein
   Fehler der Definition: `failed` wie bei doppelten Beiträgen, mit einer
   englischen Meldung, die Namen und Plugins nennt. Wo die Prüfung sitzt
   (`checkDefinition` für die Form, Registry für Doppelungen zwischen
   Plugins), legt der Umsetzungsplan fest. Namen sind kebab-case oder einfache
   Kleinbuchstaben; keine Präfixe mit der Plugin-ID.
3. **Mitnehmen:** Tabs, Sidebar-Einträge und Umleitungen übernehmen die
   erklärten Kontext-Parameter aktiver Plugins aus der aktuellen Adresse.
   Ansichts-Parameter und Parameter inaktiver Plugins fallen weg; `lng`
   behält sein bisheriges Verhalten.
4. **Links aus Plugins:** Der Core bietet über `src/core/index.ts` einen Weg,
   Links auf Ansichten samt der aktuellen Kontext-Parameter zu bauen (z. B. ein
   Hook neben `viewPath`) und dabei einzelne Kontext-Parameter zu setzen oder
   zu entfernen. Plugins setzen Kontext-Parameter anderer Plugins nie selbst,
   sondern über deren öffentliche API.

Namen des Feldes und des Hooks legt der Umsetzungsplan fest.

## Architekturregeln

In `docs/development/architecture.md`, Wortlaut wie freigegeben:

> **4.3** The path of a URL selects the view only. Query parameters are either
> view parameters or context parameters. A view parameter belongs to the page
> that reads it and is dropped when the view changes. A context parameter is
> declared by exactly one plugin in its definition; `core` carries it over on
> every navigation without interpreting it. Only its owner reads and sets a
> context parameter; others use the owner's public API.

> **3.1** (Ergänzung der Aufzählung) … route and slot contributions, slots it
> provides, **context parameters it owns**, i18n resources, optional settings
> schema.

Enforced by: Prüfung der Definition (doppelte Namen) und Unit-Tests des
Mitnehmens; eine mechanische Prüfung, dass nur der Besitzer einen
Kontext-Parameter liest, ist nicht vorgesehen.

Im Scope `migration` bekommt der Altbefund „Views jump to other views by
building paths by hand …“ den Zusatz: Pfade baut der Core, Kontext setzt sein
Besitzer (Regel 4.3).

## Techdocs

- `docs/techdocs/interfaces.md`, Abschnitt URLs: Kontext- und
  Ansichts-Parameter, das neue Feld der Definition, der Hook für Links.
- `docs/techdocs/architecture.md`: Zeile in der Entscheidungstabelle mit
  Verweis auf die Notizen von TASK-001.

## Nachweis

Die Abschlusskriterien von TASK-046 (Vitest). Für die Tests reichen
Test-Plugins in `tests/`; das Beispiel-Plugin bekommt keinen Kontext-Parameter
(Scope `migration`, Regel 3.2).
