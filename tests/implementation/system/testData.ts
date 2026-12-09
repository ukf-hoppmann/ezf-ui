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

/**
 * Die Vorlage „Organoids“ aus dem Mitschnitt `08-process-builder` (Testdaten
 * des EZF-Backends): ein Hauptformular mit zwei Feldern und dem Unterformular
 * „Aliquots“. Die IDs stehen klein geschrieben, wie die App sie anzeigt.
 */
export const organoidsTemplate = {
	processId: "92817f75-5d2a-4664-8f66-ad150476e37b",
	name: "Organoids",
	mainForm: { formId: "51a8d23f-dd77-4fc7-bb6c-63c4cd612eba", label: "Freeze Organoids" },
	fields: {
		freezeId: { fieldId: "57d6b05f-ef13-4047-ab1b-0208a2d9334b", label: "Freeze-O Id" },
		freezeDate: { fieldId: "581d6cab-8fbb-41ab-a657-c01560912377", label: "Freeze Date" },
		aliquots: { fieldId: "ee3b8185-c50d-4f2b-aeca-f04f0fb14941", label: "Aliquots", subformId: "b188db8b-e737-4dc7-b521-7c726dbc7ce1" },
	},
} as const;
