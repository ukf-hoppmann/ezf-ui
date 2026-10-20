import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { DataTable, type TableColumn } from "../../shared";
import { patientTestIds } from "./testIds";
import type { Patient } from "./types";
import { useCurrentPatient } from "./useCurrentPatient";
import { usePatientActions } from "./usePatientActions";
import { usePatientPageLoader } from "./usePatientPageLoader";

/** The PIZ is the id of a row: it is what the address carries and what the actions select. */
const rowId = (patient: Patient) => patient.primary_hospital_id;

/** A date `YYYY-MM-DD` in the language of the app; text that is no date is shown as it is. */
function formatDate(value: unknown, language: string): string {
	const [year, month, day] = String(value ?? "").split("-").map(Number);
	if (!year || !month || !day) return String(value ?? "");
	return new Intl.DateTimeFormat(language).format(new Date(year, month - 1, day));
}

/**
 * The table of all patients, loaded page by page from the server, with
 * sorting and column filters. A click on a row selects that patient (through
 * the actions, so the address carries the PIZ); the row of the current patient
 * is marked. The sex column is filtered by the value the backend stores
 * (`m`, `f`, `u`) and shown as a word.
 */
export function PatientTable() {
	const { t, i18n } = useTranslation("patient");
	const language = i18n.resolvedLanguage ?? i18n.language;
	const load = usePatientPageLoader();
	const { selectPatient } = usePatientActions();
	const current = useCurrentPatient();

	const columns = useMemo<TableColumn<Patient>[]>(
		() => [
			{ id: "primary_hospital_id", header: t("patientTable.columns.piz"), type: "text" },
			{ id: "first_name", header: t("patientTable.columns.firstName"), type: "text" },
			{ id: "last_name", header: t("patientTable.columns.lastName"), type: "text" },
			{
				id: "date_of_birth",
				header: t("patientTable.columns.dateOfBirth"),
				type: "date",
				valueFormatter: (value) => formatDate(value, language),
			},
			{
				id: "sex",
				header: t("patientTable.columns.sex"),
				type: "choice",
				valueFormatter: (value) => t(`patientTable.sex.${String(value)}`, { defaultValue: String(value ?? "") }),
			},
		],
		[t, language],
	);

	return (
		<DataTable<Patient>
			table="patients"
			columns={columns}
			load={load}
			getRowId={rowId}
			selectedRowId={current.status === "found" ? rowId(current.patient) : undefined}
			onRowClick={(patient) => selectPatient(rowId(patient))}
			testId={patientTestIds.patientTable}
		/>
	);
}
