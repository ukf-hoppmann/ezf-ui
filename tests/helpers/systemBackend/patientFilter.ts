/**
 * Beantwortet Patientenabfragen des Replay-Servers aus dem Bestand der
 * Patienten: Anfangs liefert der Mitschnitt `getPatientList` ohne Filter alle
 * Patienten (`initialPatients`); der Replay-Server hält diese Liste im Speicher
 * und ändert sie nur durch `persistPatient`. Die Abfrage wird auf die Liste
 * angewendet. Es werden keine Daten erfunden, nur gefiltert.
 *
 * Unterstützt (genau das, was die App sendet):
 * - `contains+<Text>`: der Text kommt in der Spalte vor (Teilzeichenkette, Groß- und Kleinschreibung egal);
 * - `equals+<Text>`: die Spalte ist gleich dem Text;
 * - Spalten `primary_hospital_id`, `first_name`, `last_name`; mehrere Bedingungen mit `OR`/`AND` (von links nach rechts);
 * - alle Treffer in der Reihenfolge der Gesamtliste (`startrow`/`endrow` werden nicht beachtet).
 *
 * Alles andere (andere Spalten, Operatoren, Sortierung) bleibt unbeantwortet
 * und ergibt wie bisher 404 mit Eintrag in der Liste der unbekannten Anfragen.
 */
import type { FixtureEntry } from "./harToFixtures";

const patientColumns = ["primary_hospital_id", "first_name", "last_name"] as const;

interface Condition {
	pivot: string;
	expression: string;
}

/** Der lesbare Filter einer Tabellenabfrage (`query=table=…&filter=<base64 JSON>`). */
export function readableFilter(query: string): unknown {
	const inner = new URLSearchParams(query).get("query");
	const filter = inner === null ? null : new URLSearchParams(inner).get("filter");
	if (!filter) return undefined;
	try {
		return JSON.parse(Buffer.from(filter, "base64").toString("utf8"));
	} catch {
		return undefined;
	}
}

/** Bedingungen und Verknüpfungen aus dem lesbaren Filter; `undefined`, wenn die Form unbekannt ist. */
function readConditions(filter: unknown): { columns: Condition[]; conjunctions: string[] } | undefined {
	const filtering = (filter as { tablefilterquery?: { properties?: { filtering?: unknown } } } | undefined)?.tablefilterquery?.properties?.filtering as
		| { columns?: unknown; conjunctions?: unknown }
		| undefined;
	if (!filtering || !Array.isArray(filtering.columns) || !Array.isArray(filtering.conjunctions)) return undefined;
	const columns = filtering.columns as Condition[];
	if (columns.length > 0 && filtering.conjunctions.length !== columns.length - 1) return undefined;
	return { columns, conjunctions: filtering.conjunctions as string[] };
}

/** Ob die Zeile die Bedingung erfüllt; `undefined`, wenn die Bedingung nicht unterstützt wird. */
function matches(row: Record<string, unknown>, condition: Condition): boolean | undefined {
	if (!(patientColumns as readonly string[]).includes(condition.pivot)) return undefined;
	const split = String(condition.expression).indexOf("+");
	if (split === -1) return undefined;
	const operator = condition.expression.slice(0, split);
	const text = condition.expression.slice(split + 1).toLowerCase();
	const value = String(row[condition.pivot] ?? "").toLowerCase();
	if (operator === "contains") return value.includes(text);
	if (operator === "equals") return value === text;
	return undefined;
}

/** Die Anfangsliste: die aufgezeichnete `getPatientList` ohne Bedingungen mit den meisten Patienten; leer, wenn es keine gibt. */
export function initialPatients(entries: readonly FixtureEntry[]): Record<string, unknown>[] {
	let best: Record<string, unknown>[] = [];
	for (const entry of entries) {
		if (entry.method !== "GET" || entry.path !== "/getPatientList" || !Array.isArray(entry.body)) continue;
		if (readConditions(entry.filter)?.columns.length !== 0) continue;
		if (entry.body.length > best.length) best = entry.body as Record<string, unknown>[];
	}
	return best.map((patient) => ({ ...patient }));
}

/**
 * Antwort auf `getPatientList` oder `getTableRowCount` der Tabelle `patients`,
 * abgeleitet aus der Patientenliste; `undefined`, wenn die Abfrage nicht
 * unterstützt wird oder die Liste leer ist.
 */
export function answerPatientQuery(method: string, path: string, query: string, patients: readonly Record<string, unknown>[]): FixtureEntry | undefined {
	if (method.toUpperCase() !== "GET" || (path !== "/getPatientList" && path !== "/getTableRowCount")) return undefined;
	const inner = new URLSearchParams(query).get("query");
	if (inner === null || new URLSearchParams(inner).get("table") !== "patients") return undefined;
	const conditions = readConditions(readableFilter(query));
	if (!conditions || patients.length === 0) return undefined;

	const hits: Record<string, unknown>[] = [];
	for (const row of patients) {
		let keep: boolean | undefined = true;
		conditions.columns.forEach((condition, index) => {
			const found = matches(row, condition);
			if (found === undefined || keep === undefined) {
				keep = undefined;
				return;
			}
			keep = index === 0 ? found : conditions.conjunctions[index - 1] === "AND" ? keep && found : keep || found;
		});
		if (keep === undefined) return undefined;
		if (keep) hits.push(row);
	}
	return { method: "GET", path, query, status: 200, contentType: "application/json", body: path === "/getPatientList" ? hits : hits.length };
}
