import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useFeature, type ViewTarget } from "../../../core";
import { createStandardAdapter, DataTable } from "../../../shared";
import { useCurrentPatient, usePatientActions } from "../../patient";
import { overviewColumns, type OverviewRow, type Translate } from "./overviewColumns";
import { linkWithTemplate } from "./overviewSelection";
import { processManagerTestIds } from "../testIds";
import type { Form } from "../types";
import { useOverviewLoader } from "./useOverviewLoader";

/** The PIZ is the id of a row, as in the patient table. */
const rowId = (row: OverviewRow) => row.patient.primary_hospital_id;

/** The page „Prozesse“ in the own tab „Prozesse“: where a double click on a row leads. */
const processesPage: ViewTarget = { ownerId: "process-manager", name: "processes", host: { ownerId: "process-manager", name: "processes" } };

export interface OverviewTableProps {
	templateId: string;
	forms: readonly Form[];
	/** The forms whose columns are not shown. */
	hiddenFormIds: ReadonlySet<string>;
}

/**
 * The table of the patients that have the process of a template, with a column
 * for each field. It is the shared table (`DataTable`) with the standard adapter
 * for the table `patients`, the fixed parameter `pid` of the template, and the
 * deviations that address a field column by the id of the field. Sorting,
 * filtering, and paging run on the backend. A click on a row selects the patient
 * (the address gets the PIZ and keeps the template; the row of the current
 * patient is marked), a double click opens the page „Prozesse“ of that patient
 * when the feature `processes` is active, otherwise it acts like a click.
 */
export function OverviewTable({ templateId, forms, hiddenFormIds }: OverviewTableProps) {
	const { t, i18n } = useTranslation("process-manager");
	const language = i18n.resolvedLanguage ?? i18n.language;
	const load = useOverviewLoader();
	const navigate = useNavigate();
	const { linkToPatient } = usePatientActions();
	const current = useCurrentPatient();
	const processesActive = useFeature("processes");

	// The columns and the adapter must stay the same between renderings.
	const { columns, backendColumns } = useMemo(() => overviewColumns(forms, ((key, options) => t(key, options)) as Translate, language, hiddenFormIds), [forms, t, language, hiddenFormIds]);
	const adapter = useMemo(() => createStandardAdapter({ table: "patients", params: { pid: templateId }, columns: backendColumns }), [templateId, backendColumns]);

	// The link to a patient drops the view parameters, so the template is put back: the table stays.
	const select = useCallback((row: OverviewRow) => void navigate(linkWithTemplate(linkToPatient(undefined, rowId(row)), templateId)), [navigate, linkToPatient, templateId]);
	const open = useCallback((row: OverviewRow) => (processesActive ? void navigate(linkToPatient(processesPage, rowId(row))) : select(row)), [processesActive, navigate, linkToPatient, select]);

	return (
		<DataTable<OverviewRow>
			adapter={adapter}
			columns={columns}
			load={load}
			getRowId={rowId}
			selectedRowId={current.status === "found" ? current.patient.primary_hospital_id : undefined}
			onRowClick={select}
			onRowDoubleClick={open}
			testId={processManagerTestIds.overviewTable}
		/>
	);
}
