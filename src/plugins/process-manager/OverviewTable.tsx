import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { createStandardAdapter, DataTable } from "../../shared";
import { overviewColumns, type OverviewRow, type Translate } from "./overviewColumns";
import { processManagerTestIds } from "./testIds";
import type { Form } from "./types";
import { useOverviewLoader } from "./useOverviewLoader";

/** The PIZ is the id of a row, as in the patient table. */
const rowId = (row: OverviewRow) => row.patient.primary_hospital_id;

/**
 * The table of the patients that have the process of a template, with a column
 * for each field. It is the shared table (`DataTable`) with the standard adapter
 * for the table `patients`, the fixed parameter `pid` of the template, and the
 * deviations that address a field column by the id of the field. Sorting,
 * filtering, and paging run on the backend.
 */
export function OverviewTable({ templateId, forms }: { templateId: string; forms: readonly Form[] }) {
	const { t, i18n } = useTranslation("process-manager");
	const language = i18n.resolvedLanguage ?? i18n.language;
	const load = useOverviewLoader();

	// The columns and the adapter must stay the same between renderings.
	const { columns, backendColumns } = useMemo(() => overviewColumns(forms, ((key, options) => t(key, options)) as Translate, language), [forms, t, language]);
	const adapter = useMemo(() => createStandardAdapter({ table: "patients", params: { pid: templateId }, columns: backendColumns }), [templateId, backendColumns]);

	return <DataTable<OverviewRow> adapter={adapter} columns={columns} load={load} getRowId={rowId} testId={processManagerTestIds.overviewTable} />;
}
