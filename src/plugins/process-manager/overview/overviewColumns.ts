import type { BackendColumn, ColumnType, TableColumn } from "../../../shared";
import type { Patient } from "../../patient";
import type { FieldType, FieldValue, Form, FormField } from "../types";

/** One row of the overview: a process of a patient and the values of its fields, by `field_id`. One patient can have several rows. */
export interface OverviewRow {
	/** The id of the process: unique per row, so it is the id of the row. */
	process_value_id: string;
	/** Whether the process is active (not its fields). */
	active: boolean;
	patient: Patient;
	values: Record<string, FieldValue>;
}

/** The translation function of the plugin, as far as the columns need it. */
export type Translate = (key: string, options?: { defaultValue?: string }) => string;

export interface OverviewColumns {
	columns: TableColumn<OverviewRow>[];
	/** How the backend addresses the columns that are fields (by `field_id`, with the type as table); patient columns follow the default. */
	backendColumns: Record<string, BackendColumn>;
}

/** The column type of a field type; subform fields have no column. */
const columnTypes: Partial<Record<FieldType, ColumnType>> = {
	str: "text",
	integer: "number",
	float: "number",
	date: "date",
	datetime: "date",
	enum: "choice",
	bool: "choice",
};

/** A date `YYYY-MM-DD` in the language of the app; text that is no date is shown as it is. */
function formatDay(value: unknown, language: string): string {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ""));
	if (!match) return String(value ?? "");
	return new Intl.DateTimeFormat(language).format(new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

/** A date with a time (`YYYY-MM-DD HH:MM…` or with `T`) in the language of the app; a date alone is shown as a date, other text as it is. */
function formatMoment(value: unknown, language: string): string {
	const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(value ?? ""));
	if (!match) return formatDay(value, language);
	const [year, month, day, hour, minute] = match.slice(1).map(Number) as [number, number, number, number, number];
	return new Intl.DateTimeFormat(language, { dateStyle: "short", timeStyle: "short" }).format(new Date(year, month - 1, day, hour, minute));
}

const isEmpty = (value: unknown) => value === null || value === undefined || value === "";

/** How the value of a field is shown, where the grid's own display is not enough. */
function formatterOf(field: FormField, t: Translate, language: string): TableColumn<OverviewRow>["valueFormatter"] {
	switch (field.field_type) {
		case "bool":
			return (value) => (isEmpty(value) ? "" : t(value === true || value === "true" ? "form.yes" : "form.no"));
		case "enum":
			return (value) => (field.enum_options?.find((option) => option.id === value)?.option ?? String(value ?? ""));
		case "date":
			return (value) => formatDay(value, language);
		case "datetime":
			return (value) => formatMoment(value, language);
		default:
			return undefined;
	}
}

function patientColumns(t: Translate, language: string): TableColumn<OverviewRow>[] {
	return [
		{ id: "primary_hospital_id", header: t("overview.columns.piz"), type: "text", field: "patient.primary_hospital_id" },
		{ id: "first_name", header: t("overview.columns.firstName"), type: "text", field: "patient.first_name" },
		{ id: "last_name", header: t("overview.columns.lastName"), type: "text", field: "patient.last_name" },
		{ id: "date_of_birth", header: t("overview.columns.dateOfBirth"), type: "date", field: "patient.date_of_birth", valueFormatter: (value) => formatDay(value, language) },
		{ id: "sex", header: t("overview.columns.sex"), type: "choice", field: "patient.sex", valueFormatter: (value) => t(`overview.sex.${String(value)}`, { defaultValue: String(value ?? "") }) },
	];
}

/**
 * The columns of the overview of a process: the patient columns, then a column
 * for each active field of each active main form of the template (forms by
 * position, fields by `field_order`). Subform fields have no column: they hold
 * entries, not a value. The type of the column follows the type of the field;
 * the backend addresses a field column by the id of the field. The forms in
 * `hiddenFormIds` have no columns at all.
 */
export function overviewColumns(forms: readonly Form[], t: Translate, language: string, hiddenFormIds: ReadonlySet<string> = new Set()): OverviewColumns {
	const columns = patientColumns(t, language);
	const backendColumns: Record<string, BackendColumn> = {};

	const activeForms = forms.filter((form) => form.active !== false && !hiddenFormIds.has(form.form_id)).sort((a, b) => a.form_position - b.form_position);
	for (const form of activeForms) {
		const fields = (form.form_fields ?? []).filter((field) => field.active !== false).sort((a, b) => a.field_order - b.field_order);
		for (const field of fields) {
			const type = columnTypes[field.field_type];
			if (!type) continue;
			columns.push({ id: field.field_id, header: field.field_label, type, field: `values.${field.field_id}`, valueFormatter: formatterOf(field, t, language) });
			backendColumns[field.field_id] = { queryType: "id", queryTable: field.field_type, queryPivot: field.field_id };
		}
	}
	return { columns, backendColumns };
}
