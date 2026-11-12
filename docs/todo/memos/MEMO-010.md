# MEMO-010
Uid: 6ee59ecd-7ad0-4e9a-800a-71755fa9b434
Summary: Auswahlfelder im FormView (Auswahl, Ja/Nein) sind vorerst native Selects; im Browser ansehen und entscheiden, ob das MUI-Menü passender aussieht
Status: waiting
Topic: TOPIC-001
Review: 2026-11-21T19:23:07.458135Z
Mode: any
Created: 2026-10-22T19:23:07.46338Z
Updated: 2026-10-22T19:23:59.982072Z
Archived: false
Deleted: 2026-10-22T19:23:59.982072Z
Links:
- reference ezf-ui:TASK-065

Entscheidung vom 2026-10-22 (TASK-065): Auswahl- und Ja/Nein-Felder im `FormView` werden vorerst als native Selects gebaut, wie das Geschlecht in `PatientForm`. Das geschlossene Feld sieht aus wie die übrigen MUI-Felder (Rahmen, Label, Theme). Die aufgeklappte Liste kommt vom Browser und Betriebssystem, nicht von MUI; Schrift, Hover und im Dunkelmodus die Farben können vom Rest abweichen (nicht geprüft).

Zu prüfen, sobald der Owner das Formular in der echten App sieht: Stört die native Liste? Wenn ja, auf das MUI-Menü umbauen.

Umbau: Beide Feldtypen nutzen dieselbe Komponente `ChoiceField`, der Umbau betrifft also diese eine Datei und ihre Tests. Der Aufwand ist klein. Folge: Die Tests wählen dann nicht mehr per `selectOptions` am Select, sondern öffnen das Menü und klicken die Option; ein späterer Selenium-Ablauf (STORY-012) braucht dafür Test-IDs auf den Menü-Einträgen.
