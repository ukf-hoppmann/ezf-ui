import { builderCreateAllScenario } from "./scenarios/builderCreateAll";
import { builderJsonViewScenario } from "./scenarios/builderJsonView";
import { builderRemoveRestoreScenario } from "./scenarios/builderRemoveRestore";
import { loginScenario } from "./scenarios/login";
import { navigationReloadScenario } from "./scenarios/navigationReload";
import { patientLinkScenario } from "./scenarios/patientLink";
import { patientMasterDataScenario } from "./scenarios/patientMasterData";
import { patientRowActionsScenario } from "./scenarios/patientRowActions";
import { patientSearchScenario } from "./scenarios/patientSearch";
import { patientTableScenario } from "./scenarios/patientTable";
import { runSystemTests } from "./steps/runSystemTests";

// Der Starter: alle Systemtests mit kurzer Beschreibung. Welche laufen und in
// welchem Browser, steht in settings.ts (siehe tests/README.md).
runSystemTests({
	login: {
		description: "App öffnen, anmelden, Tab-Leiste sichtbar",
		scenario: loginScenario,
	},
	navigationReload: {
		description: "Tab Prozesse, Sidebar Builder, Neuladen: Ansicht unverändert",
		scenario: navigationReloadScenario,
	},
	patientTable: {
		description: "Übersicht, Zeile anklicken, Neuladen: gleicher piz, Zeile weiter markiert",
		scenario: patientTableScenario,
	},
	patientRowActions: {
		description: "Übersicht: Doppelklick und Menü-Aktion öffnen die Prozesse, der Stift die Stammdaten",
		scenario: patientRowActionsScenario,
	},
	patientSearch: {
		description: "Kopfzeile: Teil der PIZ, dann Teil des Namens eintippen, Treffer wählen: piz in der Adresse, Feld zeigt den Patienten",
		scenario: patientSearchScenario,
	},
	patientLink: {
		description: "Patient per Link öffnen, Neuladen, Tab und Sidebar wechseln: piz bleibt, Ansichts-Parameter fallen weg",
		scenario: patientLinkScenario,
	},
	patientMasterData: {
		description: "Neuen Patienten anlegen, Stammdaten ändern und speichern: Tabelle und Kopfzeile zeigen den neuen Stand",
		scenario: patientMasterDataScenario,
	},
	builderCreateAll: {
		description: "Builder, Vorlage Organoids: alle Feldtypen und ein Unterformular anlegen, JSON des Entwurfs prüfen, speichern",
		scenario: builderCreateAllScenario,
	},
	builderRemoveRestore: {
		description: "Builder, Vorlage Organoids: Feld und Unterformular entfernen, Feld wiederherstellen, Auswahlen und Voreinstellung setzen, JSON mit Entfernten, speichern",
		scenario: builderRemoveRestoreScenario,
	},
	builderJsonView: {
		description: "Builder, Vorlage Organoids, JSON: Karten, Einklappen, Suche, Im JSON zeigen, Schließen ohne Änderung",
		scenario: builderJsonViewScenario,
	},
});
