import type { Patient } from "../../patient";
import type { OverviewRow } from "./overviewColumns";
import type { FieldValue } from "../types";

interface BackendFieldsOfForm {
	fields?: Array<{ field_id: string; field_value?: FieldValue }>;
}

/**
 * A row as `getViewByProcessId` gives it: the patient and, for each form of the
 * process, its fields with their values. `src_old` reads `fieldsByForms`, the
 * spec of the story writes `fieldsByForm`; both are read until the backend is
 * checked.
 */
export interface BackendOverviewRow {
	patient: Patient;
	fieldsByForms?: BackendFieldsOfForm[];
	fieldsByForm?: BackendFieldsOfForm[];
}

/** The row for the table: the patient and the value of each field by `field_id`; a field that appears in several forms counts with its first value. */
export function overviewRowOf(raw: BackendOverviewRow): OverviewRow {
	const values: OverviewRow["values"] = {};
	for (const form of raw.fieldsByForms ?? raw.fieldsByForm ?? []) {
		for (const field of form.fields ?? []) {
			if (!(field.field_id in values)) values[field.field_id] = field.field_value ?? null;
		}
	}
	return { patient: raw.patient, values };
}
