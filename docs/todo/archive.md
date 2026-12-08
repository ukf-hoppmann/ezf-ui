

- `TASK-139` **Layouts füllen das Fenster, Inhalte übernehmen die Größe des Elternbereichs**
  - Uid: 91abba8c-2336-4bfe-8ea5-6f7335383120.
  - Type: Task.
  - Parent: `EPIC-001`.
  - Required for parent: No.
  - Status: Completed.
  - Created: 2026-12-08.
  - Priority: Normal.
  - Dependencies: None.
  - Goal: `RootLayout` und `SubLayout` (Header, Sidebar, Inhaltsbereich)
    füllen zusammen genau die Fensterhöhe. Der Inhaltsbereich ist damit ein
    Bereich mit bekannter Breite und Höhe; Seiten und Tabellen übernehmen die
    Größe ihres Elternelements (`flex: 1`, `height: 100%`, `maxHeight: 100%`)
    und rechnen keine Höhe mehr selbst aus. Heute rechnen Tabelle (`80vh`),
    Sidebar und Prozessansicht (`useViewportMaxHeight`) und der
    Builder-Editor (`useFillViewportHeight`) jeweils für sich, und die
    Patiententabelle lässt unten Platz frei und zwingt zum Scrollen.
  - Completion criteria: 1. `RootLayout` hat die Höhe des Fensters (`100dvh`);
    `SubLayout` verteilt sie auf Header und Zeile aus Sidebar und Inhalt;
    nichts davon scrollt das ganze Fenster, nur der Inhaltsbereich (und die
    Sidebar bei langer Liste) scrollt in sich.
    2. Die Patiententabelle und die Prozessübersicht reichen bis zum unteren
    Rand des Inhaltsbereichs, ohne dass die Seite scrollt; die Seitenleiste
    der Tabelle (Seitengröße, Blättern) steht am unteren Rand.
    3. `ProcessView` (Baum und Formular) und der Builder-Editor übernehmen die
    Höhe des Inhaltsbereichs; `useViewportMaxHeight` und
    `useFillViewportHeight` sind entfernt, ebenso das feste `80vh` der
    Tabelle.
    4. Seiten ohne Füllbedarf (`FilterPage`, Beispiel- und Layout-Plugins) und
    der Login bleiben unverändert benutzbar; bei kleinem Fenster scrollt der
    Inhaltsbereich statt dass Inhalt abgeschnitten wird.
    5. Im Browser geprüft (Screenshots in mehreren Fenstergrößen, Hell und
    Dunkel, mit und ohne Banner); Tests, Interface-Docs und Techdocs sind
    aktuell.
  - Summary: Die Layouts füllen das Fenster, und Tabellen und Seiten nehmen
    einfach die Größe ihres Bereichs, statt sie selbst zu berechnen.
  - Resolution: Vom Projektinhaber bestätigt am 2026-12-08; die Architekturregel 8
    (Scope `core`) ist freigegeben; Release als Patch.
