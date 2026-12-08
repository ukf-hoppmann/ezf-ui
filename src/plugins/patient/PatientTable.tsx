import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { cellWidthFor, DataTable, type TableColumn } from "../../shared";
import { persistCacheKey, usePersistPatientMutation } from "./api";
import { patientTestIds } from "./testIds";
import type { Patient } from "./types";
import { useCurrentPatient } from "./useCurrentPatient";
import { usePatientActions } from "./usePatientActions";
import { usePatientPageLoader } from "./usePatientPageLoader";
import { RowActionsCell } from "./rowActions/RowActionsCell";
import { rowActionButtonWidth, rowButtonCount } from "./rowActions/rowActionsWidth";
import { usePatientRowActions } from "./rowActions/usePatientRowActions";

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
}

/**
 * The table of all patients, loaded page by page from the server, with
 * sorting and column filters. A click on a row selects that patient (through
 * the actions, so the address carries the PIZ); the row of the current patient
 * is marked. The first column holds an icon link for each action of the slot
 * `patient.row-actions`; a double click runs the first primary action. The sex column is filtered by the value the backend stores
 * (`m`, `f`, `u`) and shown as a word.
 */
export function PatientTable({ onSelect }: PatientTableProps = {}) {
	const { t, i18n } = useTranslation("patient");
	const language = i18n.resolvedLanguage ?? i18n.language;
	const load = usePatientPageLoader();
	const { selectPatient } = usePatientActions();
	const current = useCurrentPatient();
	// After a patient was saved (the form shares this key), the rows are loaded anew.
	const [, saved] = usePersistPatientMutation({ fixedCacheKey: persistCacheKey });

	const actions = usePatientRowActions();
	const navigate = useNavigate();
	const { linkToPatient } = usePatientActions();

	// The columns must stay the same between renderings, so they ask for the latest functions when clicked.
	const handlers = useRef({ onSelect, navigate });
	useEffect(() => {
		handlers.current = { onSelect, navigate };
	});

	const columns = useMemo<TableColumn<Patient>[]>(
		() => [
			...(actions.length > 0
				? [
						{
							id: "actions",
							header: "",
							type: "text",
							filterable: false,
							sortable: false,
							// As wide as its buttons need and fixed: more actions go into the menu, so the column does not grow.
							width: cellWidthFor(rowActionButtonWidth * rowButtonCount(actions)),
							renderCell: (patient: Patient) => (
								<RowActionsCell
									piz={rowId(patient)}
									actions={actions}
									linkTo={(action) => linkToPatient(action.target, rowId(patient), action.view)}
									navigate={(to) => void handlers.current.navigate(to)}
								/>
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
		[t, language, actions, linkToPatient],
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
			onRowDoubleClick={(patient) => {
				const primary = actions.find(({ action }) => action.primary === true);
				if (primary) void navigate(linkToPatient(primary.action.target, rowId(patient), primary.action.view));
			}}
			testId={patientTestIds.patientTable}
		/>
	);
}
