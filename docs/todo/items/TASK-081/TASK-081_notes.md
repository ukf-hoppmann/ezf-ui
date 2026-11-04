# TASK-081 — ProcessBuilder: Aufteilung und Reihenfolge der Besprechung klären

## State

- Goal/Status: Abgeschlossen: alle Entscheidungen stehen in den Specs von `STORY-016` bis `STORY-020`; vom Owner bestätigt (2026-11-04).
- Next step: Umsetzung beginnt mit `TASK-091` und `TASK-093`; Routen werden in `NEW-routen-neu-denken` besprochen.
- Open:
- Decided:
  - `src_old` ist nur Vorlage für die Funktionen; der Builder wird neu geplant, ohne Altlasten nachzuziehen (2026-11-03)
  - Noch nicht ins Detail gehen; erst Themen und Reihenfolge klären (2026-11-02)
  - Reihenfolge der Themen 1 bis 10 wie im Themenplan (2026-11-02)
  - Themen sind Besprechungseinheiten, keine Tasks; Stories und Tasks werden erst nach der Besprechung geschnitten und vom Owner freigegeben (2026-11-02)
  - Eigener Haupt-Tab des Builders mit Sidebar `process-builder.<name>`, kein Slot im ProcessManager; Ziel von `EPIC-003` angepasst (2026-11-02)
  - `requires: ["process-manager"]`, vorerst keine Features (2026-11-02)
  - Nutzung wird über die Config gesteuert: wo der Builder eingeschaltet ist, darf er genutzt werden; sonst ist er nicht sichtbar. Keine Rollen (2026-11-02)
  - Bestehende Vorlagen öffnen und bearbeiten gehört zum Umfang; Thema 9 geht in die erste Story auf (2026-11-02)
  - Änderungen an benutzten Vorlagen wie in `src_old`: umbenennen, umsortieren, entfernen = deaktivieren, Neues hinzufügen; Feldtyp bleibt fest (2026-11-02)
  - Namen von Formularen und Feldern werden aus Prozessname und Labels mit einem geschützten Trenner gebildet; der Trenner darf in keinem Label vorkommen (2026-11-02)
  - Trenner in der Config des Plugins einstellbar (Standard `|$|`); er wird bei der Eingabe von Prozessname und Labels gesperrt und beim Speichern geprüft (2026-11-02)
  - Beim Speichern prüft die UI, dass alle Namen eindeutig und keine Labels leer sind, und zeigt sonst einen Fehler; das Backend prüft zusätzlich (2026-11-02)
  - Namen sind Pfade, eindeutig im Projekt, und werden bei jedem Speichern aus den aktuellen Labels neu gebildet; das Backend ordnet über IDs zu (2026-11-02)
  - Ein Unterformular heißt im Builder wie sein Subformular-Feld und hat kein eigenes Label-Feld; sein `form_label` ist das Label des Feldes, der Namensteil bleibt `<Feld-Label>_child_form` (2026-11-03)
  - Der Entwurf der Vorlage lebt lokal in der Builder-Seite, nicht im Store und nicht im Browser-Speicher (2026-11-03)
  - Ansichts-Parameter `template` (`<process_id>` oder `new`, nach dem ersten Speichern die ID) und `form` (`form_id`, auch für Unterformulare); kein Navigationsstapel (2026-11-03)
  - Warnung vor Datenverlust über den Datenverlust-Schutz des Core (`useUnsavedChanges` mit `scope: "query"`); Formularwechsel in derselben Vorlage über `useNavigateUnguarded()` ohne Frage; kein eigener Schutz im Builder (2026-11-03)
  - Neue Architekturregel 11 „Core services“: Plugins nutzen die Dienste des Core für Querschnittsaufgaben und bauen keine eigenen (2026-11-03)
  - Aufbau wie im ProcessManager: links Baum der Vorlage (Hauptformulare, Subformular-Felder mit Unterformularen), rechts der Editor des gewählten Formulars; kein Stepper (2026-11-03)
  - Feld-Editor nach Variante C: Feldliste, Einstellungen des gewählten Feldes in einem Eigenschaftsbereich rechts; die Einstellungen sind eine eigenständige Komponente, damit ein Wechsel zu Variante B (Aufklappen am Feld) nur ein Umhängen ist (2026-11-03)
  - Höchstdatum im Builder einstellbar (2026-11-03)
  - Regex-Eingabe ohne sichtbare Regex (benannte Muster, Baukasten, Testfeld, Expertenfeld) wird eigenständig und lose gekoppelt umgesetzt, damit sie ausprobiert und wieder verworfen werden kann (2026-11-03)
  - Regex als Story `STORY-016` (Pflicht für `EPIC-003`) mit vier Tasks: benannte Muster und Testfeld Pflicht, Baukasten und Expertenfeld optional (2026-11-03)
  - Neue Felder über Button „+ Feld“ mit Typmenü und über eine Palette zum Ziehen; beide rufen dieselbe Funktion auf (2026-11-03)
  - Umsortieren per Ziehen, auch per Tastatur: Felder im Formular, Hauptformulare im Baum, Optionen einer Auswahl (2026-11-03)
  - Feld verschieben durch Ziehen auf ein Formular im Baum (Haupt- oder Unterformular), auch bei benutzten Vorlagen; Subformular-Feld nimmt sein Unterformular mit, nicht in sich selbst; gleiches Label im Ziel verhindert das Speichern (2026-11-03)
  - Drag & Drop mit `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` (Laufzeit, Regel 9 freigegeben) (2026-11-03)
  - Baum des Builders auf `SimpleTreeView` (freies `@mui/x-tree-view`) mit `@dnd-kit`; keine weitere Baum-Bibliothek (2026-11-03)
  - Im Baum: Hauptformulare umsortieren, Unterformulare (= Subformular-Felder) auf ein anderes Formular ziehen; kein Umsortieren von Unterformularen im Baum; die Reihenfolge aller Felder gilt nur in der Feldliste (2026-11-03)
  - Unterformular entsteht leer sofort beim Anlegen des Subformular-Feldes; Verschachtelung ohne Grenze (2026-11-03)
  - „Label des Eintrags“ wird am Subformular-Feld eingestellt (Liste der Felder des Unterformulars mit Häkchen und Vorschau des Labels); Reihenfolge = Feldreihenfolge im Unterformular (2026-11-03)
  - Entfernen eines Subformular-Feldes deaktiviert es; das Unterformular bleibt daran hängen und kommt beim Wiederherstellen mit (2026-11-03)
  - Vorschau über Umschalter „Bearbeiten / Vorschau“ auf derselben Seite (Ansichts-Parameter); Baum bleibt, rechts das Formular mit `FormView` des ProcessManagers; Testeingaben, Knopf „Prüfen“, nichts wird gespeichert (2026-11-03)
  - `FormView` bekommt eine optionale Prop zum Ersetzen der Komponente eines Feldtyps; der Builder zeigt damit am Subformular-Feld „Unterformular öffnen“ (Sprung im Entwurf, ohne Speichern) (2026-11-03)
  - Entfernte Elemente erscheinen ausgegraut an ihrem Platz (Formulare im Baum, Felder in der Feldliste), eingeblendet über den Schalter „Entfernte anzeigen“ (standardmäßig aus); keine eigene Spalte (2026-11-03)
  - Beim Entfernen hängen die Felder am Hauptformular und das Unterformular am Subformular-Feld und kommen beim Wiederherstellen mit (2026-11-03)
  - Entferntes Feld: „Wiederherstellen“ am alten Platz (ausgegraut, wenn sein Formular entfernt ist) oder durch Ziehen auf ein aktives Formular im Baum (reaktivieren und verschieben, dieselbe Funktion wie Thema 5); auf entfernte Formulare kann nichts abgelegt werden (2026-11-03)
  - `created_at` und `changed_at` setzt das Backend; das Frontend schickt sie nicht (2026-11-03)
  - Laden der Vorlage: Die API des Builders setzt die ganze Vorlage vorerst aus den bestehenden Endpunkten zusammen; später liefert `getProcessTree` den ganzen Prozess bzw. die ganze Vorlage, der Baum wird daraus abgeleitet (2026-11-03)
  - Arbeitszustand: reine, getestete Funktionen auf der Vorlage; ein Hook `useTemplateDraft()` mit einem Kontext hält den Entwurf und bietet sie als Aktionen an; Formular und Modus aus der URL; keine Arbeitskopie, kein Navigationsstapel (2026-11-03)
  - Reihenfolge ohne `-1`: alle Elemente behalten ihre Reihenfolge, Listen filtern nach `active`; beim Speichern werden die aktiven fortlaufend nummeriert (2026-11-03)
  - Erzeugen von Vorlage, Formular, Feld in eigenem Modul ohne React; typisierte Drag-Daten; neuer Vorlagenname leer und Pflicht; i18n de, en, fr (2026-11-03)
  - Schnitt: Story `STORY-017` (Tasks `TASK-091`, `TASK-092`, `TASK-093`, `TASK-094`, `TASK-095`, `TASK-096`), Story `STORY-018` (Tasks `TASK-097`, `TASK-098`), Stories `STORY-019` und `STORY-020` ohne Tasks; alle Pflicht; Specs je Story (2026-11-03)
  - Tab und Sidebar-Eintrag des Builders vorerst nach Vorschlag (`templates`/„Vorlagen“, `editor`/„Editor“); der Aufbau der Routen wird in `NEW-routen-neu-denken` neu gedacht (2026-11-04)
  - Ungültige Plugin-Einstellungen machen das Plugin `failed`, die App läuft weiter (2026-11-04)
  - Speichern: Erfolg als kurzer Banner, Ablehnung des Backends als Dialog; danach lädt die Vorlagenliste des ProcessManagers neu (2026-11-02)
- References: Specs der Stories `STORY-017`, `STORY-018`, `STORY-019`, `STORY-020`, `STORY-016`; Mockups 4.2 https://claude.ai/artifact/RCkwEkb5GAYbt3485qBHTJ; `EPIC-003` (Notizen), `EPIC-002`; Altcode `src_old/Views/ProcessBuilder`, `src_old/Views/Basics/Navigation/Routes.tsx`, `src_old/Views/Basics/FunctionalElements/TemplateLoader.tsx`

State confirmed after entry 2026-11-04 — Abschluss: Entscheidungen in den Specs (bc74af1f4ebb)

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

## 2026-11-02 — Thema 2: Vorlagenmodell und Backend-Vertrag

### Discussed

- Altcode: Laden über `getProcessById` mit `template=true&includeInactives=true`, Formulare und Unterformulare einzeln nachgeladen (`ProcessTemplateLoader`, Button „Öffnen“). Speichern der ganzen Vorlage per `POST persistProcessTemplate` (Liste mit einem Prozess); IDs neuer Elemente vergibt das Frontend. Entfernen setzt `active: false`, gelöscht wird nie. Der Feldtyp ist nach dem Anlegen fest. `form_name`/`field_name` entstehen beim Speichern aus Prozessname und Labels, verbunden mit `|$|`; leere Labels werden zu „unnamed“. Jede Antwort mit Inhalt gilt als Fehler (Alert); `any` und `console.log` im Speicherpfad.
- 2.1 Bestehende Vorlage öffnen und bearbeiten: der alte Builder konnte das; Empfehlung: zum Umfang nehmen und in die erste Story aufgehen lassen.
- 2.2 Änderungen an Vorlagen, die schon in Prozessen benutzt werden:
  - a: wie `src_old` (alles umbenennen, umsortieren, deaktivieren, Neues hinzufügen; Feldtyp fest).
  - b: wie a, mit Warnhinweis bei benutzten Vorlagen.
  - c: Einschränkungen; braucht eine Info vom Backend, ob die Vorlage benutzt wird.
  - Empfehlung: a, weil Deaktivieren die Daten schon schützt und das Frontend nicht weiß, ob eine Vorlage benutzt wird.
- 2.3 Namensbildung mit `|$|`: als Altlast gemeldet; unklar, ob das Backend über Namen oder IDs zuordnet. Empfehlung: Regel als getestete reine Funktion übernehmen, Stabilität der Namen mit dem Backend-Team klären.
  - Owner erklärt den Zweck: Der Name hat den Aufbau `Prozess|$|Formular|$|…`. Labels dürfen Leerzeichen, Semikolon usw. enthalten; ein gewöhnliches Trennzeichen würde dort einen falschen Split auslösen. Der Trenner ist eine Zeichenkette, die sonst nicht vorkommt. Welche Zeichenkette, kann überdacht werden; sie muss aber geschützt sein, damit sie nicht versehentlich in einem Label steht.
- 2.4 Rückmeldung beim Speichern wie im ProcessManager: Erfolgs-Banner, Ablehnung als Dialog (Regel 10), danach Neuladen der Vorlagenliste des ProcessManagers über eine Erweiterung seiner öffentlichen API.

### Decided

- Open from 2026-11-02 (Thema 9) resolved: Der alte Builder konnte bestehende Vorlagen öffnen.
- 2.1: Ja. Der Builder dient dem Erstellen und Bearbeiten von Vorlagen; Thema 9 geht in die erste Story auf.
- 2.2: a.
- 2.3: Namen werden weiter aus Prozessname und Labels mit einem Trenner gebildet. Der Trenner ist geschützt: er darf in keinem Label vorkommen, das in den Namen eingeht. `|$|` darf durch eine andere Zeichenkette ersetzt werden.
- 2.4: Ja, die neue Variante mit Banner.

### Open

- 2.3: Wie der Schutz aussieht (Eingabe sperren oder Fehler beim Speichern); was bei zwei gleichen Labels im selben Formular gilt (gleicher Name); ob das Backend über Namen oder IDs zuordnet (Folge für Umbenennungen); ob `|$|` bleibt.

## 2026-11-02 — Thema 2.3: Schutz des Trenners, Eindeutigkeit, Umbenennen

### Discussed

- Im neuen `src` liest niemand die Namen wieder auseinander; den Split macht, wenn überhaupt, das Backend. Der Trenner steht sonst nur in den alten Selenium-IDs.
- 2.3a Schutz des Trenners: a Eingabe sperren, b Fehler beim Speichern, c beides (die Prüfung beim Speichern fängt bestehende Vorlagen ab). Empfehlung: c, und `|$|` behalten, weil er in allen bestehenden Namen steckt.
  - Owner: c; zusätzlich den Trenner in der Config einstellbar machen. Die eingestellte Zeichenkette wird als Trenner genutzt und gesperrt; welche gut passt, wird später überlegt.
- 2.3b Gleiche oder leere Labels ergeben gleiche Namen (der Altcode macht aus leeren Labels „unnamed“ und prüft nicht). Empfehlung: beim Speichern prüfen und markieren.
  - Owner: ja, beim Speichern prüfen und Fehler zeigen; das Backend prüft auch, die Prüfung in der UI ist trotzdem sinnvoll.
- 2.3c Umbenennen ändert den Namen; vorgeschlagen war, beim Backend-Team zu klären, ob es über Namen oder IDs zuordnet.
  - Owner: Das Backend ordnet über IDs zu. Eine Namensänderung ist gewollt: Namen sind Pfade, die im Projekt eindeutig sind. Wird ein Formular umbenannt und ein neues mit dem alten Namen angelegt, gäbe es sonst einen Konflikt; der Name muss als Pfad daher immer aktuell sein.
- 2.3d Der Altcode überschreibt das Label eines Unterformulars mit `<Feld-Label>_child_form`. Owner fragt nach einem besseren Vorschlag, der sicher eindeutige Namen erzeugt.

### Decided

- 2.3a: c. Der Trenner ist in den Einstellungen des Plugins einstellbar (`plugins.process-builder.settings`, Regel 6.2), Standard `|$|`. Er wird bei der Eingabe von Prozessname und Labels gesperrt und beim Speichern geprüft. Der Builder ist der erste echte Nutzer von Plugin-Einstellungen (`migration` 3.2).
- 2.3b: Prüfung beim Speichern mit Fehler; doppelte und leere Labels werden markiert.
- 2.3c: Kein Punkt für das Backend-Team. Namen werden bei jedem Speichern aus den aktuellen Labels neu gebildet, wie bisher.

### Open

- 2.3d: Namensteil der Unterformulare.
- Welche Zeichenkette als Trenner gut passt. Hinweis: Ein Wechsel des Trenners ändert beim nächsten Speichern die Namen aller Elemente einer Vorlage.

## 2026-11-02 — Thema 2.3d: Unterformulare benennen

### Discussed

- Owner: `form_label` ist reine UI, das Backend braucht es nicht. Frage, was der Builder nutzt, um ein Unterformular zu benennen.
- Altcode: `form_label` wird nur bei Hauptformularen bearbeitet (Stepper) und angezeigt (Builder, ProcessManager). Ein Unterformular hat kein Eingabefeld für sein Label und wird nirgends mit `form_label` angezeigt; erreicht wird es über die Optionen seines Subformular-Felds. Wo es benannt wird, nimmt die UI das Label des Subformular-Felds (ProcessManager-Breadcrumb: erst `field_label`, dann `form_label`).
- Eindeutigkeit: Jede Ebene des Namenspfads hat eine eigene Tiefe (Hauptformular 2 Teile, Feld 3, Unterformular 4, Feld darin 5 …), Geschwister sind durch 2.3b eindeutig, ein Subformular-Feld hat genau ein Unterformular. Der heutige Namensteil ist damit eindeutig; das Feld-Label darin ist doppelt, schadet aber nicht. Ein anderer Aufbau würde die Namen aller bestehenden Unterformulare ändern, ohne mehr Eindeutigkeit zu bringen.

### Decided

- Open from 2026-11-02 (2.3d) resolved: Im Builder heißt ein Unterformular wie sein Subformular-Feld (z. B. „Formular › Feld“), es bekommt kein eigenes Label-Feld. Beim Speichern bleibt es wie bisher: `form_label` und Namensteil = `<Feld-Label>_child_form`. Ein Test prüft für eine verschachtelte Beispielvorlage, dass alle Namen eindeutig sind.

## 2026-11-03 — Thema 3: Arbeitszustand und URL

### Discussed

- Altcode: Vorlage, offenes Formular und ein Navigationsstapel für Unterformulare in einem React-Kontext; nichts in der URL, keine Warnung vor Datenverlust. Der ProcessManager hat `process` und `form` in der URL und nutzt den Datenverlust-Schutz des Core mit `scope: "query"`. Bei Verbindungsverlust meldet die App nach einer Zeit ab, An- und Abmelden laden die Seite neu.
- 3.1 Wo lebt der Entwurf:
  - a: lokal in der Builder-Seite; einfach, kein globaler Zustand; weg beim Verlassen des Tabs, die Warnung fängt das ab.
  - b: Store-Slice des Plugins; übersteht einen Tab-Wechsel, nicht das Neuladen; mehr globaler Zustand.
  - c: wie a, zusätzlich im Browser gesichert; übersteht Neuladen und Abmelden; alte Entwürfe müssen erkannt und verworfen werden.
  - Empfehlung: a; c als späteren Punkt vormerken.
- 3.2 URL: `template=<process_id>` oder `template=new` (nach dem ersten Speichern die ID), `form=<form_id>` auch für Unterformulare; der Weg zurück ergibt sich aus der Vorlage. Neuladen öffnet dieselbe Vorlage und dasselbe Formular im gespeicherten Stand.
- 3.3 Warnung bei ungespeicherten Änderungen beim Verlassen des Tabs, beim Wechsel der Vorlage, bei „Neu“ und beim Neuladen; keine Warnung beim Wechsel zwischen Formularen derselben Vorlage.
  - Owner fragt, ob das über die zentrale Behandlung im Core läuft. Antwort: Ja, über den Datenverlust-Schutz des Core (nicht die Fehlerbehandlung). Der Builder meldet mit `useUnsavedChanges(dirty, { scope: "query" })`, dass er ungespeicherte Änderungen hält; der Core fragt dann bei Wechsel von Tab, Sidebar-Eintrag, Adresse, Query und beim Neuladen. Den Formularwechsel innerhalb der Vorlage führt der Builder mit `useNavigateUnguarded()` aus, damit dort nicht gefragt wird. Der Builder baut keinen eigenen Schutz.
- Grundsatz des Owners: Der Builder aus `src_old` ist nur Vorlage und legt die Funktionen fest. Geplant wird neu, weil der Aufbau neu ist; falsche Altlasten werden nicht nachgezogen.

### Decided

- `src_old` legt nur die Funktionen fest; Aufbau und Umsetzung werden neu geplant, Altlasten werden nicht übernommen.
- 3.1: a.
- 3.2: wie vorgeschlagen.

### Open

- 3.3: Bestätigung des Vorgehens über den Datenverlust-Schutz des Core.
- Die bisherigen Entscheidungen auf übernommene Altlasten prüfen.
- Ob Variante c (Sicherung des Entwurfs im Browser) für später vorgemerkt wird.

## 2026-11-03 — Altlasten-Prüfung der Entscheidungen, Abschluss Thema 3

### Discussed

- Prüfung der bisherigen Entscheidungen nach dem Grundsatz „`src_old` legt nur die Funktionen fest“: Fachlich oder neu entworfen sind 2.2 (Entfernen = Deaktivieren, fester Feldtyp), 2.3a–c (Namen als Pfade), 2.4, Thema 3. Übernommen statt neu entworfen war nur 2.3d: Das Label eines Unterformulars wurde mit dem technischen Text `<Feld-Label>_child_form` gefüllt, nur weil es im Bestand so ist.
- Vorschlag: Namensteil `<Feld-Label>_child_form` bleibt (Teil des Pfads, eine Änderung würde alle bestehenden Unterformulare umbenennen); das Label bekommt das Label des Subformular-Felds, also den Text, den die UI ohnehin zeigt. Das Backend braucht das Label nicht.
- Owner fragt, ob die Nutzung des Datenverlust-Schutzes des Core in den Architekturregeln steht. Befund: nein; er steht nur in den technischen Dokumenten (`docs/techdocs/architecture.md`, `docs/techdocs/interfaces.md`, Abschnitt „Ungespeicherte Änderungen“). Diese sind nicht bindend und werden nicht vor jeder Planung gelesen.

### Decided

- Open from 2026-11-03 (3.3) resolved: wie vorgeschlagen über den Datenverlust-Schutz des Core.
- 2.3d geändert: `form_label` eines Unterformulars ist das Label seines Subformular-Felds; der Namensteil bleibt `<Feld-Label>_child_form`. Ersetzt die Entscheidung vom 2026-11-02 zum Label.
- Open from 2026-11-03 (3.1 c) resolved: Die Sicherung des Entwurfs im Browser wird nicht für später vorgemerkt.
- Open from 2026-11-03 (Altlasten-Prüfung) resolved: Nur 2.3d war betroffen und ist geändert.

### Open

- Vorschlag einer Architekturregel für Querschnittsdienste des Core.

## 2026-11-03 — Architekturregel für Dienste des Core

### Discussed

- Vorschlag einer Regel 11 in `docs/development/architecture.md`: Wo der Core einen Dienst für eine Querschnittsaufgabe anbietet, nutzen Plugins ihn und bauen keinen eigenen (Datenverlust-Schutz, Dialoge und Banner, Fehlermeldung, Logging, Backend-Verbindung, Links zwischen Ansichten, i18n). Fehlt einem Dienst etwas, wird er im Core erweitert. Damit stehen die Dienste bei jeder Planung vor Augen.

### Decided

- Open from 2026-11-03 (Architekturregel) resolved: Regel 11 „Core services“ übernommen, mit den exportierten Namen `useReportError` und `useLogger`.

## 2026-11-03 — Thema 4: Editor für Formulare und Felder

### Discussed

- Funktionen des alten Editors (legen nur fest, was möglich sein muss): Name des Prozesses; Hauptformulare mit Label, wählen, hinzufügen, entfernen (= deaktivieren), umsortieren; je Feld Label, Pflichtfeld, entfernen, in ein anderes Hauptformular verschieben, umsortieren; „eindeutiger Wert“ für alle Typen außer Subformular; Ja/Nein mit Voreinstellung Ja, Nein oder keine; Auswahl mit Optionen hinzufügen, umbenennen, aktivieren und deaktivieren (kein Löschen); Subformular öffnen und zurück, „nur ein Eintrag“; Felder im Unterformular mit „gehört zum Label des Eintrags“. Regex-Sperre, Regex-Prüfung und Höchstdatum gibt es in den Daten, der alte Builder hat keine Eingabe dafür.
- 4.1 Aufbau: a wie der ProcessManager (Baum links, Editor rechts) oder b wie `src_old` (Stepper, Unterformulare über „öffnen“/„zurück“). Empfehlung: a.
- 4.2 Bearbeitung eines Feldes: a Vorschau mit Knöpfen (wie `src_old`), b Feldliste mit aufklappbaren Details, c Feldliste mit festem Eigenschaftsbereich. Empfehlung: b.
- 4.3 Regex und Höchstdatum: a nicht im Builder, b im Builder einstellbar.
  - Owner: Die Werte werden heute direkt in der Datenbank gesetzt. Ein Höchstdatum kann der Builder anbieten. Eine Regex kann man einem Nutzer nicht zumuten; dafür braucht es ein gut überlegtes System für die Oberfläche. Gerne, wenn es Ideen gibt.
- 4.4 Verschieben eines Feldes in ein anderes Formular: Empfehlung war ein Menü am Feld, auch mit Unterformularen als Ziel.
  - Owner: Mit dem Baum könnte das per Drag & Drop gehen. Die bisherige Art, Felder in andere Formulare zu schieben, ist nicht intuitiv und kann gute Verbesserung vertragen. Regex und Drag & Drop sind wahrscheinlich neu zu denken.

### Decided

- 4.1: a. Baum links, Editor des gewählten Formulars rechts.
- 4.3: Das Höchstdatum wird im Builder einstellbar.
- 4.4: Das Verschieben von Feldern wird zusammen mit Drag & Drop neu gedacht (Thema 5), auch im Baum; kein Übernehmen des alten Verschiebe-Menüs.

### Open

- 4.2: Mockups der Varianten für den Owner.
- 4.3: Ideen für eine nutzerfreundliche Eingabe von Regex.

## 2026-11-03 — Thema 4.2 und Regex

### Discussed

- 4.2: Mockups der drei Varianten (https://claude.ai/artifact/RCkwEkb5GAYbt3485qBHTJ) mit derselben Beispielvorlage. A: Vorschau mit Knöpfen; nah an der Erfassung, bei vielen Einstellungen unruhig. B: Liste mit aufklappbaren Details am Feld. C: kompakte Liste, Einstellungen immer am selben Ort rechts; der Editor wird schmaler.
- Regex: Der Nutzer soll keine Regex sehen. Ideen: 1 benannte Muster aus einer vom Betreiber gepflegten Liste, 2 Baukasten (erlaubte Zeichen, Länge, fester Anfang) erzeugt die Regex, 3 Testfeld mit Beispielwerten, 4 Expertenfeld mit Syntaxprüfung. Pro Feld wählbar, ob gesperrt wird (`field_regex_restriction`) oder beim Speichern geprüft (`field_regex_validation`). Empfehlung: 1 und 3 zuerst, 2 und 4 bei Bedarf; als eigenes Thema, damit Thema 4 nicht aufgehalten wird.

### Decided

- Open from 2026-11-03 (4.2) resolved: Variante C. Die Einstellungen eines Feldes sind eine eigenständige Komponente (Box), unabhängig davon, wo sie hängt; entscheidet man sich später für B, ist das im Wesentlichen ein Umhängen, nur Formatierung kann nachzuziehen sein.
- Open from 2026-11-03 (4.3 Regex) resolved: Die Regex-Ideen gefallen dem Owner. Sie werden lose gekoppelt und eigenständig umgesetzt, damit der Owner sie ausprobieren und wieder verwerfen kann; als eigener Task oder als Story, in der die vier Punkte getrennt umgesetzt werden.

### Open

- Ob Regex eine Story mit vier Tasks oder ein Task wird.

## 2026-11-03 — Regex als Story angelegt

### Discussed

- Vorschlag: Story „Eingabemuster für Felder ohne sichtbare Regex“ unter `EPIC-003` mit den Tasks benannte Muster, Testfeld, Baukasten, Expertenfeld (Testfeld vor Baukasten, weil es sofort bei den benannten Mustern hilft); vorgeschlagen war `Required for parent: No`.

### Decided

- Open from 2026-11-03 (Regex) resolved: Story jetzt anlegen, `Required for parent: Yes`. Angelegt als `NEW-regex-muster` mit `NEW-regex-benannte-muster` und `NEW-regex-testfeld` (Pflicht) sowie `NEW-regex-baukasten` und `NEW-regex-expertenfeld` (optional, damit sie verworfen werden können, ohne die Story zu blockieren). Die Abhängigkeit von der ersten Builder-Story wird eingetragen, sobald diese existiert.

## 2026-11-03 — Thema 5: Hinzufügen, Umsortieren, Verschieben

### Discussed

- Altcode: Palette mit den acht Feldtypen zum Ziehen ins Formular, Button für Formulare, Umsortieren durch Ziehen, Verschieben in ein anderes Formular über ein Menü (wenig intuitiv).
- Der Baum des ProcessManagers nutzt `@mui/x-tree-view` (freie Version); Ziehen im Baum gibt es dort nur in der kostenpflichtigen Pro-Version. Der Builder bräuchte einen eigenen Baum auf `SimpleTreeView` mit eigenen Ablagezielen.
- 5.1 Neues Feld: a Palette zum Ziehen, b Button „+ Feld“ mit Typmenü, c beides. Empfehlung: c.
- 5.2 Umsortieren per Ziehen mit Tastatur-Alternative: Felder in der Liste, Hauptformulare im Baum, Optionen einer Auswahl.
- 5.3 Feld auf ein Formular im Baum ziehen; Subformular-Feld nimmt sein Unterformular mit; nicht in sich selbst; gleiches Label im Ziel wird nach 2.3b gemeldet. Frage, ob das auch bei benutzten Vorlagen erlaubt ist.
- 5.4 Technik: a `@dnd-kit` (Tastatur und Touch, Liste und Baum), b natives HTML5-Drag & Drop (keine Abhängigkeit, keine Tastatur, viel Eigenbau), c MUI X Pro (Lizenz, nur Baum). Empfehlung: a.
- Owner fragt, ob es Alternativen zu `@mui/x-tree-view` gibt, die Ziehen im Baum schon können, auch außerhalb von MUI, und was `SimpleTreeView` ist.

### Decided

- 5.1: c. Button und Ziehen rufen dieselbe Funktion auf (Feld eines Typs an einer Stelle eines Formulars einfügen), damit eins von beiden ohne viel Aufwand ersetzt werden kann.
- 5.2: Ja. Felder im Formular, Formulare im Baum.
- 5.3: Ja, auch bei benutzten Vorlagen. Ein gleiches Label im Ziel ergibt einen gleichen `field_name`, der eindeutig sein muss; das Speichern wird verweigert (wie 2.3b).
- 5.4: a, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` als Laufzeit-Abhängigkeiten freigegeben (Regel 9).

### Open

- Ob der Baum des Builders eine Bibliothek mit eingebautem Drag & Drop nutzt statt eigener Ablageziele auf `SimpleTreeView`.

## 2026-11-03 — Thema 5: Baum und Ziehen im Baum

### Discussed

- `SimpleTreeView` ist die Baumansicht des freien `@mui/x-tree-view` (Einträge als JSX-Kinder; `RichTreeView` baut aus Daten). Ziehen im Baum (`itemsReordering`) gibt es nur in `RichTreeViewPro` aus `@mui/x-tree-view-pro` (kostenpflichtig).
- Alternativen mit eingebautem Drag & Drop: `@headless-tree/react` (Nachfolger von react-complex-tree, MIT, 1.0.x, natives HTML5-Drag & Drop, Aussehen selbst gebaut; README warnt vor Brüchen in kleinen Versionen), `react-arborist` (MIT, 3.x, auf `react-dnd`, v4 mit Barrierefreiheit seit Längerem angekündigt), MUI X Pro (Lizenz).
- Empfehlung `SimpleTreeView` mit `@dnd-kit`: Ein Feld wird aus der Feldliste auf den Baum gezogen; ein Baum mit eigenem Drag-&-Drop-System sähe diesen Zug nicht, man bräuchte zwei Systeme oder müsste Liste und Palette umstellen. Im Baum wird wenig gebraucht (Hauptformulare sortieren, Formulare als Ablageziel); Unterformulare hängen fest an ihrem Feld, beliebiges Umhängen müsste man eher einschränken. Gleiches Aussehen wie im ProcessManager, keine neue Abhängigkeit. Ausweichmöglichkeit: `@headless-tree/react` als eigener Versuch.
- Owner fragt, ob auch Unterformulare im Baum gezogen werden können. Ein Unterformular-Knoten steht für ein Subformular-Feld samt Unterformular. Auf ein anderes Formular ziehen = Feld verschieben, dieselbe Funktion wie 5.3, geringer Aufwand. Umsortieren im Baum ist mehrdeutig, weil der Baum die normalen Felder dazwischen nicht zeigt.

### Decided

- Open from 2026-11-03 (Baum-Bibliothek) resolved: `SimpleTreeView` mit `@dnd-kit`.
- Im Baum: Hauptformulare umsortieren; Unterformulare auf ein anderes Formular ziehen (verschiebt das Subformular-Feld). Kein Umsortieren von Unterformularen im Baum. Die Reihenfolge aller Felder, auch der Subformular-Felder, gilt nur in der Feldliste. Normale Felder kommen nur aus der Feldliste in den Baum.

## 2026-11-03 — Thema 6: Unterformulare im Builder

### Discussed

- Schon entschieden: Unterformulare im Baum (4.1), Name und `form_label` aus dem Feld (2.3d), im Baum verschiebbar, nicht sortierbar (Thema 5), Eigenschaftsbereich nach Variante C.
- Altcode: Unterformular entsteht beim ersten Öffnen; Felder darin mit demselben Editor; beliebig tief; „nur ein Eintrag“ (`single_child_formvalue`) am Subformular-Feld; „Label des Eintrags“ (`child_formvalue_label`) wird am Subformular-Feld gespeichert, aber an jedem Feld im Unterformular umgeschaltet. Der ProcessManager verbindet die Werte der gewählten Felder nach `field_order` mit „ - “.
- 6.1 Unterformular sofort beim Anlegen des Feldes, leer; es ist gleich Ablageziel; kein Subformular-Feld ohne Unterformular.
- 6.2 „Label des Eintrags“: a am Subformular-Feld (Liste mit Häkchen und Vorschau), b an jedem Feld im Unterformular (wie bisher), c beides. Empfehlung: a.
- 6.3 Keine Grenze der Tiefe; Frage nach einer Höchsttiefe.
- 6.4 Entfernen deaktiviert; das Unterformular hängt am Feld und kommt beim Wiederherstellen mit.

### Decided

- 6.1: ja. 6.2: a. 6.3: keine Grenze. 6.4: wie vorgeschlagen.

## 2026-11-03 — Thema 7: Vorschau

### Discussed

- Altcode: Umschalten zwischen Editor und Vorschau; die Vorschau nutzte Stepper, Formular und Unterformular-Ansicht des alten ProcessManagers über einen eigenen Adapter.
- Heute stellt der ProcessManager `FormView`, das Feldtyp-Register und die Validierung öffentlich bereit; `FormView` bekommt das Formular per Props.
- 7.1 Ort: a Umschalter auf derselben Seite (Ansichts-Parameter), b eigener Sidebar-Eintrag (ungeeignet: der Entwurf lebt nur in der Seite, 3.1), c dauerhaft daneben (zu eng). Empfehlung: a.
- 7.2 Inhalt: gewähltes Formular ausfüllen mit allen Regeln der Erfassung, Knopf „Prüfen“ zeigt Fehler wie beim Speichern, nichts wird gespeichert, Testeingaben verfallen beim Zurückschalten; Unterformulare über den Baum.
- Owner fragt, ob der Knopf am Subformular-Feld dorthin führt, auch ohne Speichern. Befund (Korrektur der ersten Aussage „0 Einträge“): `SubformField` braucht Daten und Aktionen der Prozess-Seite und zeigt außerhalb davon nichts; `FormView` nimmt die Komponenten fest aus dem Register. Der Sprung ginge ohne Speichern (nur `form=` in der URL), braucht aber eine Änderung im ProcessManager.
  - a nur Baum, Subformular-Feld unsichtbar, keine Änderung im ProcessManager.
  - b Platzhalter ohne Knopf, sehr kleine Änderung an `SubformField`.
  - c optionale Prop an `FormView` zum Ersetzen der Komponente eines Feldtyps, der Builder bringt einen Knopf „Unterformular öffnen“; kleine, allgemeine Änderung, auch für andere Plugins nützlich.
  - Empfehlung: c.

### Decided

- 7.1: a.
- 7.2: wie vorgeschlagen, mit c: Die Vorschau entspricht damit dem erwarteten Verhalten.

## 2026-11-03 — Thema 8: Entfernte Elemente

### Discussed

- Altcode: eigene Spalte „Entfernt“ mit allen deaktivierten Hauptformularen und Feldern der Vorlage (auch aus Unterformularen); wiederhergestellt wird durch Ziehen ins aktuelle Formular oder in die Formularliste, ein Feld auch in ein anderes Formular. Optionen einer Auswahl werden im Feld wieder aktiviert.
- Rechts steht jetzt der Eigenschaftsbereich (4.2 C); eine dritte Spalte wäre zu eng.
- 8.1: a ausgegraut an ihrem Platz mit Schalter „Entfernte anzeigen“, b eigener Abschnitt „Entfernt“ unten im Baum-Bereich, c eigene Spalte. Empfehlung: a.
- 8.2: Vorschlag war, an den alten Platz wiederherzustellen und das Ziehen aus der Entfernt-Liste in ein beliebiges Formular als Sonderweg entfallen zu lassen.
  - Owner: Das Ziehen in ein anderes Formular ist wichtig. Ist ein Feld und auch sein Formular entfernt, kann man das Feld sonst nicht zurückholen, ohne auch das Formular zurückzuholen. Deshalb war ein Feld per Ziehen in andere Formulare wiederherstellbar.
- 8.3: Felder hängen am Hauptformular, das Unterformular am Subformular-Feld; gleiche Labels nach dem Wiederherstellen verhindern das Speichern (2.3b).

### Decided

- 8.1: a.
- 8.3: wie vorgeschlagen.

### Open

- 8.2: Wiederherstellen eines entfernten Feldes in ein anderes Formular.

## 2026-11-03 — Thema 8.2: Wiederherstellen in ein anderes Formular

### Discussed

- Mit 8.1 a wird ein entferntes Feld eine weitere Quelle für das Verschieben aus Thema 5: Schalter „Entfernte anzeigen“ zeigt auch entfernte Formulare im Baum, wählbar mit ihren ausgegrauten Feldern; ein entferntes Feld wird auf ein aktives Formular im Baum gezogen, dort reaktiviert und am Ende eingefügt. Der Knopf „Wiederherstellen“ stellt am alten Platz her und ist ausgegraut, wenn das Formular selbst entfernt ist (Hinweis: Feld auf ein Formular im Baum ziehen oder das Formular wiederherstellen). Entfernte Subformular-Felder nehmen ihr Unterformular mit. Auf entfernte Formulare kann nichts abgelegt werden.

### Decided

- Open from 2026-11-03 (8.2) resolved: wie vorgeschlagen. Beispiel des Owners (Feld und Formular entfernt, nur das Feld zurück) ist damit abgedeckt; das Formular bleibt entfernt.

## 2026-11-03 — Thema 10: Altlasten aus `src_old`

### Discussed

- Vorgelegte Befunde mit Vorschlag (Nummern der Liste):
  1. Speichern: jede Antwort mit Inhalt gilt als Fehler, `any` → entschieden in 2.4.
  2. `console.log` im Speicherpfad → `useLogger` (Regel 11).
  3. Ein Kontext (690 Zeilen) mit Vorlage, Arbeitskopie des aktuellen Formulars mit Zurückschreiben, Navigationsstapel und Vorschau-Schalter → ein Entwurf als einziger Zustand, Änderungen über getestete reine Funktionen, Formular und Modus in der URL.
  4. Zirkelimport (`initProcess` aus der Hauptansicht im Kontext) → Erzeugen von Vorlage, Formular, Feld in einem eigenen Modul ohne React.
  5. Drag-IDs als Strings mit Präfix, per `split("_")` zerlegt; Sensor liest die Verzögerung aus dem Präfix → typisierte Drag-Daten von `@dnd-kit`, Verzögerung je ziehbarem Element.
  6. Neue Vorlagen heißen fest „New Process“ → leerer Name, Pflichtangabe, beim Speichern geprüft.
  7. `created_at`/`changed_at` als `Date.toString()` ohne Uhrzeit.
  8. `-1` als Position/Reihenfolge („noch keine“, inaktive Felder).
  9. Laden der Vorlage mit einer Anfrage je Formular → eine Abfrage in der API des Builders.
  10. Feste englische Texte in der UI → i18n de, en, fr.
  11. `form_label` von Unterformularen überschrieben → entschieden in 2.3d.
  12. Verschieben nur über Menü, nur zwischen Hauptformularen → entschieden in 5.3.
- Owner fragt, wo Thema 9 geblieben ist: Thema 9 („Bestehende Vorlage bearbeiten“) ist am 2026-11-02 in 2.1 aufgegangen.
- Zu 3: Owner sieht den Kontext als zu groß und unübersichtlich, aber er bündelte Daten und die für den Umbau wichtigen Funktionen und kapselte sie. Frage, wie es neu gemacht wird.
- Zu 7: `created_at` und `changed_at` setzt das Backend.
- Zu 8: `-1` nimmt inaktive Elemente aus der Reihenfolge, damit die aktiven richtig gezählt sind; nur für das Frontend relevant. Frage nach einer Alternative.
- Zu 9: `getProcessTree` wird im Backend so vorbereitet, dass es auch eine Vorlage als Ganzes liefert, und zwar den ganzen Prozess, nicht nur den Baum. Bis dahin wird die Vorlage wie im alten Builder aus den bestehenden Endpunkten zusammengesetzt; den Baum leitet das Frontend selbst ab.

### Decided

- 7: Das Frontend schickt `created_at` und `changed_at` nicht.
- 9: Eine Abfrage in der API des Builders setzt die ganze Vorlage vorerst aus den bestehenden Endpunkten zusammen; später wird sie durch den erweiterten Endpunkt ersetzt, der den ganzen Prozess liefert. Der Baum wird aus der Vorlage abgeleitet.

### Open

- 3 und 8: Vorschläge folgen. 4, 5, 6, 10: Zustimmung ausstehend.

## 2026-11-03 — Thema 10: Abschluss

### Discussed

- 3: Die Kapselung bleibt, wird aber zerlegt: (1) reine Funktionen auf der Vorlage ohne React (z. B. `addField`, `moveField`, `removeField`, `restoreField`, `reorderFields`, `setFieldOption`, `addEnumOption`), je einzeln getestet; (2) ein Hook `useTemplateDraft()` mit einem Kontext, der den Entwurf hält, die Funktionen als Aktionen anbietet und weiß, ob es ungespeicherte Änderungen gibt; (3) Navigation (offenes Formular, Modus) aus der URL. Arbeitskopie mit Zurückschreiben und Navigationsstapel entfallen.
- 8: `-1` verliert den alten Platz eines entfernten Elements, nach 8.2 soll „Wiederherstellen“ aber dorthin zurück. Vorschlag: alle Elemente behalten ihre Reihenfolge, Listen filtern nach `active` und sortieren (wie die Erfassung heute); beim Speichern werden die aktiven fortlaufend nummeriert, die inaktiven behalten ihre Position; gilt für Felder, Formulare und Optionen.

### Decided

- Open from 2026-11-03 (Altlasten 3, 4, 5, 6, 8, 10) resolved: alle wie vorgeschlagen.
- Alle zwölf Befunde sind in `docs/development/architecture/migration.md` unter „Legacy findings“ eingetragen.

## 2026-11-03 — Schnitt in Stories und Tasks

### Discussed

- Vorschlag: Story A „Vorlagen anlegen, öffnen, bearbeiten und speichern“ mit A0 Core-Plugin-Einstellungen, A1 Gerüst, A2 Vorlagenmodell, A3 Laden und Speichern, A4 Baum und Formulare, A5 Feldliste und Eigenschaftsbereich; Story B „Per Ziehen umbauen“ mit B1 Umsortieren, B2 Palette und Verschieben; Story C Vorschau und Story D Entfernte Elemente ohne Tasks; Regex-Story hängt von A5 ab. Unterformulare (Thema 6) gehen in A4 und A5 auf.
- Owner möchte alle Entscheidungen in den passenden Stories und Tasks, damit die Tasks Stück für Stück umgesetzt werden können.
- Owner fragt, ob Fehler über den Core laufen und ob ein Wechsel bei ungespeicherten Daten durch den Core gesichert ist. Antwort: ja; festgehalten in Spec `NEW-builder-vorlagen`, Abschnitt 6.1 (Prüffehler: Markierung und Warn-Banner; Ablehnung des Backends: `modals.alert`; Kommunikationsfehler: `useReportError`, 401/407 und Verbindungsverlust in der Verbindung des Core; ungespeicherte Änderungen: `useUnsavedChanges` mit `scope: "query"`, Formularwechsel mit `useNavigateUnguarded`).

### Decided

- Open from 2026-11-03 (Schnitt) resolved: wie vorgeschlagen angelegt. Je Story eine Spec mit allen geltenden Entscheidungen; Ziel und Abschlusskriterien jedes Tasks verweisen auf ihren Abschnitt. Regex-Story `STORY-016` hängt von `NEW-builder-felder` ab und hat eine eigene Spec.
- Für A0 entschieden (als Teil der Spec): ungültige Plugin-Einstellungen machen das Plugin `failed`, die App läuft weiter.

### Open

- Namen von Tab und Sidebar-Eintrag (Vorschlag `templates`/„Vorlagen“, `editor`/„Editor“), vor `NEW-builder-geruest`.

## 2026-11-04 — Abschluss: Entscheidungen in den Specs

### Discussed

- Die neuen Einträge sind synchronisiert: `STORY-017` (Tasks `TASK-091` bis `TASK-096`), `STORY-018` (`TASK-097`, `TASK-098`), `STORY-019`, `STORY-020`. Die Platzhalter im Fließtext von Backlog und Specs sind durch diese IDs ersetzt.
- Owner bestätigt den Abschluss, wenn alle Entscheidungen auf die passenden Specs verteilt sind. Abgleich des Kopfs (`Decided`) mit den Specs; nachgetragen in der Spec von `STORY-017`: Sperre des Trenners schon bei der Eingabe (2.3a), Änderungen auch an benutzten Vorlagen (2.2), offene Wahl der Trenner-Zeichenkette mit Hinweis auf die Folge, Bestätigung zu ungültigen Plugin-Einstellungen, vorläufige Namen von Tab und Eintrag. Die übrigen Entscheidungen standen bereits in den Specs von `STORY-016` bis `STORY-020`.
- Namen von Tab und Sidebar-Eintrag: Owner möchte den Aufbau der Routen (Einhängepunkte) neu denken, in einer eigenen Story; bis dahin wird nach Vorschlag umgesetzt.
- Ungültige Plugin-Einstellungen machen das Plugin `failed`: vom Owner bestätigt.
- Open from 2026-11-03 resolved: „Drag & Drop wird neu gedacht“ ist mit Thema 5 entschieden; „welche Zeichenkette als Trenner“ steht als spätere Überlegung in der Spec von `STORY-017`.

### Decided

- Tab `templates` („Vorlagen“) und Eintrag `editor` („Editor“) vorerst nach Vorschlag; Story `NEW-routen-neu-denken` unter `EPIC-001` (nicht Pflicht) für das Neudenken der Routen angelegt.
- `TASK-081` vom Owner abgeschlossen.
