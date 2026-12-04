# MEMO-001
Uid: e86f2352-849f-4801-82a5-94ca07d2d0cb
Summary: Vortrag Softwareentwicklung mit KI (Groupmeeting 16.10.2026): Ist-Stand, Entscheidungen, offene Punkte pro Folie
Status: done
Topic: TOPIC-002
Review: 2026-11-08T11:20:12.380208Z
Mode: any
Created: 2026-10-09T06:39:10.496904Z
Updated: 2026-10-09T06:39:10.496904Z
Archived: true
Deleted:

# Vortrag „Softwareentwicklung mit KI“ – Groupmeeting 16. Oktober 2026

Ersetzt das Epic EPIC-008. Maßgeblich ist der Ist-Zustand; der Werdegang steht nur dort, wo er einen behobenen Fehler nicht wiederholen lässt.

## Allgemein

- **Vortragender, Datum:** Dr. Anselm Hoppmann, Institute of Medical Bioinformatics and Systems Medicine (IBSM), Groupmeeting am 16. Oktober 2026.
- **Dauer:** 20 Minuten, davon 5 Minuten Fragen. Reine Vortragszeit 15 Minuten.
- **Zielgruppe:** Naturwissenschaftlerinnen und Naturwissenschaftler mit IT-Hintergrund (insbesondere Bioinformatik), dazu Projektmanagement und Sekretariat. Plakativ, wenige Fachbegriffe, Technik nur, wenn sie eine zentrale Erkenntnis erklärt.
- **Sprache:** Folien und Sprechernotizen auf Englisch. Besprechung und Backlog auf Deutsch. Die ET-Screenshots behalten ihre deutsche Oberfläche (Originalaufnahmen).
- **Titel (fest):** „Software Development with AI“ / „From Vibe Coding to Agentic Engineering“. Kein Zeitraum im Titel („vier Wochen“ ist nicht belegt).
- **Begriffe:** EazyTracker heißt in den Folien immer ET beziehungsweise EazyTracker (ET). „Agentic Engineering“ wird einfach erklärt und nicht als bereits standardisierter Fachbegriff verkauft (Fowler: es gibt noch keine allgemein etablierte Bezeichnung).
- **Keine Zahlen ohne Beleg:** Die „30×“ und ähnliche Produktivitätszahlen stehen nicht in den Folien. Die Zahlen des Tielke-Videos (93×/60×/25×) erscheinen nur als dessen Behauptung.
- **Regeln für die Arbeit an der Datei:** Folien nur nach ausdrücklicher Zustimmung des Owners ändern, immer als neue Datei (nächste Version v10). Der Owner prüft Animationen und Rahmenpositionen selbst im Präsentationsmodus; automatisch ist das nicht testbar.
- **Dateien** (Ordner `/Users/hoppmann/Documents/Präsentationen/Groupmeeting/Agent_Engineering/`):
  - `softwareentwicklung_mit_ki_v15.pptx`: aktueller Stand (2026-10-09): v14 plus Versatz auf Folie 2 behoben, Datum unten auf allen Folien 16.10.26, Haufen als Emoji (Original, dann bunt und glänzend mit Einhorn, Regenbogen darüber mit Abstand).
  - `softwareentwicklung_mit_ki_v14.pptx`: Stand davor (2026-10-09): v13 plus bunter, glänzender Haufen auf 10d und Disclaimer in zwei Klicks.
  - `softwareentwicklung_mit_ki_v13.pptx`: Stand davor (2026-10-09), 16 Folienseiten: v12 plus neue Überschrift Folie 8, Lessons learned, Conclusion (vier Morph-Stufen), Acknowledgment mit Logos, Disclaimer, leere Acknowledgment-Folie. Per XML gebaut, nicht visuell geprüft; Morph prüft der Owner.
  - `softwareentwicklung_mit_ki_v12.pptx`: Stand davor (2026-10-09), 8 Folien: v11 plus Folie 8 mit Trampelpfaden, Türen und Einstiegssatz. Per XML gebaut, nicht visuell geprüft.
  - `softwareentwicklung_mit_ki_v11.pptx`: Stand davor (2026-10-09), 8 Folien: v10 plus die Änderungen der Durchsicht (Folien 3, 4, 5, 7, 8 unten). Per XML aus der v10 gebaut, nicht visuell geprüft.
  - `softwareentwicklung_mit_ki_v10.pptx`: Stand davor (2026-10-09), 8 Folien: v9 plus Hookline auf Folie 2, Text der ChatGPT-Box, neue Folie ET-core (Haus gegen Siedlung) am Ende. Gebaut direkt aus der v9 per XML, nicht visuell geprüft (kein Renderer vorhanden); Animationen und Layout prüft der Owner. Direkt weiterbearbeiten (entpacken, bearbeiten, als neue Version speichern). Die früheren Bau-Skripte `build_v5` bis `build_v9` gibt es nicht mehr; die zugeschnittenen Screenshots (Prompt-Feld, Gewichte) stecken in der v9 unter `ppt/media`.
  - `softwareentwicklung_mit_ki_v9.pptx`: Stand davor (7 Folien).
  - `softwareentwicklung_mit_ki_v3` bis `v8`: ältere Stände, nicht mehr maßgeblich.
  - `presentation_structure.md`: ältere Planung (12 Folien); Quelle für Wortlaut, Leitplanken und die Begriffsentscheidung. Teile sind überholt (Folienzahl, Titel „vier Wochen“).
  - `screenshots/`: ET und my_story_game (Landing Page, Story Mode).
  - Vorlage: `/Users/hoppmann/Downloads/20260731_group_meeting_ECA.pptx`.

## Grundidee

Persönlicher Erfahrungsbericht, kein allgemeiner KI-Vortrag und keine Aufzählung von Repository-Funktionen. Der Weg: ET als klassische Entwicklung (1,5 Jahre, vier Personen) -> ein Video mit extremen Geschwindigkeitsversprechen als Auslöser -> eigene Projekte mit KI ausprobieren -> Erkenntnis -> Schluss.

- **Kernbotschaft (entschieden):** KI ersetzt nicht mein Handwerk, sie vervielfacht, was ich damit umsetzen kann.
- **Schlusssatz (bleibt als Fazit):** If you do not understand the craft, AI mainly produces polished rubbish – just faster.
- **Abgrenzung Vibe-Coding / Agentic Engineering:** wird mündlich erklärt (Notizen der Titelfolie), steht nicht auf einer Folie. Vibe-Coding: schnelle, wenig kontrollierte Generierung. Agentic Engineering: strukturierte, mehrstufige KI-Entwicklung unter menschlicher Kontrolle. Die Hookline auf der Harness-Folie sagt es kurz: nicht mehr Code, sondern ein besserer Prozess.
- **Rolle des Vortragenden:** Ziel, Fachlichkeit, Architektur und Qualitätsmaßstab bestimmen und Ergebnisse prüfen; die KI übernimmt große Teile von Umsetzung, Prüfung und Dokumentation. Nicht behaupten, dass der Mensch keinen Code mehr schreibt. Vergleich nie „Mensch gegen Maschine“, sondern frühere eigene Arbeitsweise gegen KI-gestützte.
- **Take-home messages** sind optional: nur nach sinnvollen Abschnitten, nicht an jeder Station oder jedem Übergang. Pro Station zählt, den Fokus klar zu machen und das Projekt im Bild zu zeigen.

## Ablauf der Folien (Stand v9, Reihenfolge im Vortrag)

1. Titel
2. ET (Einstieg, ca. 2 Min.)
3. Auslöser Tielke (ca. 1 Min.)
4. my_story_game
5. Harness
6. ToDo Viewer
7. image_refiner
8. ET-core
9. Lessons learned
10. Conclusion (in der Datei vier Seiten 10a–10d, verbunden durch Morph)
11. Acknowledgment (Logos)
12. Disclaimer
13. Acknowledgment (der Owner füllt)

Stationsreihenfolge entschieden: my_story_game, Harness, ToDo-Viewer, image_refiner, ET-core. Der Einstieg (ET + Auslöser) dauert etwa 3 Minuten.

### Folie 1 – Titel

Text: Software Development with AI / From Vibe Coding to Agentic Engineering / Dr. Anselm Hoppmann / IBSM / 16 October 2026. Notiz: persönlicher Erfahrungsbericht plus die mündliche Abgrenzung.

### Folie 2 – ET (Einstieg)

- Eine Folie mit 3 Klicks (Patientenübersicht, Detailansicht, Process Builder), dann die Ausgangslage. Das jeweils alte Bild verschwindet, das neue erscheint. Das Publikum kennt ET; nur ganz kurz erklären.
- Inhalt: 1/3 Manage patients (Patienten anlegen, suchen, verwalten), 2/3 Fill in forms, 3/3 Build forms (neue Formulare und Abläufe im Process Builder).
- Ausgangslage: etwa 1,5 Jahre von der Idee bis zum jetzigen Stand, vierköpfiges Team, rund **200 %** gemeinsame Arbeitskraft (300 % war ein Tippfehler), „Software development is time-consuming“. Dahinter stecken Login, Datenbank, Backend und weitere Infrastruktur.
- Take-home: Entwicklung ist zeit- und ressourcenintensiv. Überleitung: der Auslöser.
- „Software development is time-consuming“ ist in der v10 eine abgehobene Hookline (eigener Kasten, vierter Klick), nicht mehr der dritte Stichpunkt.
- Behobener Fehler (v15): Schritt 1 und seine Bildunterschrift hatten aus der Vorlage einen Standard-Innenabstand, die Schritte 2 und 3 keinen; dadurch sprang der Text beim Wechsel. Neue Textfelder immer mit Innenabstand 0 anlegen.

### Folie 3 – Auslöser

- David Tielkes Video „Der Moment, der die Softwareentwicklung geändert hat!“ wird **nicht gezeigt**, nur genannt (Titel, Autor). Alle Aussagen sind als Behauptung des Videos gekennzeichnet, nicht als Beweis.
- Eigene Folie mit Aufbau per Klick (3 Klicks): die Behauptung (privates Management-Tool wurde in etwa vier Monaten zur Enterprise-Architektur, als vollständig autonom beschrieben; zuerst Mikromanagement, später Steuerung auf Architekturebene, auf der Folie: „First: micromanagement · later: steering the architecture“), die Vergleichswerte 93×/60×/25× je nach Annahmen, meine Reaktion („Do not simply believe it. Test it myself.“). Die frühere Schlusszeile („I did not want to debate AI productivity …“) ist gestrichen, weil die Reaktion schon die Hookline ist; der Gedanke bleibt im Sprechtext.
- Aussage: Ich wollte nicht über KI-Produktivität diskutieren, sondern sehen, was davon in meiner eigenen Arbeit übrig bleibt.

### Folie 4 – my_story_game: KI als Teil des Produkts

- **Botschaft:** Eine fertige, auslieferbare Architektur mit Text-to-Data als zentraler, anspruchsvoller Komponente. Das LLM ist ein Vorschlagsgenerator, nicht die Wahrheit; die Anwendung prüft und speichert den Weltzustand dauerhaft. Bild dazu: LLM „Die Tür wurde geöffnet“, Anwendung prüft und speichert „Tür X = offen“.
- **Aufbau (9 Klicks):** Story-Mode-Screenshot (Zug 0) links, Schritte rechts untereinander, jeder Schritt erscheint erst auf Klick (keine blasse Vorschau). Mit den Schritten wandern die Rahmen im Screenshot.
  - Klick 1 Free text (Rahmen um Erzähltext und Eingabefeld)
  - Klick 2 Data extraction (kein Rahmen), Klick 3 Validation (kein Rahmen)
  - Klick 4 Persistent state (Rahmen um das Menü links und die Datenkästen rechts)
  - Klick 5/6 ausgegraut als Nebenfunktion: Describe scene (from the world state), Generate scene image (Rahmen um das Szenenbild)
  - Klick 7 Abschlusspfeil: Current state -> Deliverable product with multiple player access (viele können parallel spielen; es ist kein Multiplayer-Spiel)
  - Klick 8/9 abgehobene Hookline im Kasten: „The LLM proposes information.“ (Text-Icon), „The application generates structured data.“ (Datenbank-Icon)
- Landing Page nicht auf der Folie. Icons: Linien-Icons (Sprechblase, Trichter, Prüfschild, Datenbank), Feinauswahl beim Bauen.
- Sprechtext: Mehrere Spieler arbeiten parallel, jeweils mit dauerhaftem Spielstand. Revisionierte Speicherung, Zusammenfassungen und gezielter Kontext senken Kontextmenge und Kosten der Modellaufrufe.
- Rolle des Vortragenden: „Ich habe nicht einfach einen Chatbot gebaut. Ich musste festlegen, was die Wahrheit des Spiels ist.“

### Folie 5 – Harness (Agent_Harness -> Claude_Harness)

- **Header:** Agentic Engineering: AI becomes part of the development process.
- **Zeitstrahl** oben mit vier Abschnitten: 1 Basic rules (22.–23. Jul; Docs, Tests, Backlog, Daily reports), 2 Control (24.–29. Jul; Freigaben, Worktrees, isolierte Tests), 3 Heavy (bis August; 105 Änderungen, 15 Regeldateien, 64 Fähigkeiten), 4 Claude (September; weniger Regulierung, schaltbare Module).
- **Kasten darunter** füllt sich mit den Features des Agent_Harness bis zur Überfüllung (Task decomposition, Testing, Governance, Security und so weiter). Je mehr Regeln, desto voller der Kasten.
- Dann legt sich die Box **ChatGPT issue** darüber (Text entschieden: „ChatGPT over-use issue“; Hintergrund: ein Nutzungsverbot für ChatGPT, weil es im Unternehmen zu exzessiv genutzt wurde, das ist der Anlass für den Wechsel zu Claude. In der v10 eingebaut; die Box zeigt nur diese Überschrift.). Danach leert sich der Kasten, und der aufgeräumte **Claude_Harness** erscheint mit fünf Modul-Schaltern: todo, daily, techdocs, development, semver (semver standardmäßig aus), pro Projekt konfigurierbar.
- Dann: „I define the goal, domain knowledge and quality standard. The AI handles large parts of implementation, checking and documentation.“ und die Hookline: „The difference between Vibe Coding and Agentic Engineering is not more code. It is a better process.“
- 8 Klicks: neu Klick 8, Box „Agentic Engineering requires solid guidance.“ (ohne Anleitung und Kontrolle keine KI-Entwicklung); der große Abstand nach dem Claude-Kasten ist verkleinert. Sprechtext: Ein Chatbot liefert Antworten, ein Entwicklungsagent bearbeitet Aufgaben. Ablauf Aufgabe -> Plan -> Umsetzung -> Tests -> Dokumentation -> Prüfung; Regeln werden nur geladen, wenn sie zur Aufgabe passen; Pflichtprüfungen laufen automatisch. Sicherheit präzise: KI ist nicht automatisch sicherer, aber ein kontrollierter Prozess kann Prüfungen konsequenter erzwingen.

### Folie 6 – ToDo Viewer

- **Überschrift:** ToDo Viewer: context becomes structured (and decoupled). Fokus: Kontextminimierung und Entkopplung von Planung und Umsetzung.
- **Screenshot** des echten Backlogs mit mehreren Projekten, ungekürzt (so geliefert). Hierarchie ist nicht der Fokus.
- **4 Klicks:** 1 Visualize my todos (Rahmen um die Todos). 2 Maintained by the AI, through an API to the viewer (Promptfeld als zugeschnittener Screenshot, z. B. „entry for the backlog: plan the UI rebuild“). 3 Context memory, Specs and notes (Rahmen um Notizen und Specs im Screenshot). 4 Entkopplungsgrafik „Plan today -> Specs and notes -> Execute later“ zusammen mit der Zeile „Plan today. Execute tomorrow. Less context, fewer tokens.“
- Sprechtext: Die KI liest nur, was sie braucht (erst Übersicht, Details bei Bedarf). Optional: Entscheidungen bleiben nachvollziehbar (discussed, decided, open); mehrere Ansichten (Baum, Abhängigkeiten, Kanban, Notizen). Gestrichen: „Mensch bestätigt Abschlüsse“ und „Vortrag selbst als Beispiel“.
- Offen: In der Grafik steht „Execute later“; die Alternative „Implement in three days“ wurde nicht entschieden.

### Folie 7 – image_refiner

- **Überschrift:** image_refiner: The AI controls the image and the recipe. Es kommen zwei Aspekte: die Bildschleife (Prompt -> LLM -> Bildprompt -> Text-zu-Bild -> Bewertung -> angepasste Gewichte) und, fast wichtiger, die Systemschleife: Das Menü aus Prompts, Kategorien und Regeln lässt sich fast vollständig über die KI steuern (extrahieren, anpassen, überschreiben).
- **6 Klicks:** 1 Prompt (Rahmen um Überschrift und Drehbuch im Szenen-Screenshot), 2 Generate (Rahmen um die Bilder oben), 3 Evaluate (Rahmen um die Bewertung „Gefällt mir“), 4 Adapt (zweiter Screenshot mit den Gewichten, Rahmen um die Gewichte), 5 die drei Module Batch / Scene / Refine (wieder der erste Screenshot), 6 Block „The AI can control the recipe itself“; dabei wechselt der Screenshot zum Assistenten (die KI schlägt neue Unterkategorien für „scene“ vor, die Kategorienliste wird dadurch geändert).
- Module: Batch (Zufallselemente aus Kategorien, Bewertung passt Gewichte an), Scene (Bilderfolge für eine Szene), Refine (ein Bild iterativ anpassen).
- Nur im Sprechtext: Das LLM beschreibt das erzeugte Bild und vergleicht Eingabe und Ergebnis auf Abweichungen. Keine Take-away-Zeile auf der Folie.
- Rahmenfarben im Rot und Grau des Templates (Vorschlag, nicht bestätigt).
- Bekannter Fehler (behoben): Der Strich unter Adapt war anfangs von Beginn an sichtbar; in der v9 ist das korrigiert, beim Test darauf achten.

### Folie 8 – ET-core: from prototypes to production

- **Besonderheit:** Alle anderen Projekte waren Prototypen. ET ist produktiver Code, der im Produktivsystem ankommt; hier darf nichts schiefgehen (wird nur gesagt, steht nicht auf der Folie). Das ist der Transfer von den Prototypen zur funktionierenden Anwendung. Die Folie belegt vorab den Schlusssatz (Handwerk zählt).
- **Überschrift (entschieden 2026-10-09, ersetzt „from prototypes to production“; in v12 noch alt):** „ET-core: Agentic Engineering delivers production-ready code“.
- **Bild (entschieden, schematisch für Laien: Haus gegen Siedlung):**
  - **Before:** ein großes Haus mit einem Dach. Fundament „Application logic“, darüber die Räume Patients, Forms, Processes, Navigation. Alles unter einem Dach, nichts lässt sich herauslösen. Beschriftung: „Everything under one roof“.
  - **Now:** eine Siedlung. In der Mitte das große Haus „ET-core“ mit ein paar Beispielfunktionen (Plugin system, Navigation, Logger, Store · API; nur so viele, wie Platz finden). Außen herum kleinere Häuser, über Wege verbunden: ProcessManager, ProcessBuilder (geplant, durchgezogen) und Module 3, Module 4 (gestrichelt, bleiben als Platzhalter: es wird erweitert werden). Beschriftung: „A small core, every function in its own house“.
  - Der Vorteil für Laien: Im Haus muss man für einen neuen Raum alles umbauen; in der Siedlung baut man ein neues Haus und legt einen Weg dorthin.
  - Die vier Layout-Varianten kommen in diesem Bild nicht vor (nur Beispiel für Plugins).
  - Skizze (nur schematisch, Details wie Symbole und Farben beim Bauen): Haus mit Räumen links, Siedlung rechts, Pfeil dazwischen.
- **Statuszeile (entschieden):** Implemented: Core · Plugin-System · Navigation · vier Beispiel-Layouts · Store · API · Authentication (Store, API und Authentication werden bis zum Vortrag fertig). Next: Plugins ProcessManager, ProcessBuilder.
- **Take-home-Kasten unten (entschieden, Vorschlag von ChatGPT bleibt):** „AI cannot replace architecture. It can help implement a good architecture more consistently and faster.“ Gemeint ist: Die KI macht das Coding, aber man muss sein Handwerk selbst kennen. (Andere Formulierungen wurden verworfen.)
- **Sprechtext (Entwurf von ChatGPT, übernehmen):** „Unlike the other projects, ET is not just a prototype. It is productive software, so reliability matters. The migration is still in progress: the core, plugin system, navigation, four example layouts, store, API and authentication are working. The first plugins, ProcessManager and ProcessBuilder, are next. I define the boundaries and quality requirements. AI helps me implement and verify the architecture faster.“ Der Satz „hier darf nichts schiefgehen“ gehört dazu und wird gesprochen.
- **Wege und Türen (v12):** Statt gerader Linien geschwungene, gepunktete Trampelpfade (zu Module 3 und 4 heller). Jedes kleine Haus hat eine Tür zum Pfad. Das Kernhaus hat genau eine Tür (unten, ohne Beschriftung): die gemeinsame Schnittstelle, über die alle Module angebunden werden; das erklärt der Owner mündlich. Alle Pfade laufen unter dem Kernhaus zusammen und führen zu dieser Tür.
- **Einstieg (v12):** Die Folie startet leer bis auf den Titel und den Satz „Prototypes may break. Production must not.“ (Vorschlag, „Production must not.“ in Rot). Der Owner sagt dazu einen einleitenden Satz.
- **Klickfolge (v12):** Klick 1: Einstiegssatz verschwindet, „Before“ (Haus) erscheint. Klick 2: das ganze „Now“ auf einmal (Pfeil, Siedlung, Pfade, Türen). Klick 3: Statuszeilen. Klick 4: Take-home-Kasten.
- **Offen:** visuelle Prüfung durch den Owner (Farben, Größen, Texte in den Häusern), Zeitanteil.
- Rolle des Vortragenden: Grenzen und Ziele vorgeben, schneller umsetzen und prüfen.

### Folie 9 – Auswertung: Lessons learned (entschieden)

- **Überschrift (entschieden):** „From exploratory prototyping to production-ready code“.
- Tabelle Project | Lesson learned, eine Zeile pro Klick. Englische Zeilen (entschieden): my_story_game: „An LLM extracts structured data from free text, the backend checks and stores it.“ · Harness: „Control over the process has to be systematic.“ · ToDo Viewer: „Decouple planning and execution, save tokens.“ · image_refiner: „Several AI systems and settings can work together in one loop.“ · ET-core: „Complex, sustainable architectures become feasible.“
- Inhaltliche Grundlage (Owner):
  - my_story_game: strukturiertes Extrahieren und Ablegen von Daten durch LLM und Backend.
  - Harness: Kontrolle über den Prozess systematisieren.
  - ToDo-Viewer: Planung und Ausführung entkoppeln, Tokens sparen.
  - image_refiner: komplexe Verzahnung verschiedener KI-Systeme und Einstellungen.
  - ET-core: komplexe, tragfähige Architekturen werden gut umsetzbar.
- Die ältere Tabelle „Was hat sich verändert?“ ist damit abgelöst.
- Keine Produktivitätszahl ohne geklärte Zählweise.

### Folie 10 – Conclusion (entschieden)

- **Überschrift:** „Conclusion“.
- Zwei Sätze: oben schwarz „If you know your craft, AI becomes a powerful tool that massively accelerates what you can achieve.“, unten rot „If you do not understand the craft, AI mainly produces polished rubbish – just faster.“
- **Bilder als Verwandlung** (einfache Formen im Stil der Häuser von Folie 8): eine kleine Hütte verwandelt sich in ein Schloss; ein brauner Kackhaufen verwandelt sich in einen glänzenden Haufen mit Funkeln und Regenbogen.
- **Technik:** PowerPoint-Übergang „Morphen“ (Morph). Dafür besteht Folie 10 aus vier Folien, die wie Klicks wirken: 10a Satz 1 und Hütte; 10b Hütte wird zum Schloss; 10c Satz 2 und Haufen erscheinen; 10d Haufen wird bunt und glänzt. Ab v15 als Emoji-Bild aus Noto Emoji (Google, Apache-Lizenz 2.0, geladen am 2026-10-09 von github.com/googlefonts/noto-emoji, 2D/png/512): 10c das Original 💩, 10d eine selbst erzeugte Regenbogen-Version mit Glanzlichtern, dazu das Einhorn 🦄 und Funkeln. Der Regenbogen läuft als Bogen über Haufen und Einhorn, mit Abstand.
- Warum mehrere Folien: Morph ist ein Übergang zwischen Folien, keine Animation innerhalb einer Folie; beim Vortrag wirkt es wie Klicks. Die zusammengehörigen Formen tragen gleiche Namen mit „!!“, damit Morph sie verwandelt; Neues blendet ein. Ohne Morph-Unterstützung fällt PowerPoint auf Überblenden zurück.

### Folie 11 – Acknowledgment (Logos)

- OpenAI-Blütensymbol (mit „ChatGPT“) und das Claude-Code-Logo, ohne Zuordnung, was welches Werkzeug gemacht hat. Höchstens eine allgemeine Zeile zu den Rollen: Sparring partner · junior developer · discussion partner · graphic designer.
- Logos geladen am 2026-10-09 von den offiziellen Seiten (openai.com/brand: openai-logos.zip; anthropic.com/press-kit: Anthropic media resources.zip). Verwendet: OAI_OpenAI-Blossom_Black.png, Claude Code logo - Slate.png. Markenregeln: Logo unverändert, keine Unterstützung durch die Firmen suggerieren.

### Folie 12 – Disclaimer

- Header: „Disclaimer“. Text (entschieden): „Every line of code, every note and every slide was created by AI.“ Die Folie startet leer (nur Überschrift); Klick 1: dieser Satz; Klick 2: eine zweite, kleinere Zeile „The decisions were mine.“

### Folie 13 – Acknowledgment (das echte)

- Leere Folie mit Überschrift „Acknowledgment“; der Owner füllt sie selbst.

## Zeit (grobe Schätzung, 2026-10-09)

| Folie | Inhalt | Klicks | Minuten |
|---|---|---|---|
| 1 | Titel, mündliche Abgrenzung Vibe Coding / Agentic Engineering | 0 | 1,0 |
| 2 | ET | 4 | 1,5 |
| 3 | Auslöser Tielke | 3 | 1,0 |
| 4 | my_story_game | 9 | 2,5 |
| 5 | Harness | 8 | 2,5 |
| 6 | ToDo Viewer | 4 | 1,5 |
| 7 | image_refiner | 6 | 1,5 |
| 8 | ET-core | 4 | 2,0 |
| 9 | Lessons learned | 5 | 1,0 |
| 10 | Conclusion (vier Morph-Stufen) | 3 | 1,0 |
| 11 | Acknowledgment (Logos) | 0 | 0,25 |
| 12 | Disclaimer | 2 | 0,25 |
| 13 | Acknowledgment (echt) | 0 | 0,5 |
| | **Summe** | | **≈ 16,5** |

- Mit 5 Minuten Fragen etwa 21 bis 22 Minuten. Der Owner sagt: 20 Minuten Vortrag wären auch in Ordnung, überall wird nur wenig erzählt.
- Falls gekürzt werden muss: zuerst my_story_game und Harness (die meisten Klicks), dann image_refiner.

## Offen

- Folie 13 (echtes Acknowledgment) füllt der Owner.
- Zeit im Probelauf messen und mit der Schätzung vergleichen.
- Entkopplungsgrafik: „Execute later“ oder „Implement in three days“.
- Visuelle Prüfung und alle Animationen (nur der Owner kann abspielen).
- Folien bauen/schärfen: Screenshots und Icons fertig einbauen, Folie für Folie schärfen, englische Formulierungen für ein nicht rein informatisches Publikum vereinfachen, Probelauf.

## Quellen zur Begriffswahl

- Martin Fowler: https://martinfowler.com/bliki/AgenticProgramming.html
- Google Cloud: https://cloud.google.com/discover/what-is-agentic-coding
- IBM: https://www.ibm.com/think/topics/agentic-coding
