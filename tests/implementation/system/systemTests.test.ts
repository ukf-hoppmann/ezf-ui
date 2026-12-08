import { loginScenario } from "./scenarios/login";
import { navigationReloadScenario } from "./scenarios/navigationReload";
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
	// builder: {
	// 	description: "Kurze Beschreibung des Tests",
	// 	scenario: builderScenario, // aus ./scenarios/builder.ts
	// },
});
