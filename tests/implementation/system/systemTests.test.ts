import { loginScenario } from "./scenarios/login";
import { navigationReloadScenario } from "./scenarios/navigationReload";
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
	// builder: {
	// 	description: "Kurze Beschreibung des Tests",
	// 	scenario: builderScenario, // aus ./scenarios/builder.ts
	// },
});
