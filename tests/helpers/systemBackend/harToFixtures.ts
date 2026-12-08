/**
 * Turns browser recordings (HAR files) into the fixtures of the replay
 * backend for the system tests.
 *
 * Only the calls to the backend are kept: method, path, query, status, the
 * body of the answer and, for a redirect, its target without the host.
 * Headers and cookies are dropped, so no login data ends up in the repo.
 * Each HAR file becomes one fixture file with the same name, e.g.
 * `03-suche.har` → `tests/fixtures/backend/03-suche.json`.
 *
 * Call (Node 22.18 or newer runs TypeScript directly):
 *
 *   node tests/helpers/systemBackend/harToFixtures.ts <HAR file or folder> [--backend <host>] [--out <folder>]
 *
 * `--backend` is the host of the backend in the recording (default
 * `backend.et.localhost`), `--out` the target folder (default
 * `tests/fixtures/backend`).
 */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

interface HarEntry {
	request: { method: string; url: string; postData?: { text?: string } };
	response: {
		status: number;
		headers: { name: string; value: string }[];
		content: { mimeType?: string; text?: string; encoding?: string };
	};
}

/** One recorded call to the backend, as the replay backend reads it. */
export interface FixtureEntry {
	method: string;
	/** Path of the endpoint, e.g. `/getPatientList`. */
	path: string;
	/** The query exactly as the app sent it, without `?`; empty when there is none. */
	query: string;
	/** The filter of a table query in readable form; only for reading, the replay matches on `query`. */
	filter?: unknown;
	/** The body the app sent (e.g. for `persistPatient`), parsed when it is JSON. */
	requestBody?: unknown;
	status: number;
	contentType?: string;
	/** Target of a redirect without the host, e.g. `/`. */
	location?: string;
	/** The answer, parsed when it is JSON; `null` when it had none. */
	body: unknown;
}

export interface FixtureFile {
	/** The HAR file the entries come from. */
	source: string;
	entries: FixtureEntry[];
}

/** Words that must not appear in a fixture; a hit is reported, not removed. */
const suspicious = /token|bearer|password|passwort|secret|session|cookie|jwt/i;

function parseJson(text: string | undefined): unknown {
	if (text === undefined || text === "") return null;
	try {
		return JSON.parse(text);
	} catch {
		return text;
	}
}

/** The filter of a table query (`query=table=…&filter=<base64 JSON>`), decoded for reading. */
function readableFilter(query: string): unknown {
	const inner = new URLSearchParams(query).get("query");
	const filter = inner === null ? null : new URLSearchParams(inner).get("filter");
	if (!filter) return undefined;
	try {
		return JSON.parse(Buffer.from(filter, "base64").toString("utf8"));
	} catch {
		return undefined;
	}
}

function toEntry(entry: HarEntry): FixtureEntry {
	const url = new URL(entry.request.url);
	const { content, headers, status } = entry.response;
	const text = content.encoding === "base64" && content.text ? Buffer.from(content.text, "base64").toString("utf8") : content.text;
	const location = headers.find((header) => header.name.toLowerCase() === "location")?.value;
	const query = url.search.replace(/^\?/, "");
	const filter = readableFilter(query);
	return {
		method: entry.request.method,
		path: url.pathname,
		query,
		...(filter !== undefined && { filter }),
		...(entry.request.postData?.text !== undefined && { requestBody: parseJson(entry.request.postData.text) }),
		status,
		...(content.mimeType && { contentType: content.mimeType }),
		...(location !== undefined && { location: new URL(location, url).pathname }),
		body: parseJson(text),
	};
}

/** The calls to `backendHost` in a HAR file; calls repeated with the same answer are kept once. */
export function convertHar(har: { log: { entries: HarEntry[] } }, backendHost: string): FixtureEntry[] {
	const seen = new Set<string>();
	const entries: FixtureEntry[] = [];
	for (const harEntry of har.log.entries) {
		if (new URL(harEntry.request.url).host !== backendHost) continue;
		const entry = toEntry(harEntry);
		const key = JSON.stringify(entry);
		if (seen.has(key)) continue;
		seen.add(key);
		entries.push(entry);
	}
	return entries;
}

function harFiles(input: string): string[] {
	if (!statSync(input).isDirectory()) return [input];
	return readdirSync(input)
		.filter((name) => name.endsWith(".har"))
		.sort()
		.map((name) => join(input, name));
}

function option(args: string[], name: string, fallback: string): string {
	const index = args.indexOf(name);
	return index === -1 ? fallback : (args[index + 1] ?? fallback);
}

function main(args: string[]) {
	const input = args.find((arg, index) => !arg.startsWith("--") && !args[index - 1]?.startsWith("--"));
	if (input === undefined) {
		console.error("Aufruf: node tests/helpers/systemBackend/harToFixtures.ts <HAR-Datei oder Ordner> [--backend <host>] [--out <Ordner>]");
		process.exit(1);
	}
	const backendHost = option(args, "--backend", "backend.et.localhost");
	const out = option(args, "--out", "tests/fixtures/backend");
	mkdirSync(out, { recursive: true });
	let warnings = 0;
	for (const file of harFiles(input)) {
		const entries = convertHar(JSON.parse(readFileSync(file, "utf8")), backendHost);
		const fixture: FixtureFile = { source: basename(file), entries };
		const target = join(out, `${basename(file, ".har")}.json`);
		writeFileSync(target, `${JSON.stringify(fixture, null, "\t")}\n`);
		console.log(`${basename(file)} → ${target}: ${entries.length} Aufrufe`);
		for (const entry of entries) {
			const hit = JSON.stringify({ body: entry.body, requestBody: entry.requestBody }).match(suspicious);
			if (hit) {
				warnings++;
				console.warn(`  Prüfen: „${hit[0]}“ in ${entry.method} ${entry.path}`);
			}
		}
	}
	if (warnings > 0) console.warn(`${warnings} Stelle(n) prüfen, bevor die Fixtures committet werden.`);
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main(process.argv.slice(2));
