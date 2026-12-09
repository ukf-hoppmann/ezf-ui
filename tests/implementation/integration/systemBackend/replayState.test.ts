// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startReplayServer, type ReplayServer } from "../../../helpers/systemBackend/replayServer";

/** Die Abfrage, wie die App sie sendet. */
function searchQuery(text: string, operator: "contains" | "equals" = "contains"): string {
	const columns = ["primary_hospital_id", "first_name", "last_name"].map((pivot) => ({ type: "name", table: "patients", pivot, expression: `${operator}+${text}` }));
	const filter = { tablefilterquery: { type: "object", properties: { sorting: null, filtering: { type: "object", description: "", conjunctions: ["OR", "OR"], columns }, startrow: null, endrow: null }, required: [] } };
	return `query=${encodeURIComponent(`table=patients&filter=${Buffer.from(JSON.stringify(filter)).toString("base64")}`)}`;
}

const hannelore = { id: "40419d7d-abe8-47b7-8cc9-b80817132da7", first_name: "Hannelore", last_name: "LoreHan", date_of_birth: "1110-01-01", sex: "f", primary_hospital_id: "98765432", identifiers: [] };

describe("Replay-Server: Zustand der Patienten", () => {
	let server: ReplayServer;
	const find = async (text: string) => (await (await fetch(`${server.url}/getPatientList?${searchQuery(text)}`)).json()) as { first_name: string; primary_hospital_id: string }[];
	const save = (patient: object, isNew: boolean) =>
		fetch(`${server.url}/persistPatient`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ is_new: isNew, patient_core: patient }) });

	beforeAll(async () => {
		server = await startReplayServer();
	});
	beforeEach(() => {
		server.reset();
	});
	afterAll(async () => {
		await server.close();
	});

	it("kennt einen neuen Patienten erst nach dem Speichern und zählt ihn mit", async () => {
		expect(await find("98765432")).toEqual([]);
		const before = Number(await (await fetch(`${server.url}/getTableRowCount?${searchQuery("")}`)).text());

		const answer = await save(hannelore, true);
		expect(answer.status).toBe(204);

		expect((await find("Hannelore")).map((patient) => patient.primary_hospital_id)).toEqual(["98765432"]);
		expect(Number(await (await fetch(`${server.url}/getTableRowCount?${searchQuery("")}`)).text())).toBe(before + 1);
	});

	it("ersetzt einen vorhandenen Patienten mit gleicher id, ohne einen weiteren anzulegen", async () => {
		await save(hannelore, true);
		await save({ ...hannelore, first_name: "Lore" }, false);

		expect((await find("98765432")).map((patient) => patient.first_name)).toEqual(["Lore"]);
		expect(await find("Hannelore")).toEqual([]);
	});

	it("stellt mit reset und mit dem Aufruf `/__replay/reset` den Anfang wieder her", async () => {
		await save(hannelore, true);
		server.reset();
		expect(await find("98765432")).toEqual([]);

		await save(hannelore, true);
		expect((await fetch(`${server.url}/__replay/reset`, { method: "POST" })).status).toBe(204);
		expect(await find("98765432")).toEqual([]);
	});

	it("meldet die Patientenabfragen nicht als unbekannt", async () => {
		await save(hannelore, true);
		await find("Hannelore");
		expect(server.unknownRequests()).toEqual([]);
	});
});
