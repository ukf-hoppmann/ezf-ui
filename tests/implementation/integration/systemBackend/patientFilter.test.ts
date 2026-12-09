// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FixtureEntry } from "../../../helpers/systemBackend/harToFixtures";
import { answerPatientQuery, initialPatients } from "../../../helpers/systemBackend/patientFilter";
import { loadEntries, startReplayServer, type ReplayServer } from "../../../helpers/systemBackend/replayServer";
import { fileURLToPath } from "node:url";

const entries = loadEntries(fileURLToPath(new URL("../../../fixtures/backend", import.meta.url)));
const patients = initialPatients(entries);

/** Die Abfrage, wie die App sie sendet: `query=table=patients&filter=<base64 JSON>`. */
function patientQuery(columns: { pivot: string; expression: string }[], conjunctions: string[] = []): string {
	const filter = { tablefilterquery: { type: "object", properties: { sorting: null, filtering: { type: "object", description: "", conjunctions, columns }, startrow: null, endrow: null }, required: [] } };
	return `query=${encodeURIComponent(`table=patients&filter=${Buffer.from(JSON.stringify(filter)).toString("base64")}`)}`;
}
const search = (text: string) =>
	patientQuery(
		["primary_hospital_id", "first_name", "last_name"].map((pivot) => ({ pivot, expression: `contains+${text}` })),
		["OR", "OR"],
	);
const names = (answer: FixtureEntry | undefined) => (answer?.body as { last_name: string }[]).map((patient) => patient.last_name);

describe("Patientenabfragen aus der Gesamtliste", () => {
	const recorded = entries.filter(
		(entry) => (entry.path === "/getPatientList" || entry.path === "/getTableRowCount") && (entry.filter as { tablefilterquery: { properties: { filtering: { columns: unknown[] } } } }).tablefilterquery.properties.filtering.columns.length > 0,
	);

	it("liefert für jede aufgezeichnete Abfrage mit Bedingung dieselbe Antwort wie der Mitschnitt", () => {
		expect(recorded.length).toBeGreaterThanOrEqual(8);
		for (const entry of recorded) {
			const answer = answerPatientQuery(entry.method, entry.path, entry.query, patients);
			expect(answer?.body, entry.query).toEqual(entry.body);
		}
	});

	it("findet Teile von PIZ, Vorname und Nachname und liefert alle Treffer", () => {
		expect(names(answerPatientQuery("GET", "/getPatientList", search("Sham"), patients))).toEqual(["Phoo"]);
		expect(names(answerPatientQuery("GET", "/getPatientList", search("fall"), patients))).toContain("Fall");
		expect(names(answerPatientQuery("GET", "/getPatientList", search("0568"), patients))).toEqual(expect.arrayContaining(["Phoo", "Fall"]));
		expect(names(answerPatientQuery("GET", "/getPatientList", search("007"), patients))).toContain("Bond");
		expect(answerPatientQuery("GET", "/getPatientList", search("gibtesnicht"), patients)?.body).toEqual([]);
	});

	it("zählt die Treffer für getTableRowCount", () => {
		const hits = answerPatientQuery("GET", "/getPatientList", search("0568"), patients)?.body as unknown[];
		expect(answerPatientQuery("GET", "/getTableRowCount", search("0568"), patients)?.body).toBe(hits.length);
	});

	it("lässt unbekannte Formen unbeantwortet", () => {
		expect(answerPatientQuery("GET", "/getPatientList", patientQuery([{ pivot: "sex", expression: "equals+m" }]), patients)).toBeUndefined();
		expect(answerPatientQuery("GET", "/getPatientList", patientQuery([{ pivot: "last_name", expression: "startswith+B" }]), patients)).toBeUndefined();
		expect(answerPatientQuery("GET", "/getPatientList", "query=table%3Dprocesses", patients)).toBeUndefined();
		expect(answerPatientQuery("GET", "/getProcessListById", search("Sham"), patients)).toBeUndefined();
	});
});

describe("Replay-Server mit abgeleiteter Patientensuche", () => {
	let server: ReplayServer;
	beforeAll(async () => {
		server = await startReplayServer();
	});
	afterAll(async () => {
		await server.close();
	});

	it("beantwortet die Suche nach einem Namen ohne Mitschnitt und meldet sie nicht als unbekannt", async () => {
		const response = await fetch(`${server.url}/getPatientList?${search("Sham")}`);
		expect(response.status).toBe(200);
		expect(((await response.json()) as { primary_hospital_id: string }[]).map((patient) => patient.primary_hospital_id)).toEqual(["05687261"]);
		expect(server.unknownRequests()).toEqual([]);
	});
});
