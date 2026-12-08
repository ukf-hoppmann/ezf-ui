import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const templatePath = fileURLToPath(new URL("../../fixtures/config/config.json", import.meta.url));

/** Platzhalter für die Adresse des Backends in der Vorlage. */
const placeholder = "__REPLAY_URL__";

/**
 * Vite-Plugin für die Systemtests im Replay-Modus: Liefert `/config.json` aus
 * der Vorlage `tests/fixtures/config/config.json`, mit `api.url` = Adresse des
 * Replay-Servers; `public/config.json` bleibt unberührt.
 */
export function replayConfigJson(replayUrl: string): Plugin {
	return {
		name: "system-test-replay-config",
		configureServer(server) {
			server.middlewares.use((req, res, next) => {
				if (req.url?.split("?")[0] !== "/config.json") return next();
				const body = readFileSync(templatePath, "utf8").split(placeholder).join(replayUrl);
				res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
				res.end(body);
			});
		},
	};
}
