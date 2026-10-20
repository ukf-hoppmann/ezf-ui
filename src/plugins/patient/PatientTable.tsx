import EditIcon from "@mui/icons-material/Edit";
import { IconButton } from "@mui/material";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { DataTable, type TableColumn } from "../../shared";
import { persistCacheKey, usePersistPatientMutation } from "./api";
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

export interface PatientTableProps {
	/** Called with the PIZ of a clicked row; without it the patient is selected. */
	onSelect?(piz: string): void;
	/** Adds a column with an edit button in each row, called with the PIZ of that row. */
	onEdit?(piz: string): void;
}

/**
 * The table of all patients, loaded page by page from the server, with
 * sorting and column filters. A click on a row selects that patient (through
 * the actions, so the address carries the PIZ); the row of the current patient
 * is marked. The sex column is filtered by the value the backend stores
 * (`m`, `f`, `u`) and shown as a word.
 */
export function PatientTable({ onSelect, onEdit }: PatientTableProps = {}) {
	const { t, i18n } = useTranslation("patient");
	const language = i18n.resolvedLanguage ?? i18n.language;
	const load = usePatientPageLoader();
	const { selectPatient } = usePatientActions();
	const current = useCurrentPatient();
	// After a patient was saved (the form shares this key), the rows are loaded anew.
	const [, saved] = usePersistPatientMutation({ fixedCacheKey: persistCacheKey });

	// The columns must stay the same between renderings, so they ask for the latest functions when clicked.
	const handlers = useRef({ onSelect, onEdit });
	useEffect(() => {
		handlers.current = { onSelect, onEdit };
	});
	const withEdit = onEdit !== undefined;

	const columns = useMemo<TableColumn<Patient>[]>(
		() => [
			...(withEdit
				? [
						{
							id: "edit",
							header: "",
							type: "text",
							filterable: false,
							sortable: false,
							width: 70,
							renderCell: (patient: Patient) => (
								<IconButton size="small" aria-label={t("coreData.edit")} data-testid={patientTestIds.editButton(rowId(patient))} onClick={() => handlers.current.onEdit?.(rowId(patient))}>
									<EditIcon fontSize="small" />
								</IconButton>
							),
						} satisfies TableColumn<Patient>,
					]
				: []),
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
		[t, language, withEdit],
	);

	return (
		<DataTable<Patient>
			table="patients"
			columns={columns}
			load={load}
			getRowId={rowId}
			selectedRowId={current.status === "found" ? rowId(current.patient) : undefined}
			reloadKey={saved.fulfilledTimeStamp}
			onRowClick={(patient) => (onSelect ?? selectPatient)(rowId(patient))}
			testId={patientTestIds.patientTable}
		/>
	);
}
