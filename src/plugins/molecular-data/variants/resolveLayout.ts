import type { SnvColumn, SnvPatientRef } from "../types";
import type { ChipColor, FieldDisplay, LocalizedText, PaperLayout, PaperSlot } from "./paperLayoutSource";

/** A field of a slot with its path resolved to a column of the backend. */
export interface ResolvedField {
	path: string[];
	column: SnvColumn;
	display: FieldDisplay;
	/** The label of the field (shown for `flag`): the configured one, else the label of the column. */
	label: string;
	/** Continues the line of the previous field. */
	inline: boolean;
	prefix: string;
	suffix: string;
	/** Theme colour of a chip by value; empty without `colors`. */
	colors: Record<string, ChipColor>;
	emptyDashed: boolean;
}

/** A slot of a paper as it is drawn: one track of the grid, in the paper and in the header row. */
export interface ResolvedSlot {
	/** `<id>` or, for a patient slot, `<id>.<patientId>`; part of the test id. */
	key: string;
	id: string;
	/** Set for a slot of a patient. */
	patientId?: string;
	label: string;
	width: string;
	fields: ResolvedField[];
}

/** The first characters of the id: enough to tell patients apart when there is no name and no PIZ. */
const shortIdLength = 8;

const defaultWidth = "1fr";

const text = (label: LocalizedText | undefined, language: string) => label?.[language as keyof LocalizedText] ?? label?.de;

/** A prefix or suffix: a plain text as it is, one per language like a label; missing gives "". */
const plain = (value: string | LocalizedText | undefined, language: string) => (typeof value === "string" ? value : (text(value, language) ?? ""));

/** `last_name, first_name`, else the PIZ, else the first characters of the id. */
function patientHeading(patient: SnvPatientRef): string {
	const name = [patient.last_name, patient.first_name].filter((part) => part).join(", ");
	return name || patient.primary_hospital_id || patient.patient_id.slice(0, shortIdLength);
}

const isPatientSlot = (slot: PaperSlot) => slot.fields.some((field) => field.path[1] === "*" && field.path[0] === "specific");

/**
 * The slots of a paper: configuration, columns of the backend, loaded patients
 * and language make the slots with resolved paths, labels and widths (pure).
 * `"*"` after `specific` makes a slot once per patient, in the order of the
 * patients. Paths without a column and slots without remaining fields drop out.
 */
export function resolveLayout(layout: PaperLayout, columns: readonly SnvColumn[], patients: readonly SnvPatientRef[], language: string): ResolvedSlot[] {
	const byPath = new Map(columns.map((column) => [JSON.stringify(column.path), column]));

	const resolveFields = (slot: PaperSlot, patientId?: string): ResolvedField[] =>
		slot.fields.flatMap((field) => {
			if (patientId === undefined && field.path.includes("*")) return [];
			const path = patientId === undefined ? field.path : field.path[1] === "*" && field.path[0] === "specific" ? field.path.map((part, index) => (index === 1 ? patientId : part)) : undefined;
			const column = path ? byPath.get(JSON.stringify(path)) : undefined;
			if (!path || !column) return [];
			return [{ path, column, display: field.display ?? "text", label: text(field.label, language) ?? column.label, inline: field.inline ?? false, prefix: plain(field.prefix, language), suffix: plain(field.suffix, language), colors: field.colors ?? {}, emptyDashed: field.emptyDashed ?? false }];
		});

	return layout.slots.flatMap((slot): ResolvedSlot[] => {
		const width = slot.width ?? defaultWidth;
		if (isPatientSlot(slot)) {
			return patients.flatMap((patient) => {
				const fields = resolveFields(slot, patient.patient_id);
				return fields.length === 0 ? [] : [{ key: `${slot.id}.${patient.patient_id}`, id: slot.id, patientId: patient.patient_id, label: patientHeading(patient), width, fields }];
			});
		}
		const fields = resolveFields(slot);
		return fields.length === 0 ? [] : [{ key: slot.id, id: slot.id, label: text(slot.label, language) ?? fields[0]!.column.label, width, fields }];
	});
}

/** The fields of a slot in lines: a field with `inline` continues the line of the field before it (pure). */
export function toLines(fields: readonly ResolvedField[]): ResolvedField[][] {
	const lines: ResolvedField[][] = [];
	for (const field of fields) {
		const last = lines[lines.length - 1];
		if (field.inline && last) last.push(field);
		else lines.push([field]);
	}
	return lines;
}
