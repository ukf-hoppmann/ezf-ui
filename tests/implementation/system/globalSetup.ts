import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import type { TestProject } from "vitest/node";
import { replayConfigJson } from "../../helpers/systemBackend/configJsonPlugin";
import { startReplayServer } from "../../helpers/systemBackend/replayServer";
import { systemTestSettings } from "./settings";

declare module "vitest" {
	export interface ProvidedContext {
		/** Adresse der App im Replay-Modus; sonst nicht gesetzt (dann gilt `baseUrl` aus den Einstellungen). */
		systemTestBaseUrl?: string;
		/** Adresse des Replay-Servers im Replay-Modus; der Läufer setzt vor jedem Test seinen Zustand zurück. */
		systemTestReplayUrl?: string;
	}
}

const viteConfigFile = fileURLToPath(new URL("../../../configs/vite/vite.config.ts", import.meta.url));

/**
 * Vitest-`globalSetup` der Systemtests. Bei `replay: false` startet nichts und
 * alles läuft gegen `baseUrl`. Bei `replay: true` startet erst der Replay-Server,
 * dann ein Vite-Dev-Server der App, die auf ihn zeigt; die Adresse der App
 * geht über `provide` an die Tests. Am Ende meldet der Lauf die Anfragen ohne Mitschnitt.
 */
export default async function setup(project: TestProject): Promise<(() => Promise<void>) | void> {
	if (!systemTestSettings().replay) return;

	const replay = await startReplayServer();
	// Gleicher Host (127.0.0.1) für App und Replay-Server: Das Anmelde-Cookie (SameSite=Lax) gilt nur bei derselben Site.
	const dev = await createServer({
		configFile: viteConfigFile,
		plugins: [replayConfigJson(replay.url)],
		server: { host: "127.0.0.1", port: 0, strictPort: false, open: false },
		clearScreen: false,
	});
	try {
		await dev.listen();
		const appUrl = dev.resolvedUrls?.local[0]?.replace(/\/$/, "");
		if (!appUrl) throw new Error("Der Dev-Server meldet keine Adresse.");
		replay.setAppUrl(appUrl);
		project.provide("systemTestBaseUrl", appUrl);
		project.provide("systemTestReplayUrl", replay.url);
		console.log(`Replay-Modus: App ${appUrl}, Replay-Server ${replay.url}`);
	} catch (error) {
		await dev.close();
		await replay.close();
		throw error;
	}

	return async () => {
		await dev.close();
		const report = replay.describeUnknownRequests();
		console.log(report === "" ? "Replay-Server: alle Anfragen hatten einen Mitschnitt." : report);
		await replay.close();
	};
}
