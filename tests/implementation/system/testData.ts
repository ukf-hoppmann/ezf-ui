/**
 * Die Testpatienten aus dem EZF-Backend (`docs/TestCases`), die die
 * Szenarien brauchen: PIZ und der Name, wie ihn `patientLabel` zeigt.
 * Systemtests lesen diese Patienten nur; wer speichert, legt eigene mit PIZ
 * `98xxxxxx` an.
 */
export interface TestPatient {
	piz: string;
	firstName: string;
	lastName: string;
}

export const testPatients = {
	/** Standardpatient. */
	bond: { piz: "00700700", firstName: "James", lastName: "Bond" },
	/** Sham Phoo und Klara Fall teilen den Anfang der PIZ: „0568“ findet beide. */
	shamPhoo: { piz: "05687261", firstName: "Sham", lastName: "Phoo" },
	klaraFall: { piz: "05687262", firstName: "Klara", lastName: "Fall" },
	/** Organoids, inaktive Prozesse, Unterformulare. */
	paraNoid: { piz: "30116626", firstName: "Para", lastName: "Noid" },
} as const satisfies Record<string, TestPatient>;

/** Der Text im Patientenfeld: „Vorname Nachname (PIZ)“. */
export function patientLabel(patient: TestPatient): string {
	return `${patient.firstName} ${patient.lastName} (${patient.piz})`;
}

/**
 * Der Patient, den Tests anlegen und ändern: nicht in den Testdaten, immer
 * dieselbe PIZ. Gegen das echte System setzt der Projektverantwortliche die
 * Datenbank vor dem Lauf zurück; im Replay setzt der Läufer vor jedem Test zurück.
 */
export const ownPatient = {
	piz: "98765432",
	firstName: "Hannelore",
	lastName: "LoreHan",
	/** `YYYY-MM-DD`, wie das Feld und das Backend es haben. */
	dateOfBirth: "1110-01-01",
	sex: "f",
} as const;
