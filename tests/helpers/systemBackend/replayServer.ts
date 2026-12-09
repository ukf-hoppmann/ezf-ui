/**
 * Replay-Server für die Systemtests: spielt die Antworten aus
 * `tests/fixtures/backend/` ab (erzeugt mit `harToFixtures.ts`), damit die
 * App ohne echtes Backend läuft (z. B. in der Cloud).
 *
 * - Eine Anfrage wird über Methode + Pfad + Query (exakt wie aufgezeichnet)
 *   gefunden und mit dem aufgezeichneten Status und Body beantwortet.
 * - Die Patienten hält er im Speicher (Anfang: die aufgezeichnete Liste aller
 *   Patienten). Abfragen der Patiententabelle (`getPatientList`,
 *   `getTableRowCount`) beantwortet er daraus durch Filtern nach
 *   Teilzeichenketten in PIZ, Vorname und Nachname (`patientFilter.ts`);
 *   `POST /persistPatient` fügt den Patienten aus dem Body hinzu oder ersetzt
 *   ihn (Antwort wie aufgezeichnet, sonst 204). `POST /__replay/reset` stellt
 *   den Anfangszustand wieder her; der Zustand lebt nur im Speicher.
 * - Die Anmeldung beantwortet der Server selbst und mit Zustand (Cookie).
 * - Eine Anfrage ohne Mitschnitt bekommt 404 und wird gemerkt; `describeUnknownRequests`
 *   macht daraus einen lesbaren Bericht.
 */
import { readdirSync, readFileSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { FixtureEntry, FixtureFile } from "./harToFixtures";
import { answerPatientQuery, initialPatients, readableFilter } from "./patientFilter";

/** Der Ordner mit den Mitschnitten. */
const defaultFixtureFolder = fileURLToPath(new URL("../../fixtures/backend", import.meta.url));

/** Cookie, das den angemeldeten Zustand anzeigt. */
const loginCookie = "replay-login";

export interface ReplayServerOptions {
	/** Ordner mit den Fixture-Dateien; Vorgabe `tests/fixtures/backend`. */
	fixtureFolder?: string;
	/** Port; Vorgabe 0, das System sucht einen freien. */
	port?: number;
	/** Adresse der App, zu der `/login` zurückleitet; auch später mit `setAppUrl`. */
	appUrl?: string;
}

/** Eine Anfrage, für die es keinen Mitschnitt gibt. */
export interface UnknownRequest {
	method: string;
	path: string;
	query: string;
	/** Bei Tabellenabfragen der lesbare Filter. */
	filter?: unknown;
}

export interface ReplayServer {
	/** Adresse des Servers, z. B. `http://127.0.0.1:41234`. */
	url: string;
	/** Stellt die Patienten wie beim Start wieder her. */
	reset(): void;
	/** Setzt die Adresse der App (Ziel der Umleitung nach `/login`). */
	setAppUrl(appUrl: string): void;
	/** Anfragen ohne Mitschnitt, ohne Wiederholungen, in der Reihenfolge des ersten Auftretens. */
	unknownRequests(): UnknownRequest[];
	/** Die Liste der unbekannten Anfragen als Text; leer, wenn es keine gab. */
	describeUnknownRequests(): string;
	close(): Promise<void>;
}

/** Alle aufgezeichneten Einträge des Ordners: Dateien alphabetisch, Einträge in Aufnahmereihenfolge. */
export function loadEntries(folder: string): FixtureEntry[] {
	const entries: FixtureEntry[] = [];
	for (const name of readdirSync(folder).filter((file) => file.endsWith(".json")).sort()) {
		const file = JSON.parse(readFileSync(join(folder, name), "utf8")) as FixtureFile;
		entries.push(...file.entries);
	}
	return entries;
}

function requestKey(method: string, path: string, query: string): string {
	return `${method.toUpperCase()} ${path}?${query}`;
}

/** Startet den Replay-Server auf einem freien Port. */
export async function startReplayServer(options: ReplayServerOptions = {}): Promise<ReplayServer> {
	const entries = loadEntries(options.fixtureFolder ?? defaultFixtureFolder);
	// Bei gleicher Anfrage (Methode, Pfad, Query) gewinnt der letzte Eintrag; die Anmeldung wird gesondert beantwortet.
	const fixtures = new Map(entries.map((entry) => [requestKey(entry.method, entry.path, entry.query), entry]));
	const unknown = new Map<string, UnknownRequest>();
	const startPatients = initialPatients(entries);
	let patients = startPatients.map((patient) => ({ ...patient }));
	const reset = () => {
		patients = startPatients.map((patient) => ({ ...patient }));
	};
	/** Fügt den Patienten hinzu (neu) oder ersetzt den mit gleicher `id`. */
	const persist = (body: unknown) => {
		const { is_new: isNew, patient_core: patient } = (body ?? {}) as { is_new?: boolean; patient_core?: Record<string, unknown> };
		if (!patient || typeof patient.id !== "string") return;
		const index = patients.findIndex((existing) => existing.id === patient.id);
		if (index === -1) {
			if (isNew !== false) patients.push({ ...patient });
		} else {
			patients[index] = { ...patient };
		}
	};
	let appUrl = options.appUrl;
	let serverUrl = "";

	/** Der aufgezeichnete Body der Anmeldeprüfung mit Erfolg (letzte 200-Antwort). */
	const authenticatedEntry = entries.filter((e) => e.path === "/isAuthenticated" && e.status === 200).pop();
	const unauthenticatedEntry = entries.filter((e) => e.path === "/isAuthenticated" && e.status === 401).pop();

	const rememberUnknown = (method: string, path: string, query: string) => {
		const key = requestKey(method, path, query);
		if (unknown.has(key)) return;
		const filter = readableFilter(query);
		unknown.set(key, { method, path, query, ...(filter !== undefined && { filter }) });
	};

	const sendEntry = (res: ServerResponse, entry: FixtureEntry, headers: Record<string, string | string[]> = {}) => {
		const hasBody = entry.body !== null && entry.body !== undefined;
		res.writeHead(entry.status, {
			...(hasBody && { "content-type": entry.contentType ?? "application/json" }),
			...headers,
		});
		res.end(hasBody ? JSON.stringify(entry.body) : undefined);
	};

	const readBody = (req: IncomingMessage) =>
		new Promise<unknown>((resolve) => {
			const chunks: Buffer[] = [];
			req.on("data", (chunk: Buffer) => chunks.push(chunk));
			req.on("end", () => {
				try {
					resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
				} catch {
					resolve(undefined);
				}
			});
		});

	const handle = async (req: IncomingMessage, res: ServerResponse) => {
		const origin = req.headers.origin;
		const cors: Record<string, string> = origin
			? { "access-control-allow-origin": origin, "access-control-allow-credentials": "true", vary: "Origin" }
			: {};
		const method = (req.method ?? "GET").toUpperCase();
		const rawUrl = req.url ?? "/";
		const split = rawUrl.indexOf("?");
		const path = split === -1 ? rawUrl : rawUrl.slice(0, split);
		const query = split === -1 ? "" : rawUrl.slice(split + 1);

		if (method === "OPTIONS") {
			res.writeHead(204, {
				...cors,
				"access-control-allow-methods": "GET, POST, PUT, DELETE, OPTIONS",
				"access-control-allow-headers": String(req.headers["access-control-request-headers"] ?? "content-type"),
				"access-control-max-age": "600",
			});
			res.end();
			return;
		}

		const loggedIn = (req.headers.cookie ?? "").split(";").some((part) => part.trim() === `${loginCookie}=1`);

		if (method === "GET" && path === "/getLoginUrl") {
			res.writeHead(200, { ...cors, "content-type": "application/json" });
			res.end(JSON.stringify(`${serverUrl}/login`));
			return;
		}
		if (method === "GET" && path === "/login") {
			// Wie das echte Backend: Cookie setzen, zurück zur App.
			res.writeHead(303, {
				...cors,
				"set-cookie": `${loginCookie}=1; Path=/; SameSite=Lax; HttpOnly`,
				location: `${appUrl ?? fixtures.get(requestKey("GET", "/login", ""))?.location ?? "/"}/`.replace(/\/+$/, "/"),
			});
			res.end();
			return;
		}
		if (method === "GET" && path === "/isAuthenticated") {
			const entry = loggedIn ? authenticatedEntry : unauthenticatedEntry;
			if (entry) {
				sendEntry(res, entry, cors);
			} else {
				rememberUnknown(method, path, query);
				res.writeHead(loggedIn ? 404 : 401, cors);
				res.end();
			}
			return;
		}
		if (method === "GET" && path === "/getLogoutUrl") {
			res.writeHead(200, { ...cors, "content-type": "application/json" });
			res.end(JSON.stringify(appUrl ?? serverUrl));
			return;
		}
		if (method === "GET" && path === "/getlogout") {
			res.writeHead(200, { ...cors, "set-cookie": `${loginCookie}=; Path=/; SameSite=Lax; Max-Age=0` });
			res.end();
			return;
		}

		// Ein Mitschnitt gewinnt; Patientenabfragen ohne Mitschnitt werden aus der aufgezeichneten Gesamtliste abgeleitet.
		if (method === "POST" && path === "/__replay/reset") {
			reset();
			res.writeHead(204, cors);
			res.end();
			return;
		}
		if (method === "POST" && path === "/persistPatient") {
			persist(await readBody(req));
			const recorded = entries.filter((e) => e.method === "POST" && e.path === "/persistPatient").pop();
			if (recorded) sendEntry(res, recorded, cors);
			else {
				res.writeHead(204, cors);
				res.end();
			}
			return;
		}

		// Patientenabfragen kommen aus dem Speicher; sonst gilt der Mitschnitt (exakt wie aufgezeichnet).
		const entry = answerPatientQuery(method, path, query, patients) ?? fixtures.get(requestKey(method, path, query));
		if (entry) {
			sendEntry(res, entry, cors);
			return;
		}
		rememberUnknown(method, path, query);
		res.writeHead(404, { ...cors, "content-type": "application/json" });
		res.end(JSON.stringify({ userMessage: "Kein Mitschnitt für diese Anfrage", detailedMessage: `${method} ${rawUrl}` }));
	};

	const server = createServer((req, res) => void handle(req, res));
	await new Promise<void>((resolve, reject) => {
		server.once("error", reject);
		server.listen(options.port ?? 0, "127.0.0.1", resolve);
	});
	serverUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

	return {
		url: serverUrl,
		reset,
		setAppUrl(url) {
			appUrl = url.replace(/\/+$/, "");
		},
		unknownRequests: () => [...unknown.values()],
		describeUnknownRequests() {
			if (unknown.size === 0) return "";
			const lines = [...unknown.values()].map((item) => {
				const where = `${item.method} ${item.path}${item.query ? `?${item.query}` : ""}`;
				return item.filter === undefined ? `  ${where}` : `  ${where}\n    Filter: ${JSON.stringify(item.filter)}`;
			});
			return `Anfragen ohne Mitschnitt (${unknown.size}, Antwort 404):\n${lines.join("\n")}`;
		},
		close: () =>
			new Promise<void>((resolve, reject) => {
				server.closeAllConnections();
				server.close((error) => (error ? reject(error) : resolve()));
			}),
	};
}
