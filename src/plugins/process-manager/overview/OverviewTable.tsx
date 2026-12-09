import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useFeature } from "../../../core";
import { createStandardAdapter, DataTable } from "../../../shared";
import { usePatientActions } from "../../patient";
import { overviewColumns, type OverviewRow, type Translate } from "./overviewColumns";
import { linkWithTemplate } from "./overviewSelection";
import { processesPage } from "../targets/processesPage";
import { processManagerTestIds } from "../testIds";
import { processValueParameter } from "../tree/processSelection";
import type { Form } from "../types";
import { useOverviewLoader } from "./useOverviewLoader";

/** The id of a row is the id of its process: unique, while a patient can have several rows. */
const rowId = (row: OverviewRow) => row.process_value_id;
const isInactive = (row: OverviewRow) => !row.active;

export interface OverviewTableProps {
	templateId: string;
	forms: readonly Form[];
	/** The forms whose columns are not shown. */
	hiddenFormIds: ReadonlySet<string>;
	/** Whether the backend also gives the inactive processes (the newest inactive one of each patient); they are greyed out. */
	showInactive: boolean;
	/** The `process_value_id` of the row to mark (the address names it); none if missing. */
	markedProcessValueId?: string;
}

/**
 * The table of the patients that have the process of a template, with a column
 * for each field. It is the shared table (`DataTable`) with the standard adapter
 * for the table `patients`, the fixed parameters `pid` of the template and
 * `includeInactives`, and the deviations that address a field column by the id
 * of the field. Sorting, filtering, and paging run on the backend; a change of
 * `showInactive` loads the rows and the count again (filter and sort stay).
 * There is one row for each process, with the `process_value_id` as its id;
 * rows of inactive processes are greyed out. A click on a row selects the
 * patient (the address gets the PIZ, keeps the template, and names the process
 * of the row, which is the only row marked), a double click opens the page
 * „Prozesse“ of that patient with that process when the feature `processes`
 * is active, otherwise it acts like a click.
 */
export function OverviewTable({ templateId, forms, hiddenFormIds, showInactive, markedProcessValueId }: OverviewTableProps) {
	const { t, i18n } = useTranslation("process-manager");
	const language = i18n.resolvedLanguage ?? i18n.language;
	const load = useOverviewLoader();
	const navigate = useNavigate();
	const { linkToPatient } = usePatientActions();
	const processesActive = useFeature("processes");

	// The columns and the adapter must stay the same between renderings.
	const { columns, backendColumns } = useMemo(() => overviewColumns(forms, ((key, options) => t(key, options ?? {})) as Translate, language, hiddenFormIds), [forms, t, language, hiddenFormIds]);
	const adapter = useMemo(() => createStandardAdapter({ table: "patients", params: { pid: templateId, includeInactives: String(showInactive) }, columns: backendColumns }), [templateId, showInactive, backendColumns]);

	// The link to a patient drops the view parameters, so the template is put back: the table stays.
	const select = useCallback((row: OverviewRow) => void navigate(linkWithTemplate(linkToPatient(undefined, row.patient.primary_hospital_id), templateId, rowId(row))), [navigate, linkToPatient, templateId]);
	const open = useCallback(
		(row: OverviewRow) => (processesActive ? void navigate(linkToPatient(processesPage, row.patient.primary_hospital_id, { [processValueParameter]: rowId(row) })) : select(row)),
		[processesActive, navigate, linkToPatient, select],
	);

	return (
		<DataTable<OverviewRow>
			adapter={adapter}
			columns={columns}
			load={load}
			getRowId={rowId}
			selectedRowId={markedProcessValueId}
			rowMuted={isInactive}
			reloadKey={showInactive}
			onRowClick={select}
			onRowDoubleClick={open}
			testId={processManagerTestIds.overviewTable}
		/>
	);
}
